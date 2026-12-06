"""Contract tests for the Stack Atlas infrastructure reference lab (Lab 7).

Uses only the Python standard library so anyone can verify the Dockerfiles,
Docker Compose topology, reverse proxies, systemd hardening, backup script,
and CI workflow without installing extra packages or running Docker.

Run from the repository root:
    python3 -m unittest discover -s stack-atlas/infra -v
"""

from __future__ import annotations

import configparser
import re
import subprocess
import unittest
from pathlib import Path

INFRA_DIR = Path(__file__).resolve().parent


def read_text(relative_path: str) -> str:
    return (INFRA_DIR / relative_path).read_text(encoding="utf-8")


def non_comment_lines(text: str) -> list[str]:
    return [
        line.strip()
        for line in text.splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]


def parse_yaml_top_level_blocks(text: str) -> dict[str, list[str]]:
    """Split a clean YAML file into top-level key -> indented body lines."""
    blocks: dict[str, list[str]] = {}
    current_key: str | None = None
    for raw_line in text.splitlines():
        if not raw_line.strip() or raw_line.lstrip().startswith("#"):
            continue
        if not raw_line[0].isspace():
            key = raw_line.split(":", 1)[0].strip()
            current_key = key
            blocks[current_key] = []
        elif current_key is not None:
            blocks[current_key].append(raw_line)
    return blocks


def parse_indented_children(lines: list[str], indent: int = 2) -> dict[str, list[str]]:
    """Group YAML child blocks that start at the given indentation level."""
    prefix = " " * indent
    children: dict[str, list[str]] = {}
    current_name: str | None = None
    for line in lines:
        if line.startswith(prefix) and len(line) > indent and not line[indent].isspace():
            name = line.strip().split(":", 1)[0].strip()
            current_name = name
            children[current_name] = []
        elif current_name is not None:
            children[current_name].append(line)
    return children


class InfraFilesExistTests(unittest.TestCase):
    EXPECTED_FILES = (
        "Dockerfile.node",
        "Dockerfile.python",
        "docker-compose.yml",
        ".env.example",
        "Caddyfile",
        "nginx.conf",
        "tracewise-api.service",
        "backup-postgres.sh",
        "ci.yml",
        "README.md",
        "app/server.mjs",
        "app/main.py",
        "app/package.json",
        "app/requirements.txt",
    )

    def test_expected_infra_files_exist(self) -> None:
        missing = [
            rel for rel in self.EXPECTED_FILES if not (INFRA_DIR / rel).is_file()
        ]
        self.assertEqual(missing, [], f"Missing expected infra files: {missing}")


class DockerfileContractTests(unittest.TestCase):
    def _assert_hardened_multistage_dockerfile(
        self, filename: str, expected_base_prefix: str
    ) -> None:
        text = read_text(filename)
        lines = non_comment_lines(text)

        from_stages = [
            line
            for line in lines
            if re.match(r"^FROM\s+\S+\s+AS\s+[A-Za-z0-9_-]+$", line, re.IGNORECASE)
        ]
        self.assertGreaterEqual(
            len(from_stages),
            2,
            f"{filename} must use a multi-stage build with at least two 'FROM ... AS <stage>' lines",
        )
        self.assertTrue(
            any(expected_base_prefix in stage for stage in from_stages),
            f"{filename} should base stages on {expected_base_prefix}",
        )

        self.assertTrue(
            any(line.startswith("COPY --from=") for line in lines),
            f"{filename} must copy artifacts from the build stage via 'COPY --from='",
        )

        user_lines = [line for line in lines if re.match(r"^USER\s+\S+", line)]
        self.assertTrue(user_lines, f"{filename} must declare a non-root USER")
        final_user = user_lines[-1].split()[1].split(":")[0].lower()
        self.assertNotIn(
            final_user,
            {"root", "0"},
            f"{filename} final USER must be non-root, got {final_user!r}",
        )

        self.assertTrue(
            any(line.startswith("HEALTHCHECK ") for line in lines),
            f"{filename} must define a HEALTHCHECK instruction",
        )

    def test_dockerfile_node_multistage_nonroot_healthcheck(self) -> None:
        self._assert_hardened_multistage_dockerfile("Dockerfile.node", "node:22")

    def test_dockerfile_python_multistage_nonroot_healthcheck(self) -> None:
        self._assert_hardened_multistage_dockerfile("Dockerfile.python", "python:3.12")


class DockerComposeContractTests(unittest.TestCase):
    def setUp(self) -> None:
        self.compose_text = read_text("docker-compose.yml")
        self.top_blocks = parse_yaml_top_level_blocks(self.compose_text)
        self.services = parse_indented_children(self.top_blocks.get("services", []))

    def _find_service_by_image(self, image_prefix: str) -> tuple[str, str]:
        for name, body in self.services.items():
            joined = "\n".join(body)
            if re.search(rf"^\s+image:\s+{re.escape(image_prefix)}", joined, re.MULTILINE):
                return name, joined
        self.fail(f"No service in docker-compose.yml uses image starting with {image_prefix!r}")

    def test_required_services_defined(self) -> None:
        self.assertIn("app", self.services, "docker-compose.yml must define an 'app' service")
        postgres_name, _ = self._find_service_by_image("postgres:")
        redis_name, _ = self._find_service_by_image("redis:")
        caddy_name, _ = self._find_service_by_image("caddy:")

        # Confirm each required role is a distinct service.
        self.assertEqual(
            len({"app", postgres_name, redis_name, caddy_name}),
            4,
            "app, postgres, redis, and caddy must be distinct services",
        )

    def test_all_services_define_healthchecks(self) -> None:
        healthcheck_re = re.compile(r"^\s+healthcheck:\s*$", re.MULTILINE)
        for service_name, body in self.services.items():
            joined = "\n".join(body)
            self.assertRegex(
                joined,
                healthcheck_re,
                f"Service {service_name!r} must define a healthcheck",
            )

    def test_named_volumes_defined_and_mounted(self) -> None:
        self.assertIn("volumes", self.top_blocks, "docker-compose.yml must define named volumes")
        named_volumes = set(parse_indented_children(self.top_blocks["volumes"]).keys())
        self.assertIn("pgdata", named_volumes, "Named volume 'pgdata' must be defined")
        self.assertGreaterEqual(
            len(named_volumes), 2, "Expected named volumes for stateful services"
        )

        _, pg_body = self._find_service_by_image("postgres:")
        self.assertRegex(
            pg_body,
            r"pgdata:/var/lib/postgresql/data",
            "Postgres service must mount the named 'pgdata' volume",
        )

    def test_database_and_cache_are_not_published_to_host(self) -> None:
        ports_re = re.compile(r"^\s+ports:\s*$", re.MULTILINE)
        for image_prefix in ("postgres:", "redis:"):
            svc_name, body = self._find_service_by_image(image_prefix)
            self.assertNotRegex(
                body,
                ports_re,
                f"Service {svc_name!r} ({image_prefix}) must not publish host ports",
            )
            self.assertIn(
                "- internal",
                body,
                f"Service {svc_name!r} must attach to the internal network",
            )

        networks_text = "\n".join(self.top_blocks.get("networks", []))
        self.assertRegex(
            networks_text,
            re.compile(r"^\s+internal:\s*true\s*$", re.MULTILINE),
            "The internal network should be marked 'internal: true'",
        )

    def test_no_hardcoded_secrets_and_uses_env_interpolation(self) -> None:
        secret_keys = (
            "POSTGRES_PASSWORD",
            "PGPASSWORD",
            "POSTGRES_USER",
            "PGUSER",
            "POSTGRES_DB",
            "PGDATABASE",
            "DOMAIN",
            "ACME_EMAIL",
        )
        found_keys: set[str] = set()
        for line in non_comment_lines(self.compose_text):
            match = re.match(r"^([A-Z0-9_]+)\s*:\s*(.+)$", line)
            if not match:
                continue
            key, value = match.group(1), match.group(2).strip().strip("\"'")
            if key in secret_keys:
                found_keys.add(key)
                self.assertRegex(
                    value,
                    r"^\$\{[A-Z0-9_]+(?::[?\-].*)?\}$",
                    f"{key} in docker-compose.yml must use ${{...}} env interpolation, got {value!r}",
                )

        self.assertIn("POSTGRES_PASSWORD", found_keys)
        self.assertIn("PGPASSWORD", found_keys)

        env_example = read_text(".env.example")
        self.assertRegex(
            env_example,
            re.compile(r"^POSTGRES_PASSWORD=[ \t]*$", re.MULTILINE),
            ".env.example must leave POSTGRES_PASSWORD blank so no secret is committed",
        )


class ReverseProxyContractTests(unittest.TestCase):
    def test_caddyfile_proxy_compression_and_security_headers(self) -> None:
        caddy = read_text("Caddyfile")
        lines = "\n".join(non_comment_lines(caddy))

        self.assertRegex(lines, r"\breverse_proxy\s+app:3000\b")
        self.assertRegex(lines, r"\bencode\b.*\bgzip\b")
        self.assertIn("{$DOMAIN}", lines)
        self.assertIn("{$ACME_EMAIL}", lines)

        for header in (
            "Strict-Transport-Security",
            "X-Content-Type-Options",
            "X-Frame-Options",
            "Referrer-Policy",
        ):
            self.assertIn(header, lines, f"Caddyfile missing security header {header}")

    def test_nginx_conf_proxy_websockets_tls_and_security_headers(self) -> None:
        nginx = read_text("nginx.conf")
        lines = "\n".join(non_comment_lines(nginx))

        self.assertIn("proxy_pass http://tracewise_app;", lines)
        self.assertRegex(lines, r"proxy_set_header\s+Upgrade\s+\$http_upgrade;")
        self.assertRegex(lines, r"proxy_set_header\s+Connection\s+\$connection_upgrade;")
        self.assertIn("map $http_upgrade $connection_upgrade", lines)
        self.assertIn("server_tokens off;", lines)
        self.assertIn("TLSv1.2", lines)
        self.assertIn("TLSv1.3", lines)

        for header in (
            "Strict-Transport-Security",
            "X-Content-Type-Options",
            "X-Frame-Options",
            "Referrer-Policy",
        ):
            self.assertIn(header, lines, f"nginx.conf missing security header {header}")


class SystemdUnitContractTests(unittest.TestCase):
    def test_systemd_service_sections_and_hardening(self) -> None:
        parser = configparser.RawConfigParser(strict=False, interpolation=None)
        parser.optionxform = str  # preserve exact systemd key casing
        parser.read_string(read_text("tracewise-api.service"))

        for section in ("Unit", "Service", "Install"):
            self.assertTrue(
                parser.has_section(section),
                f"tracewise-api.service missing [{section}] section",
            )

        service = parser["Service"]
        self.assertIn("Restart", service)
        self.assertTrue(service["Restart"].strip())
        self.assertEqual(service.get("NoNewPrivileges"), "true")
        self.assertEqual(service.get("ProtectSystem"), "strict")
        self.assertEqual(service.get("PrivateTmp"), "true")

        user = service.get("User", "").strip().lower()
        self.assertTrue(user and user != "root", "systemd service must run as a non-root User")
        self.assertIn("EnvironmentFile", service)
        self.assertEqual(service.get("CapabilityBoundingSet"), "")
        self.assertIn("WantedBy", parser["Install"])


class BackupScriptContractTests(unittest.TestCase):
    def test_backup_postgres_script_strict_mode_pg_dump_and_syntax(self) -> None:
        script_path = INFRA_DIR / "backup-postgres.sh"
        text = script_path.read_text(encoding="utf-8")
        lines = non_comment_lines(text)

        self.assertTrue(
            text.startswith("#!/usr/bin/env bash"),
            "backup-postgres.sh should start with '#!/usr/bin/env bash'",
        )
        self.assertIn("set -euo pipefail", lines)
        self.assertIn("umask 077", lines)
        self.assertRegex(text, r"\bpg_dump\b")
        self.assertRegex(text, r"\bgzip\s+-t\b")
        self.assertRegex(text, r"\bsha256sum\b")
        self.assertRegex(text, r"\bfind\b.*-mtime\b.*-delete\b")

        result = subprocess.run(
            ["bash", "-n", str(script_path)],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(
            result.returncode,
            0,
            f"bash -n failed on backup-postgres.sh:\n{result.stderr}",
        )


class CIWorkflowContractTests(unittest.TestCase):
    def test_ci_yml_defines_lint_test_and_build_steps(self) -> None:
        ci = read_text("ci.yml")
        top = parse_yaml_top_level_blocks(ci)
        jobs = parse_indented_children(top.get("jobs", []))

        self.assertIn("lint", jobs, "ci.yml must define a 'lint' job")
        self.assertIn("test", jobs, "ci.yml must define a 'test' job")
        self.assertTrue(
            any("build" in job_name for job_name in jobs),
            "ci.yml must define a build job",
        )

        self.assertIn("npm run lint", ci)
        self.assertIn("python3 -m unittest discover -s stack-atlas/infra -v", ci)
        self.assertIn("bash -n stack-atlas/infra/backup-postgres.sh", ci)
        self.assertIn("docker compose -f stack-atlas/infra/docker-compose.yml config", ci)
        self.assertIn("Dockerfile.node", ci)
        self.assertIn("Dockerfile.python", ci)
        self.assertRegex(ci, r"contents:\s*read")


class ReferenceFixturesSyntaxTests(unittest.TestCase):
    def test_python_reference_fixture_compiles(self) -> None:
        main_py = INFRA_DIR / "app" / "main.py"
        compile(main_py.read_text(encoding="utf-8"), str(main_py), "exec")


if __name__ == "__main__":
    unittest.main()
