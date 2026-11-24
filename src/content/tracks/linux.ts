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
      checkpoint: "Summarize file sizes in a scratch directory and check the report against a manual count that includes a filename containing spaces.",
      lessons: [
        {
          id: "command-lookup",
          title: "Find the program behind a command",
          summary: "The shell reads your command line and decides whether a name denotes a builtin or an executable found on PATH. Changing directories is a builtin because the shell must update its own working directory. Two users can resolve the same name to different programs.",
          topics: ["Bash type", "PATH order", "builtins", "man sections"],
          practice: "Compare type -a for cd, printf and ls. Explain which printf your shell selected and locate the manual for the external one.",
          snippet: { lang: "bash", code: "type -a cd printf ls\nprintf '%s\\n' \"$PATH\"" }
        },
        {
          id: "links-and-inodes",
          title: "Follow a name to its inode",
          summary: "A directory maps names to inodes within a filesystem. A hard link adds another name for the same inode, while a symbolic link stores a path to resolve later. Renaming the original leaves the hard link usable but can leave the symbolic link dangling.",
          topics: ["directory entries", "inode numbers", "link counts", "relative symlinks"],
          practice: "In a scratch directory create both kinds of link to a note. Rename the note, predict which names still open, and check with stat."
        },
        {
          id: "select-records",
          title: "Select and count records",
          summary: "A line-oriented filter needs a record boundary and a rule for choosing fields. sort puts equal lines next to each other so uniq -c can count each group. Running uniq on an unordered stream counts runs, which can quietly split one category into several totals.",
          topics: ["cut fields", "sort collation", "uniq -c", "line delimiters"],
          practice: "Build a three-line fixture with a repeated category separated by another. Predict the two count reports before adding sort."
        },
        {
          id: "paths-and-discovery",
          title: "Paths and discovery",
          summary: "The shell resolves a relative path against the current directory. System configuration usually lives under /etc, changing application data under /var and user files under home directories. Use pwd -P after following a link to see which directory the kernel will use for subsequent relative lookups.",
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
          summary: "A pipe connects standard output to another process's standard input. Quoting determines whether the shell splits a filename containing spaces before the program sees it. Redirection happens in the shell before execution, so redirecting output onto an input file can empty that file before the reader starts.",
          topics: ["standard streams", "quoting", "redirection", "exit status"],
          practice: "Count lines in a file whose name contains spaces and redirect only the count.",
          snippet: {
            lang: "bash",
            code: "dir=$(mktemp -d)\nprintf '%s\\n' first second > \"$dir/field notes.txt\"\nwc -l < \"$dir/field notes.txt\"",
            caption: "The shell opens the quoted path. With input arriving on standard input, wc prints the count without a filename."
          }
        },
        {
          id: "permissions-and-identity",
          title: "Permissions and identity",
          summary: "For a directory, execute permission allows traversal while read permission exposes names. Group membership and the parent directories matter when diagnosing an access error. Walk the entire path with namei and check each search bit before changing the mode of the final file.",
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
          summary: "A process has a parent, an execution state and open file descriptors. SIGTERM requests orderly shutdown and a program may handle it to release resources. The parent collects the exit status with wait. A zombie has already exited and persists until its parent collects that status.",
          topics: ["PID", "PPID", "SIGTERM", "wait"],
          practice: "Start a sleep process from your shell, terminate that child and inspect its exit status.",
          snippet: {
            lang: "bash",
            code: "sleep 60 &\nchild=$!\nkill -TERM \"$child\"\nstatus=0\nwait \"$child\" || status=$?\nprintf 'Child status: %s\\n' \"$status\""
          }
        },
        {
          id: "descriptors",
          title: "Inspect a process's open streams",
          summary: "A file descriptor is a process-local number for an open resource. A child inherits descriptors across fork and can keep them across exec. Inspecting the links in procfs explains why a background job still writes to the terminal after its prompt has returned.",
          topics: ["procfs fd links", "stdin", "stdout", "descriptor inheritance"],
          practice: "Start sleep with its output redirected to a scratch log. Inspect its fd directory and identify the descriptor pointing at the log.",
          snippet: { lang: "bash", code: "ls -l /proc/$$/fd" }
        },
        {
          id: "package-ownership",
          title: "Trace a service binary to its package",
          summary: "Package databases record the paths supplied by installed packages. On a Debian guest, dpkg-query can identify which package owns an executable and list the other files it installed. A locally built executable can sit earlier on PATH and shadow the packaged copy.",
          topics: ["dpkg-query -S", "dpkg-query -L", "package versions", "PATH precedence"],
          practice: "Identify the package that shipped /usr/bin/env and record its installed version and the path to its packaged documentation.",
          snippet: { lang: "bash", code: "dpkg-query -S /usr/bin/env\ndpkg-query -W coreutils" }
        },
        {
          id: "systemd-units",
          title: "Systemd units",
          summary: "A unit declares how a service starts and what it needs. Ordering and requirement dependencies express different relationships. After= orders units already in the transaction. Wants= pulls another unit in. Diagnose a startup race by checking both edges and the point at which the producer declares readiness.",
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
          summary: "The journal indexes events by boot, unit and process. On systems with another logger, locate that service's configured log destination instead. Restrict the query to the boot containing the failure and read earlier messages from that unit before blaming the final restart-limit event.",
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
          summary: "A script must specify its inputs and report failure through its exit status. Cron and systemd timers supply different environments from an interactive terminal. Use explicit paths and log failures to standard error. Check the service result separately from the timer status because a successful timer activation can launch a failing job.",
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
          summary: "An interface needs an address and an applicable route before a packet can leave. Listening sockets identify which local addresses actually accept connections. Compare an IP-literal request with a hostname request so a resolver error can be distinguished from a listener bound only to loopback.",
          topics: ["ip route", "ip address", "ss", "DNS"],
          practice: "Determine whether a local test service listens on loopback or on every interface.",
          snippet: {
            lang: "bash",
            code: "ip -brief address\nip route\nss -lnt"
          }
        },
        {
          id: "resolver-order",
          title: "Ask the resolver an application uses",
          summary: "A program using getaddrinfo follows the system's name-service configuration. The hosts entry in nsswitch.conf can consult local files and resolver services as well as DNS. A successful DNS query alone cannot explain the address that a local application actually selected.",
          topics: ["getaddrinfo", "NSS hosts order", "/etc/hosts", "IPv4 and IPv6 results"],
          practice: "Resolve localhost with getent, inspect the hosts database order and match each returned address to its possible source.",
          snippet: { lang: "bash", code: "getent ahosts localhost\ngrep '^hosts:' /etc/nsswitch.conf" }
        },
        {
          id: "route-selection",
          title: "Predict the outgoing interface",
          summary: "The kernel selects a routing table using policy rules, then looks for the most specific matching route in that table. Looking up a destination also reveals the preferred source address. The default route alone gives an incomplete picture on a host with a VPN.",
          topics: ["prefix length", "policy rules", "source address", "next hop"],
          practice: "Compare route lookups for loopback and a documentation address. Identify the table, interface and source address where available.",
          snippet: { lang: "bash", code: "ip rule show\nip route get 127.0.0.1\nip route get 192.0.2.1" }
        },
        {
          id: "socket-lifecycle",
          title: "Read both ends of a connection",
          summary: "An established TCP connection has a local address and port paired with a peer address and port. One listener can accept many connections distinguished by these pairs. A client usually picks an ephemeral source port, so a rule matching only the server port needs direction.",
          topics: ["TCP four-tuple", "LISTEN", "ESTABLISHED", "ephemeral ports"],
          practice: "While a local client holds a connection open, record both sockets with ss and explain why their address and port columns reverse."
        },
        {
          id: "packet-filtering",
          title: "Packet filtering",
          summary: "An nftables base chain attaches to a hook and chooses a default policy. Rule order and connection state explain why two seemingly similar packets receive different treatment. Read the chain priority and any earlier matching verdict before interpreting a counter. A zero counter can mean the flow took another hook.",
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
          summary: "SSH key authentication identifies a principal while file permissions and mandatory access control constrain its actions. Validate changes from a second session before closing the first. Separate an authentication failure in the server journal from a successful login whose file access was denied by a policy.",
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
      checkpoint: "Recover a changed fixture and verify its hash against the original manifest, then repeat the restore into an empty directory with the source unavailable.",
      lessons: [
        {
          id: "devices-and-mounts",
          title: "Devices and mounts",
          summary: "A block device can hold a partition, filesystem or LVM physical volume. The mount table reveals which filesystem actually serves a path. Mounting another filesystem over a directory hides its existing contents until unmount. Match the mounted source to its UUID when documenting boot configuration.",
          topics: ["lsblk", "UUID", "fstab", "mount namespaces"],
          practice: "Draw the layers underneath the root filesystem on a guest and match the source of the root mount to its filesystem type.",
          snippet: {
            lang: "bash",
            code: "lsblk -f\nfindmnt /"
          }
        },
        {
          id: "space-accounting",
          title: "Reconcile filesystem and directory usage",
          summary: "df asks the filesystem about allocated space, whereas du walks names reachable from a directory. A deleted log still held open by a process consumes blocks without a directory entry. Inode exhaustion can also prevent file creation while free data blocks remain.",
          topics: ["df -i", "allocated blocks", "du -x", "open unlinked files"],
          practice: "Compare inode and block usage on a guest. Hold a scratch file open while unlinking it and identify its procfs descriptor."
        },
        {
          id: "durable-replacement",
          title: "Separate atomic replacement from durability",
          summary: "A rename on one filesystem can switch a directory entry atomically so readers see an old or new complete file. Crash durability requires separate reasoning about flushing the data and the containing directory. A reader holding the old descriptor can continue reading it.",
          topics: ["rename", "same-filesystem boundary", "fsync", "directory persistence"],
          practice: "Keep a descriptor open on a scratch file, replace its path with mv from the same directory, and compare old and newly opened reads."
        },
        {
          id: "archive-metadata",
          title: "Restore more than file bytes",
          summary: "An archive can preserve directory structure, permissions and link relationships as well as payload bytes. A checksum over regular files misses a broken symlink or a lost executable bit. Extract into an empty directory and inspect those properties before declaring recovery complete.",
          topics: ["tar member listing", "symlink targets", "mode bits", "mtime"],
          practice: "Archive a fixture with an executable and a relative link. Compare the extracted modes, link text and contents against the source."
        },
        {
          id: "logical-volumes",
          title: "Logical volumes",
          summary: "LVM pools physical extents into a volume group and maps them into logical volumes. Growing a logical volume and growing the filesystem are distinct operations. Compare free extents in the group with free blocks reported by df inside the mount. Those measurements answer different capacity questions.",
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
          summary: "A snapshot shares extents with its source until changes require new blocks. A snapshot on the same disk shares its failure domain, so restore a separate backup as well. Incremental send requires a suitable common snapshot at both ends. Keep a read-only parent until the receiving side confirms the transfer.",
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
      checkpoint: "Compare two runs with identical inputs and explain one observed limit using a counter delta and a time interval that cover the same workload.",
      lessons: [
        {
          id: "cpu-and-tracing",
          title: "CPU and tracing",
          summary: "Sampling counts events while tracing records selected activity. Match the measurement interval and permissions to the question before interpreting results. A hot function in an on-CPU profile explains where running threads spent cycles. Long elapsed time with little task-clock calls for a look at blocking or scheduler delay.",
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
          summary: "Namespaces change what a process can see, such as its hostname, PID tree or mounts. A process may have one private namespace and still share another. Compare namespace links in procfs by inode. Mount a fresh procfs inside a private mount namespace when inspecting a new PID namespace so its process list matches the child view.",
          topics: ["unshare", "UTS namespace", "PID namespace", "procfs"],
          practice: "On a guest permitting user namespaces, compare a child shell's UTS namespace identifier with its parent's.",
          snippet: {
            lang: "bash",
            code: "readlink /proc/self/ns/uts\nunshare --user --map-root-user --uts readlink /proc/self/ns/uts"
          }
        },
        {
          id: "pressure",
          title: "Measure time lost to resource pressure",
          summary: "Pressure stall information measures time tasks spend stalled on CPU, memory or I/O. The some line counts intervals in which at least one task is stalled. Subtract total counters across a measured interval to see short bursts that a moving average can smooth away.",
          topics: ["proc pressure files", "some stalls", "total microseconds", "moving averages"],
          practice: "On a PSI-enabled guest sample I/O pressure around two copies of a fixture. Compare elapsed time and counter deltas with units.",
          snippet: { lang: "bash", code: "cat /proc/pressure/io" }
        },
        {
          id: "memory-maps",
          title: "Account for shared pages",
          summary: "Resident set size includes resident shared pages in each process that maps them. Proportional set size divides a shared page's contribution among its mappings. Adding RSS across workers can therefore overstate the physical memory that would be freed by stopping them.",
          topics: ["RSS", "PSS", "private dirty pages", "smaps_rollup"],
          practice: "Read the rollup of your shell and compare RSS, PSS and private dirty memory. Explain what might change when another shell exits.",
          snippet: { lang: "bash", code: "cat /proc/$$/smaps_rollup" }
        },
        {
          id: "syscall-cost",
          title: "Count trips into the kernel",
          summary: "A library call can finish in userspace or issue one or more system calls. Buffered output changes the number and size of write calls needed for the same bytes. Tracing adds overhead, so use it to establish a call pattern and measure elapsed time again with tracing disabled.",
          topics: ["strace -c", "write calls", "stdio buffering", "measurement overhead"],
          practice: "Compare syscall summaries for copying a small file with two dd block sizes. Match the read counts to the expected block counts."
        },
        {
          id: "resource-control",
          title: "Resource control",
          summary: "A cgroup v2 controller accounts for or limits resources consumed by its members. Namespaces alone cannot impose a memory budget. In a delegated subtree, compare memory.current with memory.max and read memory.events across a trial to distinguish reclaim pressure from an actual cgroup OOM kill.",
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
          summary: "A module extends the running kernel only if compatible with its ABI and loading policy. Device support needed before mounting root must be built in or available through the initramfs. Match uname -r to the installed module tree and inspect aliases before attributing an early boot failure to the root filesystem.",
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
          summary: "A kernel build fixes a source revision, configuration and toolchain. A separate release suffix keeps a test image distinguishable from a guest's working kernel. Use the same output directory when you query kernelrelease and build modules so that the installed image and module tree describe the same configuration.",
          topics: ["out-of-tree build", "local version", "boot entries", "module release directory"],
          practice: "Build a configured kernel in a separate output directory and boot it using a distinct VM loader entry.",
          snippet: {
            lang: "bash",
            code: "make O=\"$PWD/build\" defconfig\nmake -s O=\"$PWD/build\" kernelrelease",
            caption: "Run from an unpacked kernel source tree. The default configuration is a starting point for selecting the guest's drivers."
          }
        },
        {
          id: "early-userspace",
          title: "Read an initramfs as a filesystem",
          summary: "The kernel unpacks an initramfs into its initial root and can execute /init there. Early userspace discovers the real root, loads required drivers and hands off to its init. A valid root UUID still fails when the image lacks the program or driver needed to reveal that device.",
          topics: ["cpio archive", "/init", "root UUID", "switch_root"],
          practice: "List the contents of a guest initramfs with its distribution's inspection tool. Trace the path from storage driver to root mount."
        },
        {
          id: "boot-command-line",
          title: "Explain a boot parameter from evidence",
          summary: "The loader supplies the kernel command line alongside the image and optional initramfs. Some options are consumed by the kernel and others by early userspace. Compare the active command line with a saved loader entry before attributing a boot failure to the kernel build.",
          topics: ["/proc/cmdline", "root=", "console=", "loader entries"],
          practice: "Capture the active command line and label which component consumes each root or console option. Match the root to findmnt.",
          snippet: { lang: "bash", code: "cat /proc/cmdline\nfindmnt -no SOURCE,FSTYPE /" }
        },
        {
          id: "pid-one",
          title: "Identify the handoff to PID 1",
          summary: "Once the real root is ready, the init system supervises service startup and reaps orphaned descendants. PID 1 has special signal semantics. A shell launched as init can provide a diagnostic prompt yet leave networking and other expected services entirely unconfigured.",
          topics: ["exec handoff", "PID 1", "orphan reaping", "service targets"],
          practice: "Record PID 1's executable and command line in your guest and identify the first userspace milestone visible in the boot journal.",
          snippet: { lang: "bash", code: "ps -p 1 -o pid,comm,args\nreadlink /proc/1/exe" }
        },
        {
          id: "linux-from-scratch",
          title: "Linux From Scratch",
          summary: "LFS constructs a temporary toolchain before building the target userspace in isolation. The order prevents host headers and libraries from silently entering the target. Inspect the ELF interpreter path as well as shared-library dependencies. An executable may exist yet fail to start if its requested loader is missing from the new root.",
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
      pitch: "Map a fresh guest from login shell to root filesystem. Include a transcript that another student can use to predict command lookup, directory traversal and the device serving a chosen path.",
      skills: ["navigation", "permissions", "mount discovery"],
      milestones: ["Identify the current identity", "Trace a command path", "Annotate the mount layout"]
    },
    {
      id: "linux-scheduled-status-report",
      title: "Scheduled status report",
      level: "core",
      pitch: "Record a periodic local health report under a user account. Prove the scheduled job catches a missing input by correlating its exit status with the matching journal entries.",
      skills: ["timers", "logging", "exit status"],
      milestones: ["Write the script", "Schedule a timer", "Diagnose a deliberately missing input"]
    },
    {
      id: "linux-restore-rehearsal",
      title: "Restore rehearsal",
      level: "advanced",
      pitch: "Recover a fixture from an independent backup and measure the recovery time. Hand the recovery procedure to a second operator and compare restored link targets and modes against a manifest.",
      skills: ["Btrfs", "checksums", "archive metadata"],
      milestones: ["Create a fixture", "Back it up", "Restore into a clean directory"]
    },
    {
      id: "linux-link-museum", title: "Museum of disappearing names", level: "foundation",
      pitch: "Build a tiny directory exhibit of hard links, symlinks and open files. Give a visitor three predictions to make before renaming and unlinking the displayed paths.",
      skills: ["inodes", "link counts", "procfs"], milestones: ["Label the initial inode numbers", "Rename a link target", "Read an unlinked file through a descriptor"]
    },
    {
      id: "linux-loopback-atlas", title: "Loopback connection atlas", level: "core",
      pitch: "Trace a local request from hostname lookup through route selection to an accepting socket. Annotate a failed request to a closed port alongside the successful one.",
      skills: ["NSS", "routing", "TCP sockets"], milestones: ["Record resolver results", "Map both endpoints", "Explain the failed request"]
    },
    {
      id: "linux-capacity", title: "Where did the disk space go?", level: "advanced",
      pitch: "Build a small guest fixture with an unlinked file held open by a process. Show exactly when filesystem space returns and why a walk of the directory missed the allocation.",
      skills: ["descriptors", "df", "du"], milestones: ["Measure the empty mount", "Capture the discrepancy", "Close the descriptor and remeasure"]
    },
    {
      id: "linux-pressure", title: "Workload pressure notebook", level: "advanced",
      pitch: "Compare one local job alone and contending with a second copy in a VM. Account for its slower completion using elapsed time, CPU accounting and pressure stall deltas.",
      skills: ["PSI", "perf stat", "workload isolation"], milestones: ["Fix input and interval", "Measure both trials", "Repeat after removing contention"]
    },
    {
      id: "linux-root-image", title: "Minimal bootable userspace", level: "expert",
      pitch: "Assemble a VM initramfs that prints a boot receipt to the serial console. Use the receipt to distinguish loader arguments, the running kernel and the first userspace process.",
      skills: ["cpio", "ELF loaders", "kernel command line"], milestones: ["Assemble init and dependencies", "Boot with a serial console", "Diagnose an image missing its interpreter"]
    },
    {
      id: "linux-unit-map", title: "Service startup map", level: "core",
      pitch: "Make two user units that produce and consume a timestamp. Change the ordering in a disposable setup and use the journal to explain how activation differs from readiness.",
      skills: ["systemd ordering", "dependencies", "journal queries"], milestones: ["Create the two units", "Record a successful handoff", "Explain a failed activation"]
    },
    {
      id: "linux-kernel-boot-notebook",
      title: "Kernel boot notebook",
      level: "expert",
      pitch: "Deliver two independently bootable kernels with documented configuration differences. Capture the active release and root mount from each boot so a reviewer can tell which path succeeded.",
      skills: ["kernel", "bootloader", "initramfs"],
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
