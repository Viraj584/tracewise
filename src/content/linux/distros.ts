import type { Distro } from '../schema'

export const distros: Distro[] = [
  {
    id: "ubuntu",
    name: "Ubuntu",
    family: "debian",
    packageManager: "APT and Snap",
    initSystem: "systemd",
    releaseModel: "lts",
    difficulty: "foundation",
    bestFor: ["Desktop onboarding", "Long-lived servers"],
    summary: "APT selects versions from configured archive pockets. A snap tracks a channel and carries its own confinement metadata.",
    install: {
      level: "foundation",
      title: "Install Ubuntu",
      goal: "Boot a persistent Ubuntu guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Use an Ubuntu LTS ISO and the guided installer on a blank virtual disk. Check the EFI partition and GRUB target before confirming the layout.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Package origins",
        goal: "Compare the origins and update paths of two installed applications.",
        lessons: [
          {
            id: "package-origins",
            title: "Package origins",
            summary: "APT selects versions from configured archive pockets. A snap tracks a channel and carries its own confinement metadata.",
            topics: ["APT pockets", "Snaps", "update channels"],
            practice: "Compare the origins and update paths of two installed applications."
          }
        ],
        checkpoint: "Compare the origins and update paths of two installed applications."
      },
      {
        level: "advanced",
        title: "Network configuration",
        goal: "Match a Netplan definition to the active interface and its renderer.",
        lessons: [
          {
            id: "network-configuration",
            title: "Network configuration",
            summary: "Netplan generates backend-specific configuration from YAML. Identify the renderer before interpreting interface state.",
            topics: ["Netplan", "NetworkManager", "systemd-networkd"],
            practice: "Match a Netplan definition to the active interface and its renderer."
          }
        ],
        checkpoint: "Match a Netplan definition to the active interface and its renderer."
      },
      {
        level: "expert",
        title: "Release maintenance",
        goal: "Rehearse an LTS upgrade on a clone and test one service before and after.",
        lessons: [
          {
            id: "release-maintenance",
            title: "Release maintenance",
            summary: "An LTS upgrade changes the base archive and may disable external repositories. A restored clone makes the upgrade path testable.",
            topics: ["LTS upgrades", "release notes", "third-party repositories"],
            practice: "Rehearse an LTS upgrade on a clone and test one service before and after."
          }
        ],
        checkpoint: "Rehearse an LTS upgrade on a clone and test one service before and after."
      }
    ],
    cheatsheet: [
      {
        task: "Package candidates",
        command: "apt-cache policy"
      },
      {
        task: "Installed packages",
        command: "apt list --installed"
      },
      {
        task: "Incomplete package transactions",
        command: "dpkg --audit"
      },
      {
        task: "Installed snaps",
        command: "snap list"
      },
      {
        task: "Snap transactions",
        command: "snap changes"
      },
      {
        task: "Netplan configuration",
        command: "netplan get"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "ubuntu-package-provenance-card",
        title: "Package provenance card",
        level: "core",
        pitch: "Compare the origins and update paths of two installed applications.",
        skills: ["APT pockets", "Snaps", "update channels"]
      },
      {
        id: "ubuntu-network-handover",
        title: "Network handover",
        level: "advanced",
        pitch: "Match a Netplan definition to the active interface and its renderer.",
        skills: ["Netplan", "NetworkManager", "systemd-networkd"]
      },
      {
        id: "ubuntu-lts-upgrade-rehearsal",
        title: "LTS upgrade rehearsal",
        level: "expert",
        pitch: "Rehearse an LTS upgrade on a clone and test one service before and after.",
        skills: ["LTS upgrades", "release notes", "third-party repositories"]
      }
    ]
  },
  {
    id: "debian",
    name: "Debian",
    family: "debian",
    packageManager: "APT and dpkg",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "core",
    bestFor: ["Stable servers", "Packaging"],
    summary: "A suite determines which set of package versions APT considers. Backports let selected packages move on a different cadence.",
    install: {
      level: "foundation",
      title: "Install Debian",
      goal: "Boot a persistent Debian guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the matching Debian installer ISO. Use guided partitioning on an empty virtual disk and install GRUB in the same firmware mode used by the installer.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Archive suites",
        goal: "Explain the candidate version of one package from its priority and suite.",
        lessons: [
          {
            id: "archive-suites",
            title: "Archive suites",
            summary: "A suite determines which set of package versions APT considers. Backports let selected packages move on a different cadence.",
            topics: ["stable", "security", "backports"],
            practice: "Explain the candidate version of one package from its priority and suite."
          }
        ],
        checkpoint: "Explain the candidate version of one package from its priority and suite."
      },
      {
        level: "advanced",
        title: "Package anatomy",
        goal: "Unpack a source package and map its control stanzas to binary outputs.",
        lessons: [
          {
            id: "package-anatomy",
            title: "Package anatomy",
            summary: "A source package can produce several binary packages. The debian directory records packaging decisions separately from upstream code.",
            topics: ["source packages", "Debian patches", "build dependencies"],
            practice: "Unpack a source package and map its control stanzas to binary outputs."
          }
        ],
        checkpoint: "Unpack a source package and map its control stanzas to binary outputs."
      },
      {
        level: "expert",
        title: "Release transitions",
        goal: "Upgrade a throwaway stable installation and reconcile a modified configuration file.",
        lessons: [
          {
            id: "release-transitions",
            title: "Release transitions",
            summary: "A release upgrade can require operator decisions about local configuration. Rehearse those decisions with a backup of the previous files.",
            topics: ["release notes", "obsolete packages", "conffiles"],
            practice: "Upgrade a throwaway stable installation and reconcile a modified configuration file."
          }
        ],
        checkpoint: "Upgrade a throwaway stable installation and reconcile a modified configuration file."
      }
    ],
    cheatsheet: [
      {
        task: "Archive priorities",
        command: "apt-cache policy"
      },
      {
        task: "Manual selections",
        command: "apt-mark showmanual"
      },
      {
        task: "Package versions",
        command: "dpkg-query -W"
      },
      {
        task: "Package consistency",
        command: "dpkg --audit"
      },
      {
        task: "Source metadata (enable deb-src first)",
        command: "apt-cache showsrc hello"
      },
      {
        task: "Upgrade candidates",
        command: "apt list --upgradable"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "debian-suite-comparison",
        title: "Suite comparison",
        level: "core",
        pitch: "Explain the candidate version of one package from its priority and suite.",
        skills: ["stable", "security", "backports"]
      },
      {
        id: "debian-package-family-tree",
        title: "Package family tree",
        level: "advanced",
        pitch: "Unpack a source package and map its control stanzas to binary outputs.",
        skills: ["source packages", "Debian patches", "build dependencies"]
      },
      {
        id: "debian-release-transition-log",
        title: "Release transition log",
        level: "expert",
        pitch: "Upgrade a throwaway stable installation and reconcile a modified configuration file.",
        skills: ["release notes", "obsolete packages", "conffiles"]
      }
    ]
  },
  {
    id: "linux-mint",
    name: "Linux Mint",
    family: "debian",
    packageManager: "APT and Flatpak",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "foundation",
    bestFor: ["Cinnamon desktops", "Desktop migration"],
    summary: "Update Manager exposes kernel series alongside ordinary packages. A previous kernel can provide a recovery path after a driver regression.",
    install: {
      level: "foundation",
      title: "Install Linux Mint",
      goal: "Boot a persistent Linux Mint guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Cinnamon edition ISO in UEFI mode. Review the guided EFI and root partitions on a blank disk and verify that the GRUB entry starts Mint.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Update control",
        goal: "Record the selected mirror and identify a previous kernel in the boot menu.",
        lessons: [
          {
            id: "update-control",
            title: "Update control",
            summary: "Update Manager exposes kernel series alongside ordinary packages. A previous kernel can provide a recovery path after a driver regression.",
            topics: ["Update Manager", "APT mirrors", "kernel selection"],
            practice: "Record the selected mirror and identify a previous kernel in the boot menu."
          }
        ],
        checkpoint: "Record the selected mirror and identify a previous kernel in the boot menu."
      },
      {
        level: "advanced",
        title: "Desktop applications",
        goal: "Inspect a Flatpak's permissions and compare them with its system-package counterpart.",
        lessons: [
          {
            id: "desktop-applications",
            title: "Desktop applications",
            summary: "Mint offers system packages and sandboxed applications through one desktop workflow. Their file access and update mechanisms differ.",
            topics: ["Software Manager", "Flatpak", "permissions"],
            practice: "Inspect a Flatpak's permissions and compare them with its system-package counterpart."
          }
        ],
        checkpoint: "Inspect a Flatpak's permissions and compare them with its system-package counterpart."
      },
      {
        level: "expert",
        title: "Snapshot recovery",
        goal: "Restore a harmless system configuration change on a clone and verify personal files separately.",
        lessons: [
          {
            id: "snapshot-recovery",
            title: "Snapshot recovery",
            summary: "Timeshift captures configured system paths. Personal documents need their own backup policy.",
            topics: ["Timeshift", "system snapshots", "user data"],
            practice: "Restore a harmless system configuration change on a clone and verify personal files separately."
          }
        ],
        checkpoint: "Restore a harmless system configuration change on a clone and verify personal files separately."
      }
    ],
    cheatsheet: [
      {
        task: "Package candidates",
        command: "apt-cache policy"
      },
      {
        task: "Manual selections",
        command: "apt-mark showmanual"
      },
      {
        task: "Installed Flatpaks",
        command: "flatpak list"
      },
      {
        task: "Flatpak remotes",
        command: "flatpak remotes"
      },
      {
        task: "Timeshift snapshots",
        command: "timeshift --list"
      },
      {
        task: "Desktop system",
        command: "inxi -S"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "linux-mint-desktop-maintenance-card",
        title: "Desktop maintenance card",
        level: "core",
        pitch: "Record the selected mirror and identify a previous kernel in the boot menu.",
        skills: ["Update Manager", "APT mirrors", "kernel selection"]
      },
      {
        id: "linux-mint-application-audit",
        title: "Application audit",
        level: "advanced",
        pitch: "Inspect a Flatpak's permissions and compare them with its system-package counterpart.",
        skills: ["Software Manager", "Flatpak", "permissions"]
      },
      {
        id: "linux-mint-desktop-restore-drill",
        title: "Desktop restore drill",
        level: "expert",
        pitch: "Restore a harmless system configuration change on a clone and verify personal files separately.",
        skills: ["Timeshift", "system snapshots", "user data"]
      }
    ]
  },
  {
    id: "pop-os",
    name: "Pop!_OS",
    family: "debian",
    packageManager: "APT and Flatpak",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "foundation",
    bestFor: ["System76 hardware", "Workstation recovery"],
    summary: "System76 supplies images with hardware-specific driver choices. The installed driver and graphics hardware must agree.",
    install: {
      level: "foundation",
      title: "Install Pop!_OS",
      goal: "Boot a persistent Pop!_OS guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Select the System76 ISO appropriate to the graphics hardware. On a clean UEFI install inspect the ESP, root and recovery partitions and check systemd-boot after first boot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Graphics configuration",
        goal: "Record the GPU, active driver and installed package source.",
        lessons: [
          {
            id: "graphics-configuration",
            title: "Graphics configuration",
            summary: "System76 supplies images with hardware-specific driver choices. The installed driver and graphics hardware must agree.",
            topics: ["GPU image selection", "driver packages", "power profiles"],
            practice: "Record the GPU, active driver and installed package source."
          }
        ],
        checkpoint: "Record the GPU, active driver and installed package source."
      },
      {
        level: "advanced",
        title: "Boot entries",
        goal: "Match the running kernel to its loader entry and kernel arguments.",
        lessons: [
          {
            id: "boot-entries",
            title: "Boot entries",
            summary: "Kernelstub maintains boot files on the EFI system partition. Inspect its configuration alongside the entry that firmware actually starts.",
            topics: ["kernelstub", "systemd-boot", "kernel arguments"],
            practice: "Match the running kernel to its loader entry and kernel arguments."
          }
        ],
        checkpoint: "Match the running kernel to its loader entry and kernel arguments."
      },
      {
        level: "expert",
        title: "Recovery media",
        goal: "Start recovery on a clone and document how to restore applications and user data.",
        lessons: [
          {
            id: "recovery-media",
            title: "Recovery media",
            summary: "The recovery environment has a lifecycle separate from the installed root. A refresh can require reinstalling applications.",
            topics: ["Pop Recovery", "refresh install", "personal backups"],
            practice: "Start recovery on a clone and document how to restore applications and user data."
          }
        ],
        checkpoint: "Start recovery on a clone and document how to restore applications and user data."
      }
    ],
    cheatsheet: [
      {
        task: "Package candidates",
        command: "apt-cache policy"
      },
      {
        task: "Flatpak applications",
        command: "flatpak list"
      },
      {
        task: "UEFI bootloader",
        command: "bootctl status"
      },
      {
        task: "Kernelstub configuration",
        command: "kernelstub -p"
      },
      {
        task: "Filesystem identifiers",
        command: "lsblk -f"
      },
      {
        task: "Kernel arguments",
        command: "cat /proc/cmdline"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "pop-os-graphics-inventory",
        title: "Graphics inventory",
        level: "core",
        pitch: "Record the GPU, active driver and installed package source.",
        skills: ["GPU image selection", "driver packages", "power profiles"]
      },
      {
        id: "pop-os-boot-entry-map",
        title: "Boot entry map",
        level: "advanced",
        pitch: "Match the running kernel to its loader entry and kernel arguments.",
        skills: ["kernelstub", "systemd-boot", "kernel arguments"]
      },
      {
        id: "pop-os-recovery-handbook",
        title: "Recovery handbook",
        level: "expert",
        pitch: "Start recovery on a clone and document how to restore applications and user data.",
        skills: ["Pop Recovery", "refresh install", "personal backups"]
      }
    ]
  },
  {
    id: "fedora",
    name: "Fedora Workstation",
    family: "redhat",
    packageManager: "DNF and RPM",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "core",
    bestFor: ["Upstream development", "SELinux desktops"],
    summary: "DNF resolves dependencies and RPM records installed files. Query the owning package before changing a system file.",
    install: {
      level: "foundation",
      title: "Install Fedora Workstation",
      goal: "Boot a persistent Fedora Workstation guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Workstation live ISO and use Anaconda's automatic storage on a spare virtual disk. Inspect the EFI system partition, boot filesystem and Btrfs layout before booting the installed system.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "dnf repolist"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "RPM transactions",
        goal: "Trace an executable to its RPM and enabled repository.",
        lessons: [
          {
            id: "rpm-transactions",
            title: "RPM transactions",
            summary: "DNF resolves dependencies and RPM records installed files. Query the owning package before changing a system file.",
            topics: ["DNF repositories", "RPM ownership", "package verification"],
            practice: "Trace an executable to its RPM and enabled repository."
          }
        ],
        checkpoint: "Trace an executable to its RPM and enabled repository."
      },
      {
        level: "advanced",
        title: "Security labels",
        goal: "Compare actual and expected labels for a service directory in a VM.",
        lessons: [
          {
            id: "security-labels",
            title: "Security labels",
            summary: "Fedora enables policy enforcement for confined domains. A file's label can explain a denial even when Unix mode bits allow access.",
            topics: ["SELinux contexts", "audit events", "restorecon"],
            practice: "Compare actual and expected labels for a service directory in a VM."
          }
        ],
        checkpoint: "Compare actual and expected labels for a service directory in a VM."
      },
      {
        level: "expert",
        title: "Release upgrades",
        goal: "Rehearse a release upgrade on a snapshot and verify a service after reboot.",
        lessons: [
          {
            id: "release-upgrades",
            title: "Release upgrades",
            summary: "Release upgrades stage packages before an offline transition. External repositories may lag behind the next release.",
            topics: ["DNF system-upgrade", "offline transaction", "third-party repos"],
            practice: "Rehearse a release upgrade on a snapshot and verify a service after reboot."
          }
        ],
        checkpoint: "Rehearse a release upgrade on a snapshot and verify a service after reboot."
      }
    ],
    cheatsheet: [
      {
        task: "Enabled repositories",
        command: "dnf repolist"
      },
      {
        task: "Installed packages",
        command: "dnf list --installed"
      },
      {
        task: "Kernel packages",
        command: "rpm -q kernel"
      },
      {
        task: "Owner of bash",
        command: "rpm -qf /usr/bin/bash"
      },
      {
        task: "SELinux mode",
        command: "getenforce"
      },
      {
        task: "Label on /var",
        command: "ls -Zd /var"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "fedora-rpm-inventory",
        title: "RPM inventory",
        level: "core",
        pitch: "Trace an executable to its RPM and enabled repository.",
        skills: ["DNF repositories", "RPM ownership", "package verification"]
      },
      {
        id: "fedora-label-review",
        title: "Label review",
        level: "advanced",
        pitch: "Compare actual and expected labels for a service directory in a VM.",
        skills: ["SELinux contexts", "audit events", "restorecon"]
      },
      {
        id: "fedora-workstation-transition",
        title: "Workstation transition",
        level: "expert",
        pitch: "Rehearse a release upgrade on a snapshot and verify a service after reboot.",
        skills: ["DNF system-upgrade", "offline transaction", "third-party repos"]
      }
    ]
  },
  {
    id: "enterprise-linux",
    name: "RHEL, Rocky Linux and AlmaLinux",
    family: "redhat",
    packageManager: "DNF and RPM",
    initSystem: "systemd",
    releaseModel: "lts",
    difficulty: "core",
    bestFor: ["Enterprise fleets", "Long-lived services"],
    summary: "Each vendor publishes its own repositories and errata. RHEL subscription tooling differs from the repository setup of Rocky and AlmaLinux.",
    install: {
      level: "foundation",
      title: "Install RHEL, Rocky Linux and AlmaLinux",
      goal: "Boot a persistent RHEL, Rocky Linux and AlmaLinux guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Choose the installation ISO for one of the three vendors. In Anaconda inspect the EFI, boot and LVM proposal on an empty VM disk and verify the bootloader target.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "dnf repolist"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Vendor repositories",
        goal: "Compare the repository IDs and release packages on two same-major-version guests.",
        lessons: [
          {
            id: "vendor-repositories",
            title: "Vendor repositories",
            summary: "Each vendor publishes its own repositories and errata. RHEL subscription tooling differs from the repository setup of Rocky and AlmaLinux.",
            topics: ["BaseOS", "AppStream", "subscription management"],
            practice: "Compare the repository IDs and release packages on two same-major-version guests."
          }
        ],
        checkpoint: "Compare the repository IDs and release packages on two same-major-version guests."
      },
      {
        level: "advanced",
        title: "Service policy",
        goal: "Document the service unit, firewall zone and labels of a sample web root.",
        lessons: [
          {
            id: "service-policy",
            title: "Service policy",
            summary: "A service may require both a permitted network path and an appropriate SELinux context. Inspect these independently during configuration review.",
            topics: ["SELinux", "firewalld", "system roles"],
            practice: "Document the service unit, firewall zone and labels of a sample web root."
          }
        ],
        checkpoint: "Document the service unit, firewall zone and labels of a sample web root."
      },
      {
        level: "expert",
        title: "Fleet installation",
        goal: "Provision two guests from reviewed Kickstart files and compare installed manifests.",
        lessons: [
          {
            id: "fleet-installation",
            title: "Fleet installation",
            summary: "Kickstart describes repeatable installation choices for Anaconda. Package sources and vendor-specific registration must match the chosen image.",
            topics: ["Kickstart", "release packages", "errata"],
            practice: "Provision two guests from reviewed Kickstart files and compare installed manifests."
          }
        ],
        checkpoint: "Provision two guests from reviewed Kickstart files and compare installed manifests."
      }
    ],
    cheatsheet: [
      {
        task: "Enabled repositories",
        command: "dnf repolist"
      },
      {
        task: "Owner of release metadata",
        command: "rpm -qf /etc/redhat-release"
      },
      {
        task: "Vendor branding",
        command: "cat /etc/redhat-release"
      },
      {
        task: "Advisory metadata",
        command: "dnf updateinfo list"
      },
      {
        task: "SELinux mode",
        command: "getenforce"
      },
      {
        task: "Firewall zones",
        command: "firewall-cmd --get-active-zones"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "enterprise-linux-repository-comparison",
        title: "Repository comparison",
        level: "core",
        pitch: "Compare the repository IDs and release packages on two same-major-version guests.",
        skills: ["BaseOS", "AppStream", "subscription management"]
      },
      {
        id: "enterprise-linux-service-policy-record",
        title: "Service policy record",
        level: "advanced",
        pitch: "Document the service unit, firewall zone and labels of a sample web root.",
        skills: ["SELinux", "firewalld", "system roles"]
      },
      {
        id: "enterprise-linux-enterprise-build-comparison",
        title: "Enterprise build comparison",
        level: "expert",
        pitch: "Provision two guests from reviewed Kickstart files and compare installed manifests.",
        skills: ["Kickstart", "release packages", "errata"]
      }
    ]
  },
  {
    id: "centos-stream",
    name: "CentOS Stream",
    family: "redhat",
    packageManager: "DNF and RPM",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "advanced",
    bestFor: ["Enterprise compatibility testing", "Pre-release feedback"],
    summary: "Stream delivers changes along a major RHEL development line. Package release strings let you distinguish successive builds of the same upstream version.",
    install: {
      level: "foundation",
      title: "Install CentOS Stream",
      goal: "Boot a persistent CentOS Stream guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Stream installer ISO for the intended major series. Let Anaconda propose partitions on a spare disk, inspect its EFI boot target and record the installed release package.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "dnf repolist"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Stream lineage",
        goal: "Record two package builds and explain their version and release components.",
        lessons: [
          {
            id: "stream-lineage",
            title: "Stream lineage",
            summary: "Stream delivers changes along a major RHEL development line. Package release strings let you distinguish successive builds of the same upstream version.",
            topics: ["major streams", "RHEL development", "RPM releases"],
            practice: "Record two package builds and explain their version and release components."
          }
        ],
        checkpoint: "Record two package builds and explain their version and release components."
      },
      {
        level: "advanced",
        title: "Compatibility testing",
        goal: "Capture a baseline response and compare it after a staged update.",
        lessons: [
          {
            id: "compatibility-testing",
            title: "Compatibility testing",
            summary: "A staging guest can expose integration changes before a fleet update. Test the service contract across package transactions.",
            topics: ["staging hosts", "service tests", "DNF history"],
            practice: "Capture a baseline response and compare it after a staged update."
          }
        ],
        checkpoint: "Capture a baseline response and compare it after a staged update."
      },
      {
        level: "expert",
        title: "Upstream feedback",
        goal: "Write a report for a simulated regression with build IDs and an expected result.",
        lessons: [
          {
            id: "upstream-feedback",
            title: "Upstream feedback",
            summary: "A useful package report identifies the exact build and a small observable failure. Changelogs help narrow the change window.",
            topics: ["source RPMs", "changelogs", "reports"],
            practice: "Write a report for a simulated regression with build IDs and an expected result."
          }
        ],
        checkpoint: "Write a report for a simulated regression with build IDs and an expected result."
      }
    ],
    cheatsheet: [
      {
        task: "Enabled repositories",
        command: "dnf repolist"
      },
      {
        task: "Transaction history",
        command: "dnf history list"
      },
      {
        task: "Distribution release package",
        command: "rpm -q centos-stream-release"
      },
      {
        task: "Installed kernels",
        command: "rpm -q kernel"
      },
      {
        task: "Bash package changelog",
        command: "rpm -q --changelog bash"
      },
      {
        task: "Bash metadata",
        command: "dnf info bash"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "centos-stream-build-ledger",
        title: "Build ledger",
        level: "core",
        pitch: "Record two package builds and explain their version and release components.",
        skills: ["major streams", "RHEL development", "RPM releases"]
      },
      {
        id: "centos-stream-compatibility-gate",
        title: "Compatibility gate",
        level: "advanced",
        pitch: "Capture a baseline response and compare it after a staged update.",
        skills: ["staging hosts", "service tests", "DNF history"]
      },
      {
        id: "centos-stream-maintainer-handoff",
        title: "Maintainer handoff",
        level: "expert",
        pitch: "Write a report for a simulated regression with build IDs and an expected result.",
        skills: ["source RPMs", "changelogs", "reports"]
      }
    ]
  },
  {
    id: "arch",
    name: "Arch Linux",
    family: "arch",
    packageManager: "pacman and makepkg",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "advanced",
    bestFor: ["Manual configuration", "Rolling workstations"],
    summary: "Arch packages move together in a rolling repository. Read distribution news and plan a full upgrade to avoid inconsistent libraries.",
    install: {
      level: "foundation",
      title: "Install Arch Linux",
      goal: "Boot a persistent Arch Linux guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Follow the ArchWiki installation guide from the official ISO. On a blank UEFI VM disk create an ESP and root, mount them, install the base system and configure systemd-boot with the correct root identifier.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "pacman -Q"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Coherent upgrades",
        goal: "Trace a file to its package and record the news checks preceding an upgrade.",
        lessons: [
          {
            id: "coherent-upgrades",
            title: "Coherent upgrades",
            summary: "Arch packages move together in a rolling repository. Read distribution news and plan a full upgrade to avoid inconsistent libraries.",
            topics: ["pacman", "Arch news", "package ownership"],
            practice: "Trace a file to its package and record the news checks preceding an upgrade."
          }
        ],
        checkpoint: "Trace a file to its package and record the news checks preceding an upgrade."
      },
      {
        level: "advanced",
        title: "Local packages",
        goal: "Write a PKGBUILD for your own small utility and inspect the resulting archive.",
        lessons: [
          {
            id: "local-packages",
            title: "Local packages",
            summary: "An AUR entry supplies build instructions contributed by a user. Read the source and build steps before building as an unprivileged account.",
            topics: ["AUR", "PKGBUILD", "makepkg"],
            practice: "Write a PKGBUILD for your own small utility and inspect the resulting archive."
          }
        ],
        checkpoint: "Write a PKGBUILD for your own small utility and inspect the resulting archive."
      },
      {
        level: "expert",
        title: "Boot recovery",
        goal: "Trace a known-good boot from its loader entry to its initramfs hooks on a clone.",
        lessons: [
          {
            id: "boot-recovery",
            title: "Boot recovery",
            summary: "Initramfs hooks determine which support is available before root is mounted. Loader entries must reference the matching kernel and image.",
            topics: ["mkinitcpio", "systemd-boot", "ArchWiki"],
            practice: "Trace a known-good boot from its loader entry to its initramfs hooks on a clone."
          }
        ],
        checkpoint: "Trace a known-good boot from its loader entry to its initramfs hooks on a clone."
      }
    ],
    cheatsheet: [
      {
        task: "Installed packages",
        command: "pacman -Q"
      },
      {
        task: "Foreign packages",
        command: "pacman -Qm"
      },
      {
        task: "Orphaned dependencies",
        command: "pacman -Qdt"
      },
      {
        task: "Owner of bash",
        command: "pacman -Qo /usr/bin/bash"
      },
      {
        task: "Source metadata in a PKGBUILD directory",
        command: "makepkg --printsrcinfo"
      },
      {
        task: "Loader entries",
        command: "bootctl list"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "arch-maintenance-journal",
        title: "Maintenance journal",
        level: "core",
        pitch: "Trace a file to its package and record the news checks preceding an upgrade.",
        skills: ["pacman", "Arch news", "package ownership"]
      },
      {
        id: "arch-local-package",
        title: "Local package",
        level: "advanced",
        pitch: "Write a PKGBUILD for your own small utility and inspect the resulting archive.",
        skills: ["AUR", "PKGBUILD", "makepkg"]
      },
      {
        id: "arch-boot-recovery-map",
        title: "Boot recovery map",
        level: "expert",
        pitch: "Trace a known-good boot from its loader entry to its initramfs hooks on a clone.",
        skills: ["mkinitcpio", "systemd-boot", "ArchWiki"]
      }
    ]
  },
  {
    id: "endeavouros",
    name: "EndeavourOS",
    family: "arch",
    packageManager: "pacman",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "core",
    bestFor: ["Guided Arch installation", "Terminal-oriented desktops"],
    summary: "EndeavourOS supplements Arch repositories with its own tools. Mirror configuration is separate for the two sources.",
    install: {
      level: "foundation",
      title: "Install EndeavourOS",
      goal: "Boot a persistent EndeavourOS guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the EndeavourOS ISO and review Calamares desktop, storage and bootloader choices. Use an empty virtual disk and check the generated entry for the selected loader.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "pacman -Q"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Repository layers",
        goal: "Identify the repository for an EndeavourOS utility and for bash.",
        lessons: [
          {
            id: "repository-layers",
            title: "Repository layers",
            summary: "EndeavourOS supplements Arch repositories with its own tools. Mirror configuration is separate for the two sources.",
            topics: ["Arch mirrors", "EndeavourOS mirrors", "pacman.conf"],
            practice: "Identify the repository for an EndeavourOS utility and for bash."
          }
        ],
        checkpoint: "Identify the repository for an EndeavourOS utility and for bash."
      },
      {
        level: "advanced",
        title: "Kernel entries",
        goal: "List entries before and after adding a supported second kernel on a clone.",
        lessons: [
          {
            id: "kernel-entries",
            title: "Kernel entries",
            summary: "On systemd-boot installations kernel-install integrates new kernels with boot entries. Match the generated initramfs and loader entry to their kernel package.",
            topics: ["kernel-install", "dracut", "systemd-boot"],
            practice: "List entries before and after adding a supported second kernel on a clone."
          }
        ],
        checkpoint: "List entries before and after adding a supported second kernel on a clone."
      },
      {
        level: "expert",
        title: "Rolling maintenance",
        goal: "Build a dated update timeline from pacman.log and verify a rollback snapshot.",
        lessons: [
          {
            id: "rolling-maintenance",
            title: "Rolling maintenance",
            summary: "The transaction log records both Arch and EndeavourOS package changes. Correlate it with the symptoms of an update on a staging guest.",
            topics: ["pacman logs", "distribution news", "package cache"],
            practice: "Build a dated update timeline from pacman.log and verify a rollback snapshot."
          }
        ],
        checkpoint: "Build a dated update timeline from pacman.log and verify a rollback snapshot."
      }
    ],
    cheatsheet: [
      {
        task: "Installed packages",
        command: "pacman -Q"
      },
      {
        task: "EndeavourOS repository contents",
        command: "pacman -Sl endeavouros"
      },
      {
        task: "Foreign packages",
        command: "pacman -Qm"
      },
      {
        task: "Pacman metadata",
        command: "pacman -Qi pacman"
      },
      {
        task: "UEFI loader status",
        command: "bootctl status"
      },
      {
        task: "Mirror configuration files",
        command: "ls /etc/pacman.d"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "endeavouros-mirror-notebook",
        title: "Mirror notebook",
        level: "core",
        pitch: "Identify the repository for an EndeavourOS utility and for bash.",
        skills: ["Arch mirrors", "EndeavourOS mirrors", "pacman.conf"]
      },
      {
        id: "endeavouros-fallback-kernel",
        title: "Fallback kernel",
        level: "advanced",
        pitch: "List entries before and after adding a supported second kernel on a clone.",
        skills: ["kernel-install", "dracut", "systemd-boot"]
      },
      {
        id: "endeavouros-update-rehearsal",
        title: "Update rehearsal",
        level: "expert",
        pitch: "Build a dated update timeline from pacman.log and verify a rollback snapshot.",
        skills: ["pacman logs", "distribution news", "package cache"]
      }
    ]
  },
  {
    id: "cachyos",
    name: "CachyOS",
    family: "arch",
    packageManager: "pacman",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "advanced",
    bestFor: ["Workstation tuning", "Kernel comparisons"],
    summary: "Optimized package repositories target particular CPU features. Guest CPU exposure affects which optimizations are usable.",
    install: {
      level: "foundation",
      title: "Install CachyOS",
      goal: "Boot a persistent CachyOS guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Use the CachyOS desktop ISO and inspect Calamares filesystem and loader choices on a blank guest disk. Record the selected preset and verify the EFI entry after reboot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "pacman -Q"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "CPU repositories",
        goal: "Compare reported CPU flags with enabled repository targets.",
        lessons: [
          {
            id: "cpu-repositories",
            title: "CPU repositories",
            summary: "Optimized package repositories target particular CPU features. Guest CPU exposure affects which optimizations are usable.",
            topics: ["microarchitecture levels", "repository order", "pacman"],
            practice: "Compare reported CPU flags with enabled repository targets."
          }
        ],
        checkpoint: "Compare reported CPU flags with enabled repository targets."
      },
      {
        level: "advanced",
        title: "Kernel variants",
        goal: "Identify a kernel package and verify the fallback entry starts.",
        lessons: [
          {
            id: "kernel-variants",
            title: "Kernel variants",
            summary: "CachyOS offers kernel variants with different scheduling decisions. Keep a bootable reference kernel while comparing behavior.",
            topics: ["scheduler choices", "kernel packages", "fallback boot"],
            practice: "Identify a kernel package and verify the fallback entry starts."
          }
        ],
        checkpoint: "Identify a kernel package and verify the fallback entry starts."
      },
      {
        level: "expert",
        title: "Workload measurement",
        goal: "Compare two kernels across repeated runs and report run-to-run variation.",
        lessons: [
          {
            id: "workload-measurement",
            title: "Workload measurement",
            summary: "A kernel setting can improve a latency-sensitive workload while reducing throughput elsewhere. Repeat the same workload with its inputs and CPU policy recorded.",
            topics: ["latency", "throughput", "repeatability"],
            practice: "Compare two kernels across repeated runs and report run-to-run variation."
          }
        ],
        checkpoint: "Compare two kernels across repeated runs and report run-to-run variation."
      }
    ],
    cheatsheet: [
      {
        task: "Installed packages",
        command: "pacman -Q"
      },
      {
        task: "Repository contents",
        command: "pacman -Sl"
      },
      {
        task: "Installed CachyOS kernel",
        command: "pacman -Q linux-cachyos"
      },
      {
        task: "CPU features",
        command: "lscpu"
      },
      {
        task: "Boot arguments",
        command: "cat /proc/cmdline"
      },
      {
        task: "Running kernel",
        command: "uname -r"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "cachyos-isa-inventory",
        title: "ISA inventory",
        level: "core",
        pitch: "Compare reported CPU flags with enabled repository targets.",
        skills: ["microarchitecture levels", "repository order", "pacman"]
      },
      {
        id: "cachyos-kernel-comparison-kit",
        title: "Kernel comparison kit",
        level: "advanced",
        pitch: "Identify a kernel package and verify the fallback entry starts.",
        skills: ["scheduler choices", "kernel packages", "fallback boot"]
      },
      {
        id: "cachyos-latency-notebook",
        title: "Latency notebook",
        level: "expert",
        pitch: "Compare two kernels across repeated runs and report run-to-run variation.",
        skills: ["latency", "throughput", "repeatability"]
      }
    ]
  },
  {
    id: "manjaro",
    name: "Manjaro",
    family: "arch",
    packageManager: "pacman and Pamac",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "core",
    bestFor: ["Managed kernels", "Rolling desktops"],
    summary: "Manjaro stages packages through its own branches. A package built against newer Arch libraries can be incompatible with the current branch.",
    install: {
      level: "foundation",
      title: "Install Manjaro",
      goal: "Boot a persistent Manjaro guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Start the selected Manjaro edition ISO and review Calamares disk and GRUB choices. Use a blank virtual disk and verify the installed branch, kernel and driver profile on first boot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "pacman-mirrors --get-branch"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Branch policy",
        goal: "Record the branch and mirror status before evaluating a package dependency.",
        lessons: [
          {
            id: "branch-policy",
            title: "Branch policy",
            summary: "Manjaro stages packages through its own branches. A package built against newer Arch libraries can be incompatible with the current branch.",
            topics: ["stable branch", "mirrors", "repository snapshots"],
            practice: "Record the branch and mirror status before evaluating a package dependency."
          }
        ],
        checkpoint: "Record the branch and mirror status before evaluating a package dependency."
      },
      {
        level: "advanced",
        title: "Kernel management",
        goal: "Boot a second supported kernel in a clone and record the running version.",
        lessons: [
          {
            id: "kernel-management",
            title: "Kernel management",
            summary: "Manjaro can retain multiple supported kernels. Boot each candidate before retiring a fallback.",
            topics: ["mhwd-kernel", "LTS kernel", "GRUB entries"],
            practice: "Boot a second supported kernel in a clone and record the running version."
          }
        ],
        checkpoint: "Boot a second supported kernel in a clone and record the running version."
      },
      {
        level: "expert",
        title: "Hardware profiles",
        goal: "Map installed profiles to devices and document the rollback route.",
        lessons: [
          {
            id: "hardware-profiles",
            title: "Hardware profiles",
            summary: "The hardware detection tool records selected profiles. A driver transition should be checked against detected devices and kernel support.",
            topics: ["mhwd", "driver profiles", "PCI devices"],
            practice: "Map installed profiles to devices and document the rollback route."
          }
        ],
        checkpoint: "Map installed profiles to devices and document the rollback route."
      }
    ],
    cheatsheet: [
      {
        task: "Active branch",
        command: "pacman-mirrors --get-branch"
      },
      {
        task: "Mirror status",
        command: "pacman-mirrors --status"
      },
      {
        task: "Installed hardware profiles",
        command: "mhwd -li"
      },
      {
        task: "Compatible profiles",
        command: "mhwd -l"
      },
      {
        task: "Installed kernels",
        command: "mhwd-kernel -li"
      },
      {
        task: "Foreign packages",
        command: "pacman -Qm"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "manjaro-branch-ledger",
        title: "Branch ledger",
        level: "core",
        pitch: "Record the branch and mirror status before evaluating a package dependency.",
        skills: ["stable branch", "mirrors", "repository snapshots"]
      },
      {
        id: "manjaro-dual-kernel-guest",
        title: "Dual-kernel guest",
        level: "advanced",
        pitch: "Boot a second supported kernel in a clone and record the running version.",
        skills: ["mhwd-kernel", "LTS kernel", "GRUB entries"]
      },
      {
        id: "manjaro-driver-handover",
        title: "Driver handover",
        level: "expert",
        pitch: "Map installed profiles to devices and document the rollback route.",
        skills: ["mhwd", "driver profiles", "PCI devices"]
      }
    ]
  },
  {
    id: "opensuse-tumbleweed",
    name: "openSUSE Tumbleweed",
    family: "suse",
    packageManager: "Zypper and RPM",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "core",
    bestFor: ["Rolling snapshots", "Btrfs recovery"],
    summary: "Tumbleweed publishes tested snapshots of the distribution. A distribution upgrade reconciles package versions with one snapshot.",
    install: {
      level: "foundation",
      title: "Install openSUSE Tumbleweed",
      goal: "Boot a persistent openSUSE Tumbleweed guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the official Tumbleweed installer ISO. Review the proposed ESP and Btrfs subvolumes on a blank disk, enable snapshot support and verify the boot menu after installation.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "zypper lr -u"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Snapshot upgrades",
        goal: "Preview a distribution upgrade and explain each vendor or package change.",
        lessons: [
          {
            id: "snapshot-upgrades",
            title: "Snapshot upgrades",
            summary: "Tumbleweed publishes tested snapshots of the distribution. A distribution upgrade reconciles package versions with one snapshot.",
            topics: ["zypper dup", "distribution snapshots", "repository vendors"],
            practice: "Preview a distribution upgrade and explain each vendor or package change."
          }
        ],
        checkpoint: "Preview a distribution upgrade and explain each vendor or package change."
      },
      {
        level: "advanced",
        title: "Filesystem history",
        goal: "Compare two snapshots and identify a path excluded from rollback.",
        lessons: [
          {
            id: "filesystem-history",
            title: "Filesystem history",
            summary: "Package transactions can create paired root snapshots. Subvolumes outside that root snapshot need independent backup.",
            topics: ["Snapper", "Btrfs subvolumes", "pre and post snapshots"],
            practice: "Compare two snapshots and identify a path excluded from rollback."
          }
        ],
        checkpoint: "Compare two snapshots and identify a path excluded from rollback."
      },
      {
        level: "expert",
        title: "Rollback rehearsal",
        goal: "Restore a disposable guest after a harmless configuration change and verify root and home separately.",
        lessons: [
          {
            id: "rollback-rehearsal",
            title: "Rollback rehearsal",
            summary: "A bootable snapshot lets you inspect an earlier system before committing to a rollback. Confirm that data outside the root snapshot still has the expected version.",
            topics: ["read-only snapshots", "boot menu", "default subvolume"],
            practice: "Restore a disposable guest after a harmless configuration change and verify root and home separately."
          }
        ],
        checkpoint: "Restore a disposable guest after a harmless configuration change and verify root and home separately."
      }
    ],
    cheatsheet: [
      {
        task: "Repository URLs",
        command: "zypper lr -u"
      },
      {
        task: "Snapshot upgrade preview",
        command: "zypper dup --dry-run"
      },
      {
        task: "Snapshots",
        command: "snapper list"
      },
      {
        task: "Snapper configurations",
        command: "snapper list-configs"
      },
      {
        task: "Snapper package version",
        command: "rpm -q snapper"
      },
      {
        task: "Root filesystem",
        command: "findmnt /"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "opensuse-tumbleweed-snapshot-manifest",
        title: "Snapshot manifest",
        level: "core",
        pitch: "Preview a distribution upgrade and explain each vendor or package change.",
        skills: ["zypper dup", "distribution snapshots", "repository vendors"]
      },
      {
        id: "opensuse-tumbleweed-change-inspector",
        title: "Change inspector",
        level: "advanced",
        pitch: "Compare two snapshots and identify a path excluded from rollback.",
        skills: ["Snapper", "Btrfs subvolumes", "pre and post snapshots"]
      },
      {
        id: "opensuse-tumbleweed-recovery-ledger",
        title: "Recovery ledger",
        level: "expert",
        pitch: "Restore a disposable guest after a harmless configuration change and verify root and home separately.",
        skills: ["read-only snapshots", "boot menu", "default subvolume"]
      }
    ]
  },
  {
    id: "opensuse-leap",
    name: "openSUSE Leap",
    family: "suse",
    packageManager: "Zypper and RPM",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "core",
    bestFor: ["Stable workstations", "Enterprise-aligned services"],
    summary: "Leap publishes maintenance updates for its release line. Patch metadata connects a fix to its advisory and category.",
    install: {
      level: "foundation",
      title: "Install openSUSE Leap",
      goal: "Boot a persistent openSUSE Leap guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Choose a supported Leap ISO for the guest CPU and firmware. Review the installer's Btrfs and EFI proposals on an empty disk and verify the installed boot entry and release repositories.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "zypper lr -u"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Maintenance patches",
        goal: "Inspect a patch and identify its affected installed packages.",
        lessons: [
          {
            id: "maintenance-patches",
            title: "Maintenance patches",
            summary: "Leap publishes maintenance updates for its release line. Patch metadata connects a fix to its advisory and category.",
            topics: ["zypper patch", "patch categories", "repository priorities"],
            practice: "Inspect a patch and identify its affected installed packages."
          }
        ],
        checkpoint: "Inspect a patch and identify its affected installed packages."
      },
      {
        level: "advanced",
        title: "Repository discipline",
        goal: "Audit a VM's sources and justify each enabled software vendor.",
        lessons: [
          {
            id: "repository-discipline",
            title: "Repository discipline",
            summary: "Mixing repositories for different releases can change the solver's choices. Review enabled aliases and their URLs before an upgrade.",
            topics: ["release repositories", "package vendors", "dependency solver"],
            practice: "Audit a VM's sources and justify each enabled software vendor."
          }
        ],
        checkpoint: "Audit a VM's sources and justify each enabled software vendor."
      },
      {
        level: "expert",
        title: "Release migration",
        goal: "Record service behavior before migration and compare it after restoring an application backup.",
        lessons: [
          {
            id: "release-migration",
            title: "Release migration",
            summary: "A Leap release migration changes the supported package baseline. Check version-specific prerequisites and rehearse the move on a copy.",
            topics: ["release notes", "backup verification", "service checks"],
            practice: "Record service behavior before migration and compare it after restoring an application backup."
          }
        ],
        checkpoint: "Record service behavior before migration and compare it after restoring an application backup."
      }
    ],
    cheatsheet: [
      {
        task: "Repository URLs",
        command: "zypper lr -u"
      },
      {
        task: "Needed patches",
        command: "zypper lp"
      },
      {
        task: "Patch metadata",
        command: "zypper patches"
      },
      {
        task: "Installed packages",
        command: "zypper se -i"
      },
      {
        task: "Release package",
        command: "rpm -q openSUSE-release"
      },
      {
        task: "Snapshots",
        command: "snapper list"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "opensuse-leap-patch-register",
        title: "Patch register",
        level: "core",
        pitch: "Inspect a patch and identify its affected installed packages.",
        skills: ["zypper patch", "patch categories", "repository priorities"]
      },
      {
        id: "opensuse-leap-source-audit",
        title: "Source audit",
        level: "advanced",
        pitch: "Audit a VM's sources and justify each enabled software vendor.",
        skills: ["release repositories", "package vendors", "dependency solver"]
      },
      {
        id: "opensuse-leap-migration-acceptance-test",
        title: "Migration acceptance test",
        level: "expert",
        pitch: "Record service behavior before migration and compare it after restoring an application backup.",
        skills: ["release notes", "backup verification", "service checks"]
      }
    ]
  },
  {
    id: "gentoo",
    name: "Gentoo",
    family: "independent",
    packageManager: "Portage",
    initSystem: "OpenRC or systemd",
    releaseModel: "rolling",
    difficulty: "expert",
    bestFor: ["Source-based systems", "Build customization"],
    summary: "Profiles supply default build choices while package-specific USE settings refine features. Preview the dependency graph before committing to a rebuild.",
    install: {
      level: "foundation",
      title: "Install Gentoo",
      goal: "Boot a persistent Gentoo guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Gentoo installation ISO and follow the Handbook for the selected init profile. Partition a blank UEFI disk, mount root and ESP, unpack a matching stage3 and configure kernel, fstab and bootloader.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "emerge --info"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Build policy",
        goal: "Predict the dependency difference from enabling a feature on one package.",
        lessons: [
          {
            id: "build-policy",
            title: "Build policy",
            summary: "Profiles supply default build choices while package-specific USE settings refine features. Preview the dependency graph before committing to a rebuild.",
            topics: ["USE flags", "profiles", "make.conf"],
            practice: "Predict the dependency difference from enabling a feature on one package."
          }
        ],
        checkpoint: "Predict the dependency difference from enabling a feature on one package."
      },
      {
        level: "advanced",
        title: "Kernel configuration",
        goal: "Boot a custom kernel alongside a known-good distribution kernel.",
        lessons: [
          {
            id: "kernel-configuration",
            title: "Kernel configuration",
            summary: "The kernel needs drivers for the storage and filesystem holding root. Built-in and modular choices affect early boot.",
            topics: ["distribution kernel", "custom kernel", "initramfs"],
            practice: "Boot a custom kernel alongside a known-good distribution kernel."
          }
        ],
        checkpoint: "Boot a custom kernel alongside a known-good distribution kernel."
      },
      {
        level: "expert",
        title: "Portage packaging",
        goal: "Package a small local program and record its declared build and runtime dependencies.",
        lessons: [
          {
            id: "portage-packaging",
            title: "Portage packaging",
            summary: "An ebuild describes sources, dependencies and installation phases. A local repository separates a private package from the distribution tree.",
            topics: ["ebuild phases", "SLOT", "local repository"],
            practice: "Package a small local program and record its declared build and runtime dependencies."
          }
        ],
        checkpoint: "Package a small local program and record its declared build and runtime dependencies."
      }
    ],
    cheatsheet: [
      {
        task: "Portage configuration",
        command: "emerge --info"
      },
      {
        task: "Active profile",
        command: "eselect profile show"
      },
      {
        task: "Bash build preview",
        command: "emerge --pretend --verbose bash"
      },
      {
        task: "USE flags",
        command: "portageq envvar USE"
      },
      {
        task: "Distribution news",
        command: "eselect news list"
      },
      {
        task: "Package sets",
        command: "emerge --list-sets"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "gentoo-use-decision-record",
        title: "USE decision record",
        level: "core",
        pitch: "Predict the dependency difference from enabling a feature on one package.",
        skills: ["USE flags", "profiles", "make.conf"]
      },
      {
        id: "gentoo-kernel-configuration-notebook",
        title: "Kernel configuration notebook",
        level: "advanced",
        pitch: "Boot a custom kernel alongside a known-good distribution kernel.",
        skills: ["distribution kernel", "custom kernel", "initramfs"]
      },
      {
        id: "gentoo-local-ebuild",
        title: "Local ebuild",
        level: "expert",
        pitch: "Package a small local program and record its declared build and runtime dependencies.",
        skills: ["ebuild phases", "SLOT", "local repository"]
      }
    ]
  },
  {
    id: "nixos",
    name: "NixOS",
    family: "independent",
    packageManager: "Nix",
    initSystem: "systemd",
    releaseModel: "fixed",
    difficulty: "advanced",
    bestFor: ["Reproducible hosts", "Declarative configuration"],
    summary: "A system configuration evaluates to a versioned system closure. Previous generations allow a different configuration to boot.",
    install: {
      level: "foundation",
      title: "Install NixOS",
      goal: "Boot a persistent NixOS guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Start the NixOS installer ISO on an empty UEFI guest. Mount the root filesystem and ESP before generating hardware configuration, select the bootloader in configuration.nix and verify the first generation after reboot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "nixos-version"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "System generations",
        goal: "Add a declarative package, switch generations and verify its availability in each.",
        lessons: [
          {
            id: "system-generations",
            title: "System generations",
            summary: "A system configuration evaluates to a versioned system closure. Previous generations allow a different configuration to boot.",
            topics: ["NixOS modules", "nixos-rebuild", "boot generations"],
            practice: "Add a declarative package, switch generations and verify its availability in each."
          }
        ],
        checkpoint: "Add a declarative package, switch generations and verify its availability in each."
      },
      {
        level: "advanced",
        title: "Pinned environments",
        goal: "Build a pinned development shell and reproduce its tool versions in a second guest.",
        lessons: [
          {
            id: "pinned-environments",
            title: "Pinned environments",
            summary: "Flakes can pin inputs while Home Manager declares user-level settings. Enable the required Nix features and distinguish system configuration from user state.",
            topics: ["flakes", "flake.lock", "Home Manager"],
            practice: "Build a pinned development shell and reproduce its tool versions in a second guest."
          }
        ],
        checkpoint: "Build a pinned development shell and reproduce its tool versions in a second guest."
      },
      {
        level: "expert",
        title: "Derivations",
        goal: "Package your own small tool and inspect its runtime references in the store.",
        lessons: [
          {
            id: "derivations",
            title: "Derivations",
            summary: "A derivation records build inputs and instructions. Its runtime closure may contain a different set of dependencies than the build environment.",
            topics: ["store paths", "build inputs", "closures"],
            practice: "Package your own small tool and inspect its runtime references in the store."
          }
        ],
        checkpoint: "Package your own small tool and inspect its runtime references in the store."
      }
    ],
    cheatsheet: [
      {
        task: "System version",
        command: "nixos-version"
      },
      {
        task: "User channels",
        command: "nix-channel --list"
      },
      {
        task: "User profile generations",
        command: "nix-env --list-generations"
      },
      {
        task: "System closure",
        command: "nix-store --query --requisites /run/current-system"
      },
      {
        task: "Running system path",
        command: "readlink -f /run/current-system"
      },
      {
        task: "Nix version",
        command: "nix --version"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "nixos-generation-journal",
        title: "Generation journal",
        level: "core",
        pitch: "Add a declarative package, switch generations and verify its availability in each.",
        skills: ["NixOS modules", "nixos-rebuild", "boot generations"]
      },
      {
        id: "nixos-portable-workstation-shell",
        title: "Portable workstation shell",
        level: "advanced",
        pitch: "Build a pinned development shell and reproduce its tool versions in a second guest.",
        skills: ["flakes", "flake.lock", "Home Manager"]
      },
      {
        id: "nixos-reproducible-package",
        title: "Reproducible package",
        level: "expert",
        pitch: "Package your own small tool and inspect its runtime references in the store.",
        skills: ["store paths", "build inputs", "closures"]
      }
    ]
  },
  {
    id: "void",
    name: "Void Linux",
    family: "independent",
    packageManager: "XBPS",
    initSystem: "runit",
    releaseModel: "rolling",
    difficulty: "advanced",
    bestFor: ["Minimal services", "libc comparison"],
    summary: "XBPS records installed packages and repository metadata independently. A repository query can report packages absent from the guest.",
    install: {
      level: "foundation",
      title: "Install Void Linux",
      goal: "Boot a persistent Void Linux guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Select a Void ISO matching the desired libc and architecture. Use void-installer on a blank disk, review EFI mount and GRUB destination and verify network configuration after boot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "xbps-query -l"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Package queries",
        goal: "Compare installed and available metadata for one package.",
        lessons: [
          {
            id: "package-queries",
            title: "Package queries",
            summary: "XBPS records installed packages and repository metadata independently. A repository query can report packages absent from the guest.",
            topics: ["XBPS repositories", "manual packages", "hold state"],
            practice: "Compare installed and available metadata for one package."
          }
        ],
        checkpoint: "Compare installed and available metadata for one package."
      },
      {
        level: "advanced",
        title: "Service supervision",
        goal: "Create a supervised local timestamp logger and observe its restart behavior.",
        lessons: [
          {
            id: "service-supervision",
            title: "Service supervision",
            summary: "Enabling a service links its definition into an active runsvdir. The supervisor observes process state independently of startup ordering.",
            topics: ["runit", "service directories", "supervise"],
            practice: "Create a supervised local timestamp logger and observe its restart behavior."
          }
        ],
        checkpoint: "Create a supervised local timestamp logger and observe its restart behavior."
      },
      {
        level: "expert",
        title: "Template builds",
        goal: "Build a small template for your own utility and document its libc assumptions.",
        lessons: [
          {
            id: "template-builds",
            title: "Template builds",
            summary: "Void packages are built from templates in void-packages. A libc choice can affect source portability and binary compatibility.",
            topics: ["xbps-src", "build templates", "glibc and musl"],
            practice: "Build a small template for your own utility and document its libc assumptions."
          }
        ],
        checkpoint: "Build a small template for your own utility and document its libc assumptions."
      }
    ],
    cheatsheet: [
      {
        task: "Installed packages",
        command: "xbps-query -l"
      },
      {
        task: "Manual packages",
        command: "xbps-query -m"
      },
      {
        task: "Repositories",
        command: "xbps-query -L"
      },
      {
        task: "Available bash packages",
        command: "xbps-query -Rs bash"
      },
      {
        task: "Supervised services",
        command: "sv status /var/service/*"
      },
      {
        task: "Service definitions",
        command: "ls /etc/sv"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "void-package-survey",
        title: "Package survey",
        level: "core",
        pitch: "Compare installed and available metadata for one package.",
        skills: ["XBPS repositories", "manual packages", "hold state"]
      },
      {
        id: "void-supervised-logger",
        title: "Supervised logger",
        level: "advanced",
        pitch: "Create a supervised local timestamp logger and observe its restart behavior.",
        skills: ["runit", "service directories", "supervise"]
      },
      {
        id: "void-portable-xbps-package",
        title: "Portable XBPS package",
        level: "expert",
        pitch: "Build a small template for your own utility and document its libc assumptions.",
        skills: ["xbps-src", "build templates", "glibc and musl"]
      }
    ]
  },
  {
    id: "alpine",
    name: "Alpine Linux",
    family: "independent",
    packageManager: "apk",
    initSystem: "OpenRC",
    releaseModel: "fixed",
    difficulty: "core",
    bestFor: ["Small images", "Appliance systems"],
    summary: "The world file lists explicitly requested packages or constraints. The solver adds dependencies from the selected Alpine branch.",
    install: {
      level: "foundation",
      title: "Install Alpine Linux",
      goal: "Boot a persistent Alpine Linux guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Alpine standard ISO and use setup-alpine on a blank VM disk. Choose sys mode for a persistent root, review firmware-specific bootloader setup and verify that changes survive reboot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apk info"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "World constraints",
        goal: "Trace one installed dependency to an entry in world.",
        lessons: [
          {
            id: "world-constraints",
            title: "World constraints",
            summary: "The world file lists explicitly requested packages or constraints. The solver adds dependencies from the selected Alpine branch.",
            topics: ["apk", "world file", "repository branches"],
            practice: "Trace one installed dependency to an entry in world."
          }
        ],
        checkpoint: "Trace one installed dependency to an entry in world."
      },
      {
        level: "advanced",
        title: "OpenRC runlevels",
        goal: "Verify a local service starts at boot and document its dependencies.",
        lessons: [
          {
            id: "openrc-runlevels",
            title: "OpenRC runlevels",
            summary: "OpenRC tracks which services belong to each runlevel. Enabled and currently running are distinct properties.",
            topics: ["rc-service", "rc-update", "service dependencies"],
            practice: "Verify a local service starts at boot and document its dependencies."
          }
        ],
        checkpoint: "Verify a local service starts at boot and document its dependencies."
      },
      {
        level: "expert",
        title: "Small image builds",
        goal: "Build an image for a tiny static page server and list its runtime dependencies.",
        lessons: [
          {
            id: "small-image-builds",
            title: "Small image builds",
            summary: "Alpine uses musl and BusyBox, so assumptions about glibc or GNU utilities may fail. A build stage can keep compilers out of the deployed image.",
            topics: ["musl", "BusyBox", "multi-stage builds"],
            practice: "Build an image for a tiny static page server and list its runtime dependencies."
          }
        ],
        checkpoint: "Build an image for a tiny static page server and list its runtime dependencies."
      }
    ],
    cheatsheet: [
      {
        task: "Installed packages",
        command: "apk info"
      },
      {
        task: "BusyBox candidates",
        command: "apk policy busybox"
      },
      {
        task: "BusyBox dependencies",
        command: "apk info -R busybox"
      },
      {
        task: "Explicit constraints",
        command: "cat /etc/apk/world"
      },
      {
        task: "Service state",
        command: "rc-status"
      },
      {
        task: "Runlevel assignments",
        command: "rc-update show"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "alpine-appliance-manifest",
        title: "Appliance manifest",
        level: "core",
        pitch: "Trace one installed dependency to an entry in world.",
        skills: ["apk", "world file", "repository branches"]
      },
      {
        id: "alpine-boot-service-map",
        title: "Boot service map",
        level: "advanced",
        pitch: "Verify a local service starts at boot and document its dependencies.",
        skills: ["rc-service", "rc-update", "service dependencies"]
      },
      {
        id: "alpine-minimal-service-image",
        title: "Minimal service image",
        level: "expert",
        pitch: "Build an image for a tiny static page server and list its runtime dependencies.",
        skills: ["musl", "BusyBox", "multi-stage builds"]
      }
    ]
  },
  {
    id: "slackware",
    name: "Slackware",
    family: "independent",
    packageManager: "pkgtools and slackpkg",
    initSystem: "SysVinit with BSD-style rc scripts",
    releaseModel: "fixed",
    difficulty: "advanced",
    bestFor: ["Manual administration", "Traditional Unix tooling"],
    summary: "Slackware records installed package contents and uses an explicitly selected mirror for slackpkg. Dependencies often require deliberate attention.",
    install: {
      level: "foundation",
      title: "Install Slackware",
      goal: "Boot a persistent Slackware guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Slackware installation ISO, partition a blank disk and choose package sets in setup. Configure the bootloader appropriate to the release and firmware and verify its kernel entry.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "ls /etc/rc.d"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Package records",
        goal: "Identify the package record for a utility and select a mirror matching the release.",
        lessons: [
          {
            id: "package-records",
            title: "Package records",
            summary: "Slackware records installed package contents and uses an explicitly selected mirror for slackpkg. Dependencies often require deliberate attention.",
            topics: ["pkgtools", "package series", "slackpkg mirrors"],
            practice: "Identify the package record for a utility and select a mirror matching the release."
          }
        ],
        checkpoint: "Identify the package record for a utility and select a mirror matching the release."
      },
      {
        level: "advanced",
        title: "Startup scripts",
        goal: "Diagram the startup path of a selected service and verify its state after reboot.",
        lessons: [
          {
            id: "startup-scripts",
            title: "Startup scripts",
            summary: "Startup proceeds through shell scripts whose execution and configuration are visible in rc.d. Trace a daemon from system startup to its service script.",
            topics: ["rc.S", "rc.M", "rc.d permissions"],
            practice: "Diagram the startup path of a selected service and verify its state after reboot."
          }
        ],
        checkpoint: "Diagram the startup path of a selected service and verify its state after reboot."
      },
      {
        level: "expert",
        title: "SlackBuilds",
        goal: "Package a local utility and inspect its file list before installation.",
        lessons: [
          {
            id: "slackbuilds",
            title: "SlackBuilds",
            summary: "A SlackBuild turns source into a package with a staged directory layout. Review the recipe and its documented dependencies before building.",
            topics: ["build scripts", "source checksums", "staged package trees"],
            practice: "Package a local utility and inspect its file list before installation."
          }
        ],
        checkpoint: "Package a local utility and inspect its file list before installation."
      }
    ],
    cheatsheet: [
      {
        task: "Startup scripts",
        command: "ls /etc/rc.d"
      },
      {
        task: "Release version",
        command: "cat /etc/slackware-version"
      },
      {
        task: "Installed package records",
        command: "ls /var/log/packages"
      },
      {
        task: "Slackpkg configuration",
        command: "ls /etc/slackpkg"
      },
      {
        task: "Package scripts",
        command: "ls /var/log/scripts"
      },
      {
        task: "Init runlevels",
        command: "cat /etc/inittab"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "slackware-package-ledger",
        title: "Package ledger",
        level: "core",
        pitch: "Identify the package record for a utility and select a mirror matching the release.",
        skills: ["pkgtools", "package series", "slackpkg mirrors"]
      },
      {
        id: "slackware-boot-script-atlas",
        title: "Boot script atlas",
        level: "advanced",
        pitch: "Diagram the startup path of a selected service and verify its state after reboot.",
        skills: ["rc.S", "rc.M", "rc.d permissions"]
      },
      {
        id: "slackware-local-slackbuild",
        title: "Local SlackBuild",
        level: "expert",
        pitch: "Package a local utility and inspect its file list before installation.",
        skills: ["build scripts", "source checksums", "staged package trees"]
      }
    ]
  },
  {
    id: "kali",
    name: "Kali Linux",
    family: "security",
    packageManager: "APT and dpkg",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "advanced",
    bestFor: ["Forensic workstations", "Security education"],
    summary: "Kali uses metapackages to describe collections of tools. Review their dependencies to keep a forensic workstation focused.",
    install: {
      level: "foundation",
      title: "Install Kali Linux",
      goal: "Boot a persistent Kali Linux guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Choose Kali's installer ISO for a persistent VM. Apply guided partitioning to a blank disk, check the GRUB destination and take a first-boot snapshot after reviewing package sources.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Curated packages",
        goal: "Compare the dependencies of two metapackages and justify a minimal selection.",
        lessons: [
          {
            id: "curated-packages",
            title: "Curated packages",
            summary: "Kali uses metapackages to describe collections of tools. Review their dependencies to keep a forensic workstation focused.",
            topics: ["metapackages", "kali-rolling", "package origins"],
            practice: "Compare the dependencies of two metapackages and justify a minimal selection."
          }
        ],
        checkpoint: "Compare the dependencies of two metapackages and justify a minimal selection."
      },
      {
        level: "advanced",
        title: "Evidence handling",
        goal: "Compare the digest of a fixture before and after inspecting a copy.",
        lessons: [
          {
            id: "evidence-handling",
            title: "Evidence handling",
            summary: "An evidence workflow records the original digest before examining a working copy. Use a synthetic text archive with known contents.",
            topics: ["read-only media", "hashes", "case notes"],
            practice: "Compare the digest of a fixture before and after inspecting a copy."
          }
        ],
        checkpoint: "Compare the digest of a fixture before and after inspecting a copy."
      },
      {
        level: "expert",
        title: "Reproducible images",
        goal: "Design a small offline evidence-review image and verify its installed manifest in a VM.",
        lessons: [
          {
            id: "reproducible-images",
            title: "Reproducible images",
            summary: "A curated live image records package choices and configuration in its build recipe. Record the inputs so another analyst can review the environment.",
            topics: ["live-build", "package lists", "release metadata"],
            practice: "Design a small offline evidence-review image and verify its installed manifest in a VM."
          }
        ],
        checkpoint: "Design a small offline evidence-review image and verify its installed manifest in a VM."
      }
    ],
    cheatsheet: [
      {
        task: "Package origins",
        command: "apt-cache policy"
      },
      {
        task: "Core metapackage dependencies",
        command: "apt-cache depends kali-linux-core"
      },
      {
        task: "Explicit selections",
        command: "apt-mark showmanual"
      },
      {
        task: "Package consistency",
        command: "dpkg --audit"
      },
      {
        task: "Hashing utility version",
        command: "sha256sum --version"
      },
      {
        task: "Mount options",
        command: "findmnt -o TARGET,OPTIONS"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "kali-forensic-workstation-manifest",
        title: "Forensic workstation manifest",
        level: "core",
        pitch: "Compare the dependencies of two metapackages and justify a minimal selection.",
        skills: ["metapackages", "kali-rolling", "package origins"]
      },
      {
        id: "kali-evidence-receipt",
        title: "Evidence receipt",
        level: "advanced",
        pitch: "Compare the digest of a fixture before and after inspecting a copy.",
        skills: ["read-only media", "hashes", "case notes"]
      },
      {
        id: "kali-review-image",
        title: "Review image",
        level: "expert",
        pitch: "Design a small offline evidence-review image and verify its installed manifest in a VM.",
        skills: ["live-build", "package lists", "release metadata"]
      }
    ]
  },
  {
    id: "parrot",
    name: "Parrot OS",
    family: "security",
    packageManager: "APT and dpkg",
    initSystem: "systemd",
    releaseModel: "rolling",
    difficulty: "core",
    bestFor: ["Privacy-aware desktops", "Forensic analysis"],
    summary: "The editions package different default workflows. Compare the installed package set with the tools needed for a specific analysis task.",
    install: {
      level: "foundation",
      title: "Install Parrot OS",
      goal: "Boot a persistent Parrot OS guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Choose a Parrot Home or Security edition ISO for the intended workload. Review the guided partitions and EFI loader on an empty virtual disk and record the installed edition and repository suite.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "apt-cache policy"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Edition selection",
        goal: "Document the smallest package set needed for offline log review.",
        lessons: [
          {
            id: "edition-selection",
            title: "Edition selection",
            summary: "The editions package different default workflows. Compare the installed package set with the tools needed for a specific analysis task.",
            topics: ["Home edition", "Security edition", "metapackages"],
            practice: "Document the smallest package set needed for offline log review."
          }
        ],
        checkpoint: "Document the smallest package set needed for offline log review."
      },
      {
        level: "advanced",
        title: "Workspace isolation",
        goal: "Create an offline case directory and verify its fixture hashes after review.",
        lessons: [
          {
            id: "workspace-isolation",
            title: "Workspace isolation",
            summary: "An analysis workspace benefits from controlled inputs and a restorable base. Keep original case fixtures separate from derived outputs.",
            topics: ["separate user accounts", "VM snapshots", "offline fixtures"],
            practice: "Create an offline case directory and verify its fixture hashes after review."
          }
        ],
        checkpoint: "Create an offline case directory and verify its fixture hashes after review."
      },
      {
        level: "expert",
        title: "Update validation",
        goal: "Compare normalized output from an offline fixture before and after a staged upgrade.",
        lessons: [
          {
            id: "update-validation",
            title: "Update validation",
            summary: "Parrot's upgrade tooling manages distribution package transitions. Validate the forensic workflow against a known fixture after an update.",
            topics: ["Parrot repositories", "parrot-upgrade", "tool versions"],
            practice: "Compare normalized output from an offline fixture before and after a staged upgrade."
          }
        ],
        checkpoint: "Compare normalized output from an offline fixture before and after a staged upgrade."
      }
    ],
    cheatsheet: [
      {
        task: "Package candidates",
        command: "apt-cache policy"
      },
      {
        task: "Manual selections",
        command: "apt-mark showmanual"
      },
      {
        task: "Package consistency",
        command: "dpkg --audit"
      },
      {
        task: "Package versions",
        command: "dpkg-query -W"
      },
      {
        task: "Installed release",
        command: "cat /etc/os-release"
      },
      {
        task: "Repository definitions",
        command: "ls /etc/apt/sources.list.d"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "parrot-edition-comparison",
        title: "Edition comparison",
        level: "core",
        pitch: "Document the smallest package set needed for offline log review.",
        skills: ["Home edition", "Security edition", "metapackages"]
      },
      {
        id: "parrot-case-workspace",
        title: "Case workspace",
        level: "advanced",
        pitch: "Create an offline case directory and verify its fixture hashes after review.",
        skills: ["separate user accounts", "VM snapshots", "offline fixtures"]
      },
      {
        id: "parrot-analysis-regression-pack",
        title: "Analysis regression pack",
        level: "expert",
        pitch: "Compare normalized output from an offline fixture before and after a staged upgrade.",
        skills: ["Parrot repositories", "parrot-upgrade", "tool versions"]
      }
    ]
  },
  {
    id: "fedora-silverblue",
    name: "Fedora Silverblue",
    family: "immutable",
    packageManager: "rpm-ostree and Flatpak",
    initSystem: "systemd",
    releaseModel: "immutable",
    difficulty: "core",
    bestFor: ["Atomic desktops", "Containerized development"],
    summary: "Flatpak apps update independently of the booted operating system deployment. Inspect permissions when deciding how a desktop app can access data.",
    install: {
      level: "foundation",
      title: "Install Fedora Silverblue",
      goal: "Boot a persistent Fedora Silverblue guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the Silverblue ISO and let Anaconda propose a supported storage layout on an empty VM disk. Review the EFI and boot partitions and identify the active deployment after first boot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "rpm-ostree status"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Desktop application layers",
        goal: "Compare the origin and permissions of two installed applications.",
        lessons: [
          {
            id: "desktop-application-layers",
            title: "Desktop application layers",
            summary: "Flatpak apps update independently of the booted operating system deployment. Inspect permissions when deciding how a desktop app can access data.",
            topics: ["Flatpak", "remotes", "permissions"],
            practice: "Compare the origin and permissions of two installed applications."
          }
        ],
        checkpoint: "Compare the origin and permissions of two installed applications."
      },
      {
        level: "advanced",
        title: "Development containers",
        goal: "Compile a sample inside a toolbox and locate the resulting file on the host.",
        lessons: [
          {
            id: "development-containers",
            title: "Development containers",
            summary: "A toolbox provides a mutable development environment while sharing user data with the host. Installing a compiler there leaves the host package deployment intact.",
            topics: ["Toolbx", "Podman", "shared home"],
            practice: "Compile a sample inside a toolbox and locate the resulting file on the host."
          }
        ],
        checkpoint: "Compile a sample inside a toolbox and locate the resulting file on the host."
      },
      {
        level: "expert",
        title: "Atomic deployments",
        goal: "Compare two deployments and verify which configuration returns after rollback on a guest.",
        lessons: [
          {
            id: "atomic-deployments",
            title: "Atomic deployments",
            summary: "A host package change normally prepares a deployment for the next boot. The previous deployment can remain available for rollback.",
            topics: ["rpm-ostree", "layered packages", "rollback"],
            practice: "Compare two deployments and verify which configuration returns after rollback on a guest."
          }
        ],
        checkpoint: "Compare two deployments and verify which configuration returns after rollback on a guest."
      }
    ],
    cheatsheet: [
      {
        task: "Booted deployment",
        command: "rpm-ostree status"
      },
      {
        task: "Deployment roots",
        command: "ostree admin status"
      },
      {
        task: "Flatpak apps",
        command: "flatpak list"
      },
      {
        task: "Remotes",
        command: "flatpak remotes"
      },
      {
        task: "Development toolboxes",
        command: "toolbox list"
      },
      {
        task: "Container images",
        command: "podman images"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "fedora-silverblue-desktop-app-manifest",
        title: "Desktop app manifest",
        level: "core",
        pitch: "Compare the origin and permissions of two installed applications.",
        skills: ["Flatpak", "remotes", "permissions"]
      },
      {
        id: "fedora-silverblue-disposable-build-room",
        title: "Disposable build room",
        level: "advanced",
        pitch: "Compile a sample inside a toolbox and locate the resulting file on the host.",
        skills: ["Toolbx", "Podman", "shared home"]
      },
      {
        id: "fedora-silverblue-deployment-rehearsal",
        title: "Deployment rehearsal",
        level: "expert",
        pitch: "Compare two deployments and verify which configuration returns after rollback on a guest.",
        skills: ["rpm-ostree", "layered packages", "rollback"]
      }
    ]
  },
  {
    id: "freebsd",
    name: "FreeBSD",
    family: "bsd",
    packageManager: "pkg and the Ports Collection",
    initSystem: "BSD rc",
    releaseModel: "fixed",
    difficulty: "advanced",
    bestFor: ["Unix systems", "ZFS and jails"],
    summary: "The operating system base and third-party software have distinct administration paths. Packages and ports provide binary and source routes for applications.",
    install: {
      level: "foundation",
      title: "Install FreeBSD",
      goal: "Boot a persistent FreeBSD guest from its own disk.",
      lessons: [
        {
          id: "install-media",
          title: "Install from verified media",
          summary: "Boot the FreeBSD installer ISO and select UFS or guided ZFS on a blank virtual disk. In UEFI mode inspect the ESP and loader setup, then verify network, user and boot environment after reboot.",
          topics: ["ISO checksum", "Partition layout", "Bootloader destination"],
          practice: "Verify the ISO against the publisher’s checksum and record the proposed partitions before accepting them."
        },
        {
          id: "first-boot",
          title: "Inspect the first boot",
          summary: "Detach the ISO and start the installed guest. Sign in as the intended user, verify the clock and network, then inspect the package source and root mount.",
          topics: ["User account", "Network and time", "Package sources"],
          snippet: {
            lang: "bash",
            code: "freebsd-version"
          },
          practice: "Record the installed release and a successful second boot with installation media detached."
        }
      ],
      checkpoint: "From a cold boot, identify the installed root, boot mechanism and package source without the ISO attached."
    },
    mastery: [
      {
        level: "core",
        title: "Base and packages",
        goal: "Identify the origin of a base utility and a third-party executable.",
        lessons: [
          {
            id: "base-and-packages",
            title: "Base and packages",
            summary: "The operating system base and third-party software have distinct administration paths. Packages and ports provide binary and source routes for applications.",
            topics: ["FreeBSD base", "pkg repositories", "Ports Collection"],
            practice: "Identify the origin of a base utility and a third-party executable."
          }
        ],
        checkpoint: "Identify the origin of a base utility and a third-party executable."
      },
      {
        level: "advanced",
        title: "Startup and isolation",
        goal: "Start a simple service in a jail and inspect its identity from the host.",
        lessons: [
          {
            id: "startup-and-isolation",
            title: "Startup and isolation",
            summary: "Services read persistent settings from rc.conf. A jail gets a distinct userspace view while sharing the host kernel.",
            topics: ["rc.conf", "sysrc", "jails"],
            practice: "Start a simple service in a jail and inspect its identity from the host."
          }
        ],
        checkpoint: "Start a simple service in a jail and inspect its identity from the host."
      },
      {
        level: "expert",
        title: "ZFS boot environments",
        goal: "Create a boot environment on a ZFS guest and verify which dataset changes survive switching back.",
        lessons: [
          {
            id: "zfs-boot-environments",
            title: "ZFS boot environments",
            summary: "A ZFS-root installation can retain multiple boot environments. Application datasets may have lifetimes independent of the boot environment.",
            topics: ["bectl", "datasets", "snapshots"],
            practice: "Create a boot environment on a ZFS guest and verify which dataset changes survive switching back."
          }
        ],
        checkpoint: "Create a boot environment on a ZFS guest and verify which dataset changes survive switching back."
      }
    ],
    cheatsheet: [
      {
        task: "System version",
        command: "freebsd-version"
      },
      {
        task: "Third-party packages",
        command: "pkg info"
      },
      {
        task: "Package repository configuration",
        command: "pkg -vv"
      },
      {
        task: "Enabled services",
        command: "service -e"
      },
      {
        task: "RC settings",
        command: "sysrc -a"
      },
      {
        task: "ZFS boot environments",
        command: "bectl list"
      },
      {
        task: "Show current identity",
        command: "id"
      },
      {
        task: "Check filesystem capacity",
        command: "df -h"
      },
      {
        task: "Read the kernel name and version",
        command: "uname -sr"
      },
      {
        task: "List active mounts",
        command: "mount"
      },
      {
        task: "Locate the shell binary",
        command: "command -v sh"
      },
      {
        task: "Show recent kernel messages",
        command: "dmesg | tail"
      }
    ],
    projects: [
      {
        id: "freebsd-base-system-inventory",
        title: "Base system inventory",
        level: "core",
        pitch: "Identify the origin of a base utility and a third-party executable.",
        skills: ["FreeBSD base", "pkg repositories", "Ports Collection"]
      },
      {
        id: "freebsd-jailed-status-page",
        title: "Jailed status page",
        level: "advanced",
        pitch: "Start a simple service in a jail and inspect its identity from the host.",
        skills: ["rc.conf", "sysrc", "jails"]
      },
      {
        id: "freebsd-boot-environment-drill",
        title: "Boot environment drill",
        level: "expert",
        pitch: "Create a boot environment on a ZFS guest and verify which dataset changes survive switching back.",
        skills: ["bectl", "datasets", "snapshots"]
      }
    ]
  }
]

