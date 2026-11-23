import type { Track } from '../schema'

export const linuxTrack: Track = {
  id: "linux",
  title: "Linux mastery",
  summary: "Start in a terminal, administer a guest and trace a process down to the kernel facilities it uses.",
  visual: "shell-pipes",
  stages: [
    {
      level: "foundation",
      title: "Work at a shell",
      goal: "Navigate an unfamiliar host and explain each stage of a pipeline.",
      checkpoint: "Summarize file sizes in a scratch directory without changing the original files.",
      lessons: [
        {
          id: "paths-and-discovery",
          title: "Paths and discovery",
          summary: "The shell resolves a relative path against the current directory. System configuration usually lives under /etc, changing application data under /var and user files under home directories.",
          topics: ["absolute paths", "relative paths", "filesystem hierarchy", "manual pages"],
          practice: "Follow a symlink and compare the displayed and resolved paths.",
          snippet: {
            lang: "bash",
            code: "pwd\nls -la\nreadlink -f ."
          }
        },
        {
          id: "pipelines-and-quoting",
          title: "Pipelines and quoting",
          summary: "A pipe connects standard output to another process's standard input. Quoting determines whether the shell splits a filename containing spaces before the program sees it.",
          topics: ["standard streams", "quoting", "redirection", "exit status"],
          practice: "Count lines in a file whose name contains spaces and redirect only the count.",
          snippet: {
            lang: "bash",
            code: "wc -l < \"field notes.txt\""
          }
        },
        {
          id: "permissions-and-identity",
          title: "Permissions and identity",
          summary: "For a directory, execute permission allows traversal while read permission exposes names. Group membership and the parent directories matter when diagnosing an access error.",
          topics: ["UID", "GID", "mode bits", "umask"],
          practice: "Create two nested scratch directories and predict which paths a second test user can traverse.",
          snippet: {
            lang: "bash",
            code: "id\numask\nnamei -l /etc/hosts"
          }
        }
      ]
    },
    {
      level: "core",
      title: "Run and observe services",
      goal: "Diagnose a local service starting from its process and logs.",
      checkpoint: "Explain one failed test service using its exit code, unit status and timestamped log.",
      lessons: [
        {
          id: "processes-and-signals",
          title: "Processes and signals",
          summary: "A process has a parent, an execution state and open file descriptors. SIGTERM requests orderly shutdown and a program may handle it to release resources.",
          topics: ["PID", "PPID", "SIGTERM", "wait"],
          practice: "Start a sleep process from your shell, terminate that child and inspect its exit status.",
          snippet: {
            lang: "bash",
            code: "sleep 60 &\nchild=$!\nkill -TERM \"$child\"\nwait \"$child\""
          }
        },
        {
          id: "systemd-units",
          title: "Systemd units",
          summary: "A unit declares how a service starts and what it needs. Ordering and requirement dependencies express different relationships.",
          topics: ["service units", "targets", "dependencies", "user units"],
          practice: "Write a user oneshot service that records a timestamp and inspect its result.",
          snippet: {
            lang: "bash",
            code: "systemctl --user list-units --type=service"
          }
        },
        {
          id: "logs-and-boot-history",
          title: "Logs and boot history",
          summary: "The journal indexes events by boot, unit and process. On systems with another logger, locate that service's configured log destination instead.",
          topics: ["journald", "boot IDs", "priority", "syslog"],
          practice: "Filter one boot to a service and match the final log event to its exit status.",
          snippet: {
            lang: "bash",
            code: "journalctl --list-boots\njournalctl -b -p warning"
          }
        },
        {
          id: "scripts-and-timers",
          title: "Scripts and timers",
          summary: "A script must specify its inputs and report failure through its exit status. Cron and systemd timers supply different environments from an interactive terminal.",
          topics: ["shell functions", "quoting", "cron", "calendar timers"],
          practice: "Schedule a user-owned report and verify it succeeds with a minimal PATH.",
          snippet: {
            lang: "bash",
            code: "systemctl --user list-timers --all"
          }
        }
      ]
    },
    {
      level: "core",
      title: "Connect and protect a host",
      goal: "Trace a local service from listener to policy decision.",
      checkpoint: "Document a working client request and a denied one using listener, routing and policy evidence.",
      lessons: [
        {
          id: "interfaces-and-sockets",
          title: "Interfaces and sockets",
          summary: "An interface needs an address and an applicable route before a packet can leave. Listening sockets identify which local addresses actually accept connections.",
          topics: ["ip route", "ip address", "ss", "DNS"],
          practice: "Determine whether a local test service listens on loopback or on every interface.",
          snippet: {
            lang: "bash",
            code: "ip -brief address\nip route\nss -lnt"
          }
        },
        {
          id: "packet-filtering",
          title: "Packet filtering",
          summary: "An nftables base chain attaches to a hook and chooses a default policy. Rule order and connection state explain why two seemingly similar packets receive different treatment.",
          topics: ["nftables", "hooks", "connection state", "counters"],
          practice: "Review a disposable guest's rules and trace an allowed loopback flow on paper.",
          snippet: {
            lang: "bash",
            code: "sudo nft list ruleset"
          }
        },
        {
          id: "identity-and-confinement",
          title: "Identity and confinement",
          summary: "SSH key authentication identifies a principal while file permissions and mandatory access control constrain its actions. Validate changes from a second session before closing the first.",
          topics: ["sshd -t", "authorized_keys", "SELinux", "AppArmor"],
          practice: "In a VM, validate the SSH configuration and inspect which confinement policy is active.",
          snippet: {
            lang: "bash",
            code: "sudo sshd -t"
          }
        }
      ]
    },
    {
      level: "advanced",
      title: "Manage persistent storage",
      goal: "Explain how a pathname reaches a device and restore a file from backup.",
      checkpoint: "Recover a changed fixture and verify its hash against the original.",
      lessons: [
        {
          id: "devices-and-mounts",
          title: "Devices and mounts",
          summary: "A block device can hold a partition, filesystem or LVM physical volume. The mount table reveals which filesystem actually serves a path.",
          topics: ["lsblk", "UUID", "fstab", "mount namespaces"],
          practice: "Draw the layers underneath the root filesystem on a guest.",
          snippet: {
            lang: "bash",
            code: "lsblk -f\nfindmnt /"
          }
        },
        {
          id: "logical-volumes",
          title: "Logical volumes",
          summary: "LVM pools physical extents into a volume group and maps them into logical volumes. Growing a logical volume and growing the filesystem are distinct operations.",
          topics: ["PV", "VG", "LV", "extents"],
          practice: "On a throwaway guest disk compare the reported sizes at each layer before and after a test expansion.",
          snippet: {
            lang: "bash",
            code: "sudo pvs\nsudo vgs\nsudo lvs"
          }
        },
        {
          id: "btrfs-snapshots-and-backups",
          title: "Btrfs snapshots and backups",
          summary: "A snapshot shares extents with its source until changes require new blocks. A snapshot on the same disk shares its failure domain, so restore a separate backup as well.",
          topics: ["subvolumes", "copy on write", "send and receive", "restore"],
          practice: "Snapshot a test subvolume, edit a fixture and recover both versions to separate paths.",
          snippet: {
            lang: "bash",
            code: "sudo btrfs subvolume list /"
          }
        }
      ]
    },
    {
      level: "advanced",
      title: "Measure and isolate workloads",
      goal: "Distinguish resource saturation from a workload's own behavior.",
      checkpoint: "Compare two runs with identical inputs and explain one observed limit.",
      lessons: [
        {
          id: "cpu-and-tracing",
          title: "CPU and tracing",
          summary: "Sampling counts events while tracing records selected activity. Match the measurement interval and permissions to the question before interpreting results.",
          topics: ["perf stat", "perf record", "eBPF tracepoints", "sampling bias"],
          practice: "Profile a local compression job, then identify an available scheduler tracepoint that could explain waiting.",
          snippet: {
            lang: "bash",
            code: "perf stat gzip -c /etc/services > /dev/null"
          }
        },
        {
          id: "namespaces-from-scratch",
          title: "Namespaces from scratch",
          summary: "Namespaces change what a process can see, such as its hostname, PID tree or mounts. A process may have one private namespace and still share another.",
          topics: ["unshare", "UTS namespace", "PID namespace", "procfs"],
          practice: "On a guest permitting user namespaces, compare a child shell's UTS namespace identifier with its parent's.",
          snippet: {
            lang: "bash",
            code: "readlink /proc/self/ns/uts\nunshare --user --map-root-user --uts readlink /proc/self/ns/uts"
          }
        },
        {
          id: "resource-control",
          title: "Resource control",
          summary: "A cgroup v2 controller accounts for or limits resources consumed by its members. Namespaces alone cannot impose a memory budget.",
          topics: ["cgroup v2", "memory.max", "cpu.max", "delegation"],
          practice: "Build a miniature container from a private root, PID and mount namespaces and a delegated memory-limited cgroup in a test VM. Inspect its process view and accounting.",
          snippet: {
            lang: "bash",
            code: "cat /proc/self/cgroup\ncat /sys/fs/cgroup/cgroup.controllers"
          }
        }
      ]
    },
    {
      level: "expert",
      title: "Build the boot path",
      goal: "Boot a self-built kernel and explain the userspace it launches.",
      checkpoint: "Start a separate VM with your build, identify PID 1 and retain a working fallback.",
      lessons: [
        {
          id: "modules-and-configuration",
          title: "Modules and configuration",
          summary: "A module extends the running kernel only if compatible with its ABI and loading policy. Device support needed before mounting root must be built in or available through the initramfs.",
          topics: ["modinfo", "kernel config", "initramfs", "signing"],
          practice: "Trace one storage driver from kernel configuration to its installed module or built-in entry.",
          snippet: {
            lang: "bash",
            code: "uname -r\nlsmod"
          }
        },
        {
          id: "kernel-builds",
          title: "Kernel builds",
          summary: "A kernel build fixes a source revision, configuration and toolchain. A separate release suffix keeps a test image distinguishable from a guest's working kernel.",
          topics: ["out-of-tree build", "local version", "boot entries"],
          practice: "Build a configured kernel in a separate output directory and boot it using a distinct VM loader entry.",
          snippet: {
            lang: "bash",
            code: "make O=\"$PWD/build\" defconfig"
          }
        },
        {
          id: "linux-from-scratch",
          title: "Linux From Scratch",
          summary: "LFS constructs a temporary toolchain before building the target userspace in isolation. The order prevents host headers and libraries from silently entering the target.",
          topics: ["cross-toolchain", "chroot", "ELF interpreter", "first boot"],
          practice: "Follow one LFS book edition in a dedicated guest and inspect a target binary's interpreter before booting.",
          snippet: {
            lang: "bash",
            code: "readelf -l /bin/sh"
          }
        }
      ]
    }
  ],
  cheatsheet: [
    {
      task: "Show current directory",
      command: "pwd"
    },
    {
      task: "List hidden entries",
      command: "ls -la"
    },
    {
      task: "Read a command manual",
      command: "man find"
    },
    {
      task: "Resolve a path",
      command: "readlink -f ."
    },
    {
      task: "Inspect path permissions",
      command: "namei -l /etc/hosts"
    },
    {
      task: "Inspect current identity",
      command: "id"
    },
    {
      task: "Show creation mask",
      command: "umask"
    },
    {
      task: "Count lines",
      command: "wc -l /etc/services"
    },
    {
      task: "Preview a file",
      command: "head /etc/services"
    },
    {
      task: "Find recent configuration files",
      command: "find /etc -type f -mtime -1"
    },
    {
      task: "List processes",
      command: "ps -eo pid,ppid,stat,comm"
    },
    {
      task: "Inspect memory",
      command: "free -h"
    },
    {
      task: "Inspect load",
      command: "uptime"
    },
    {
      task: "Show failed units",
      command: "systemctl --failed"
    },
    {
      task: "Inspect timer activation",
      command: "systemctl list-timers --all"
    },
    {
      task: "List user cron entries",
      command: "crontab -l"
    },
    {
      task: "Inspect boot logs",
      command: "journalctl -b"
    },
    {
      task: "List boot history",
      command: "journalctl --list-boots"
    },
    {
      task: "List interface addresses",
      command: "ip -brief address"
    },
    {
      task: "Read routing decisions",
      command: "ip route get 127.0.0.1"
    },
    {
      task: "List listening TCP sockets",
      command: "ss -lnt"
    },
    {
      task: "Resolve a local hostname",
      command: "getent hosts localhost"
    },
    {
      task: "Read firewall rules",
      command: "sudo nft list ruleset"
    },
    {
      task: "Validate SSH server settings",
      command: "sudo sshd -t"
    },
    {
      task: "Inspect SELinux state",
      command: "getenforce"
    },
    {
      task: "Inspect AppArmor profiles",
      command: "sudo aa-status"
    },
    {
      task: "List devices and formats",
      command: "lsblk -f"
    },
    {
      task: "Locate the root mount",
      command: "findmnt /"
    },
    {
      task: "Inspect filesystem capacity",
      command: "df -h"
    },
    {
      task: "List logical volumes",
      command: "sudo lvs"
    },
    {
      task: "List Btrfs subvolumes",
      command: "sudo btrfs subvolume list /"
    },
    {
      task: "List performance events",
      command: "perf list"
    },
    {
      task: "List available eBPF tracepoints with bpftrace",
      command: "sudo bpftrace -l 'tracepoint:sched:*'"
    },
    {
      task: "Read cgroup membership",
      command: "cat /proc/self/cgroup"
    },
    {
      task: "List loaded modules",
      command: "lsmod"
    },
    {
      task: "Read module metadata",
      command: "modinfo loop"
    },
    {
      task: "Inspect kernel build version",
      command: "uname -r"
    }
  ],
  projects: [
    {
      id: "linux-host-field-guide",
      title: "Host field guide",
      level: "foundation",
      pitch: "Map a fresh guest from login shell to root filesystem.",
      skills: ["navigation", "permissions"],
      milestones: ["Identify the current identity", "Trace a command path", "Annotate the mount layout"]
    },
    {
      id: "linux-scheduled-status-report",
      title: "Scheduled status report",
      level: "core",
      pitch: "Record a periodic local health report under a user account.",
      skills: ["timers", "logging"],
      milestones: ["Write the script", "Schedule a timer", "Diagnose a deliberately missing input"]
    },
    {
      id: "linux-restore-rehearsal",
      title: "Restore rehearsal",
      level: "advanced",
      pitch: "Recover a fixture from an independent backup and measure the recovery time.",
      skills: ["Btrfs", "checksums"],
      milestones: ["Create a fixture", "Back it up", "Restore into a clean directory"]
    },
    {
      id: "linux-kernel-boot-notebook",
      title: "Kernel boot notebook",
      level: "expert",
      pitch: "Deliver two independently bootable kernels with documented configuration differences.",
      skills: ["kernel", "bootloader"],
      milestones: ["Record build inputs", "Boot the alternate kernel", "Verify the fallback"]
    }
  ],
  books: [
    {
      title: "The Linux Command Line",
      author: "William Shotts",
      kind: "book",
      note: "Builds terminal fluency from navigation through pipelines to complete shell scripts."
    },
    {
      title: "The Linux Programming Interface",
      author: "Michael Kerrisk",
      kind: "book",
      note: "Pairs syscall semantics with detailed experiments on processes and file descriptors."
    },
    {
      title: "Systems Performance",
      author: "Brendan Gregg",
      kind: "book",
      note: "Connects workload symptoms to measured utilization, saturation and errors."
    }
  ],
  resources: [
    {
      title: "Linux kernel documentation",
      kind: "docs",
      url: "https://docs.kernel.org/",
      free: true
    },
    {
      title: "Linux From Scratch book",
      kind: "docs",
      url: "https://www.linuxfromscratch.org/lfs/",
      free: true
    },
    {
      title: "Linux man-pages project",
      kind: "docs",
      url: "https://www.kernel.org/doc/man-pages/",
      free: true
    }
  ]
}

