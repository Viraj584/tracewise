import type { Distro, Lesson } from '../schema'

function lesson(id: string, title: string, summary: string, topics: string[], practice: string, command?: string): Lesson {
  return { id, title, summary, topics, practice, ...(command && { snippet: { lang: 'bash', code: command } }) }
}

function capstone(id: string, title: string, pitch: string, skills: string[], milestones: string[]) {
  return { id, title, pitch, skills, milestones }
}

function stage(title: string, goal: string, project: ReturnType<typeof capstone>, ...lessons: Lesson[]) {
  return { title, goal, project, lessons }
}

// Each checkpoint doubles as a standalone project in the atlas project index.
function curriculum(...units: [Unit, Unit, Unit, Unit]): Pick<Distro, 'install' | 'mastery' | 'projects'> {
  const levels = ['foundation', 'core', 'advanced', 'expert'] as const
  const stages = units.map(({ title, goal, lessons, project }, i) => ({
    level: levels[i], title, goal, lessons, checkpoint: project.pitch,
  }))
  const projects = units.map(({ project }, i) => ({ ...project, level: levels[i] }))
  return { install: stages[0], mastery: stages.slice(1), projects }
}
type Unit = ReturnType<typeof stage>

const diskMap = lesson(
  "disk-map",
  "Recognise the install target",
  "The ISO is a read-only filesystem attached to a virtual optical drive. The guest disk is a separate device whose partition table the installer can replace. Device names depend on the virtual controller, so match the capacity and model against the VM settings before accepting a storage plan.",
  ["lsblk device types", "partition table", "mount points"],
  "Draw the proposed layout of a blank guest disk and mark which device contains the live session.",
  "lsblk -o NAME,TYPE,SIZE,MODEL,FSTYPE,MOUNTPOINTS",
)
const firmware = lesson(
  "firmware-mode",
  "Identify the firmware that started Linux",
  "The same image can start through different firmware paths. Linux exposes EFI runtime information under /sys/firmware/efi after a UEFI boot. Starting the installer in legacy mode can therefore give a perfectly readable disk a loader that the configured firmware never finds.",
  ["UEFI", "EFI System Partition", "legacy BIOS"],
  "Record the VM firmware setting and compare it with the mode Linux reports inside the installer.",
  "if test -d /sys/firmware/efi; then echo UEFI; else echo legacy; fi",
)
const mountIds = lesson(
  "root-identity",
  "Follow the root filesystem by identity",
  "A kernel name such as vda2 describes how a device was discovered on this boot. A filesystem UUID survives changes in enumeration. Compare the live mount with the persistent mount table to find the identifier the installed system will look for after the ISO is ejected.",
  ["findmnt", "filesystem UUID", "/etc/fstab"],
  "Match the source of the running root filesystem to its UUID and explain any intervening device-mapper layer.",
  "findmnt -no SOURCE,FSTYPE,OPTIONS /\nlsblk -f\ncat /etc/fstab",
)
const units = lesson(
  "unit-state",
  "Read a systemd unit in context",
  "A running service may have started through a socket, a dependency or an explicit request. Enablement describes links used on future boots. Inspect the unit definition alongside its current state before interpreting a disabled or static service as evidence of a failed startup.",
  ["systemctl show", "unit enablement", "boot target"],
  "Choose a service from the booted guest and show how its runtime state and installation state can differ.",
  "systemctl list-units --type=service --state=running\nsystemctl get-default",
)
const bootLog = lesson(
  "boot-journal",
  "Separate evidence from different boots",
  "A systemd journal can contain records from multiple kernel invocations. Restricting a query to a boot ID keeps an old failure from looking like a new regression. Previous boots appear only while their journals remain available, which depends on storage policy and rotation.",
  ["journalctl --list-boots", "boot ID", "persistent journal"],
  "Locate one current-boot kernel message and determine whether a previous boot is available for comparison.",
  "journalctl --list-boots\njournalctl -b -k -n 10",
)
const aptOrigin = lesson(
  "apt-candidate",
  "Trace an APT candidate to its archive",
  "APT chooses a candidate from the versions in its local indexes using priorities and version ordering. The installed version can survive after its repository disappears. Read the version table and its source lines before deciding that an upgrade will come from the archive you intended.",
  ["apt-cache policy", "pin priority", "installed and candidate versions"],
  "Annotate the version table for bash with the installed version, candidate and archive URI.",
  "apt-cache policy bash",
)
const aptPlan = lesson(
  "apt-solver",
  "Preview a dependency transition",
  "APT plans a transaction across the installed package graph. A full upgrade may replace dependencies and remove packages as the archive evolves. Simulation shows the plan against the currently cached indexes, so record their age before interpreting an empty plan as an up-to-date machine.",
  ["apt-get -s", "full-upgrade", "package removals"],
  "Simulate an upgrade and explain the first proposed change, or document why the solver has no changes to make.",
  "apt-get -s full-upgrade",
)
const dpkgOwner = lesson(
  "dpkg-owner",
  "Find the package behind an installed file",
  "The dpkg database records paths supplied in binary packages and their installed versions. A desktop launcher or symlink can point somewhere else, and files created later by maintainer scripts may have no ownership record. Start with a known packaged path before tracing an unfamiliar program.",
  ["dpkg-query -S", "binary package", "installed file list"],
  "Trace /usr/bin/dpkg back to its package and find one manual page shipped in the same archive.",
  "dpkg-query -S /usr/bin/dpkg\ndpkg-query -L dpkg | head -20",
)
const aptManual = lesson(
  "apt-roots",
  "Separate requested software from dependencies",
  "APT marks packages as automatically or manually installed. Those marks influence which packages become eligible for autoremove after a metapackage disappears. A full dpkg inventory includes both groups, so a list of every installed package obscures the original selection decisions.",
  ["apt-mark showmanual", "metapackages", "autoremove simulation"],
  "Find one manually selected package and a dependency, then inspect the proposed autoremove set before changing either mark.",
  "apt-mark showmanual | head\napt-get -s autoremove",
)
const aptHealth = lesson(
  "dpkg-audit",
  "Check the installed package database",
  "Downloading an archive and configuring its contents are distinct steps. An interrupted maintainer script can leave a package unpacked while its service is still unusable. Check both dpkg state and dependency consistency before diagnosing the incident as a network or mirror problem.",
  ["dpkg --audit", "unpacked state", "apt-get check"],
  "Collect a clean audit and dependency check on the guest and explain which failures each tool can detect.",
  "dpkg --audit\napt-get -s check",
)
const debConfig = lesson(
  "conffile-review",
  "Review a package-owned configuration file",
  "dpkg records checksums for files it manages as conffiles. During an upgrade a conflict can arise when both the distributor and the administrator changed the same file. Preserving a working local copy still leaves a review task because new defaults may be required by the replacement daemon.",
  ["dpkg conffiles", ".dpkg-dist", "maintainer defaults"],
  "List the conffiles of an installed package and describe how you would reconcile a saved maintainer version.",
  "dpkg-query -W -f='${Conffiles}\\n' bash",
)

const isoTrust = lesson(
  "image-trust",
  "Authenticate the image manifest",
  "A digest detects a changed download only when the expected value comes from a trusted source. If the publisher signs a checksum manifest, authenticate its key fingerprint through the project documentation before verifying the signature. Then compare the exact filename and architecture as well as the digest.",
  ["SHA-256", "OpenPGP fingerprint", "signed checksum manifest"],
  "Keep the verified manifest entry with the installer filename and explain how you authenticated the signing key.",
)
const grubEfi = lesson(
  "efi-loader",
  "Trace a GRUB boot on amd64 UEFI",
  "An EFI boot entry describes a device and an executable on the FAT EFI System Partition. The executable may be shim, which in turn loads GRUB. A mounted root filesystem can be healthy while firmware still points at a missing loader, so examine both sides of that boundary in the guest.",
  ["efibootmgr -v", "shim", "GRUB EFI executable"],
  "Match the current firmware entry to a file on the mounted ESP and identify the next component it loads.",
  "sudo efibootmgr -v\nfindmnt /boot/efi",
)
const restoreTest = lesson(
  "restore-fixture",
  "Prove that a restored service can read its data",
  "A guest snapshot captures a storage state whose consistency depends on when it was taken. A clean shutdown gives a simple reproducible boundary for a single-disk exercise. Keep a checksum and a functional test outside the guest so that rolling back cannot also roll back the expected result.",
  ["powered-off snapshot", "independent checksum", "functional acceptance test"],
  "Write a dated fixture, stop the guest, clone its disk and verify the fixture through the application on the restored copy.",
)
const kernelPair = lesson(
  "kernel-pair",
  "Distinguish the running and installed kernels",
  "Replacing a kernel package changes files on disk while the running kernel continues executing in memory. Loadable modules must match the running kernel release. Check its module directory before attributing a missing device after an update to the bootloader or to a firmware problem.",
  ["uname -r", "/lib/modules", "kernel ABI"],
  "Record the running release and installed module trees before and after booting a newly installed kernel.",
  "uname -r\nls /lib/modules",
)
const packageArchive = lesson(
  "deb-contents",
  "Inspect a deb without installing it",
  "A Debian binary archive carries a control record and a filesystem payload. Inspecting both offline lets you answer which architecture, dependency relations and paths a particular build declares even if the installed package has since been upgraded. Download into a writable scratch directory for comparison.",
  ["apt download", "dpkg-deb -I", "dpkg-deb -c"],
  "Download bash into an empty directory and identify its architecture, a dependency and the path of the executable.",
  "mkdir -p ~/deb-inspection\ncd ~/deb-inspection && apt download bash\ndpkg-deb -I ./bash_*.deb",
)
const aptSources = lesson(
  "deb822-sources",
  "Read archive definitions and trust scope",
  "APT accepts traditional one-line sources and deb822 stanzas with fields such as URIs, Suites and Components. Signed-By can scope the keys accepted for a source. Inventory both formats before adding a repository, since two differently written entries can still describe the same archive.",
  ["sources.list", ".sources stanzas", "Signed-By"],
  "Locate an enabled archive on disk and match its suite, component and signing configuration to the index APT reports.",
  "ls -l /etc/apt/sources.list.d\napt-cache policy",
)

const flatpakOrigin = lesson(
  "flatpak-origin",
  "Trace a Flatpak to its remote",
  "A Flatpak application refers to a runtime branch and an origin remote. User installations and system installations have separate repositories, so the same app ID may appear at different scopes. Inspect the ref and origin before attributing a software update to the distribution’s system package manager.",
  ["app ID", "origin remote", "user and system installations"],
  "Choose an installed application or browse a configured remote and record its full ref, runtime and installation scope.",
  "flatpak remotes --show-details\nflatpak list --app --columns=application,origin,installation",
)
const flatpakAccess = lesson(
  "flatpak-access",
  "Inspect application permissions",
  "A Flatpak manifest can grant persistent access to sockets, devices or filesystem paths. Desktop portals also allow a user to select individual files at runtime. Compare the declared permissions and local overrides before concluding that a successful file-open operation grants unrestricted home-directory access.",
  ["flatpak info --show-permissions", "portals", "local overrides"],
  "Select a Flatpak in the desktop software manager and explain how it can open a chosen document with its listed permissions.",
)
const gpuBinding = lesson(
  "gpu-binding",
  "Match the graphics device to its driver",
  "The PCI device identifies the graphics hardware while the kernel driver provides its interface to userspace. A virtual machine usually exposes a virtual adapter even when the host has a discrete GPU. Read the driver actually bound to the guest device before selecting any hardware-specific software.",
  ["lspci -k", "PCI display class", "kernel driver in use"],
  "Record the display controller, active module and whether the guest sees the physical GPU or an emulated adapter.",
  "lspci -nnk | grep -EA3 'VGA|3D|Display'",
)
const homeBackup = lesson(
  "home-restore",
  "Recover one personal file independently",
  "System recovery tools can intentionally exclude personal data or store it on a separate filesystem. A successful rollback of software therefore says little about a lost document. Keep a versioned copy on a separate destination and restore into a scratch directory before comparing the content.",
  ["home directory", "independent backup", "checksum comparison"],
  "Back up a small document, edit its source and restore the earlier contents into a separate directory to verify the original digest.",
)

const bootEntries = lesson(
  "loader-entries",
  "Read a systemd-boot entry",
  "On a systemd-boot installation the firmware starts an EFI program which selects an entry from its boot partition. A Type 1 entry names a kernel, an initrd and command-line options. Check that the paths resolve on the boot filesystem, since a matching filename elsewhere under the root filesystem cannot satisfy that entry.",
  ["bootctl list", "Boot Loader Specification", "kernel command line"],
  "Match the selected entry to the running command line and locate its kernel and initrd on the boot filesystem.",
  "bootctl status\nbootctl list\ncat /proc/cmdline",
)
const initrd = lesson(
  "early-userspace",
  "Trace storage discovery before PID 1",
  "An initial RAM filesystem contains an early userspace that can load storage modules, unlock volumes and locate the real root. A failure here occurs before normal system services can start. Match the root selector on the kernel command line to the storage layers required to make that device available.",
  ["initramfs", "root UUID", "device mapper"],
  "Draw the path from the boot entry to the mounted root and identify which step would first require a storage driver.",
  "cat /proc/cmdline\nlsblk -f",
)

const rpmOwner = lesson(
  "rpm-ownership",
  "Trace a file to its installed RPM",
  "RPM stores the package name, epoch, version, release and architecture along with file ownership metadata. The release field distinguishes distribution rebuilds of the same upstream version. Query a known packaged path, then inspect the package header before comparing it with a candidate from a repository.",
  ["rpm -qf", "NEVRA", "RPM header"],
  "Identify the owner of /usr/bin/rpm and explain which parts of its identifier can change without an upstream release.",
  "rpm -qf /usr/bin/rpm\nrpm -qi rpm",
)
const dnfRepos = lesson(
  "dnf-repos",
  "Identify enabled RPM repositories",
  "DNF resolves names against metadata from enabled repositories and the installed RPM database. A package may remain installed after its source repository has been disabled. Compare the repository IDs with the package candidate and record the architecture before attributing a missing build to mirror lag.",
  ["dnf repolist", "repository ID", "architecture"],
  "Record the enabled repository IDs and trace the available build of bash to one of them.",
  "dnf repolist\ndnf list --available bash",
)
const rpmVerify = lesson(
  "rpm-verify",
  "Interpret RPM verification differences",
  "RPM can compare installed files with attributes recorded at installation, including checksums, modes and ownership. A changed configuration file may be intentional, while an unexpected executable change calls for investigation. Read the output flags before treating every reported difference as corruption.",
  ["rpm -V", "configuration file flag", "file digest"],
  "Verify a small installed RPM and use rpm’s manual to explain a clean result and one possible difference code.",
  "rpm -V bash\nrpm -qc bash",
)
const selinuxLabel = lesson(
  "security-labels",
  "Read a file’s SELinux context",
  "SELinux policy uses types on processes and files to decide whether an operation is allowed after ordinary filesystem permissions permit it. A copied file may carry a type inappropriate for its new location. Compare the current context with the policy default for the path before changing ownership or disabling enforcement.",
  ["ls -Z", "matchpathcon", "SELinux type"],
  "Pick an existing service-owned path, report its type and compare the actual label with the policy expectation.",
  "getenforce\nls -Zd /var/log\nmatchpathcon /var/log",
)
const selinuxRestore = lesson(
  "persistent-context",
  "Distinguish a relabel from a policy mapping",
  "restorecon reapplies the default label for a path. A service tree in a custom location may first require a persistent file-context mapping with semanage fcontext from the policy management utilities. Preview the relabel and check the recursive expression against a small test directory before applying it.",
  ["semanage fcontext", "restorecon -n", "policy mappings"],
  "Look up the expected context of a standard content directory and preview the changes restorecon would make there.",
  "restorecon -nv /var/log",
)
const rpmConfigs = lesson(
  "rpm-configs",
  "Reconcile configuration after an RPM upgrade",
  "An RPM can mark configuration files so an upgrade preserves local edits and installs a new default beside them as .rpmnew. Other replacement cases may leave .rpmsave. The package transaction can succeed even though the service still reads an obsolete local directive, so review differences before restarting it.",
  ["%config(noreplace)", ".rpmnew", ".rpmsave"],
  "List configuration files from an installed RPM and sketch how you would test a merged replacement before service restart.",
  "rpm -qc setup",
)
const bls = lesson(
  "bls-entries",
  "Trace a GRUB kernel menu to BLS entries",
  "Many Fedora-family installations use GRUB with Boot Loader Specification entries under /boot. Each entry describes a kernel, initramfs and arguments for one boot choice. A kernel that exists on disk may still be absent from the menu if its entry or the mounted boot filesystem was missing during installation.",
  ["GRUB", "/boot/loader/entries", "grubby --info=ALL"],
  "Compare the running kernel with the available boot entries and identify the path the next boot will load.",
  "uname -r\nsudo grubby --info=ALL",
)

const kickstart = lesson(
  "kickstart-storage",
  "Constrain a Kickstart storage plan",
  "Anaconda reads Kickstart directives for disk selection, partitioning and software groups. A rule that chooses every visible disk can give very different results on a second VM with an extra data volume. Test against disposable media and identify the intended drive explicitly before automating a second installation.",
  ["ignoredisk", "autopart", "%packages"],
  "Design a Kickstart for a guest with one install disk and one marked data disk, then verify the data marker survives installation.",
)
const rpmManifest = lesson(
  "rpm-manifest",
  "Compare exact RPM builds between machines",
  "Package names alone hide architecture differences and vendor rebuilds. RPM query formats can emit stable columns for epoch, version, release and architecture. Sort the inventory before diffing two guests and separate genuine build changes from differences in the order packages were enumerated.",
  ["rpm --queryformat", "epoch", "locale-stable sorting"],
  "Collect sorted manifests on two clones, change one package on a clone and isolate the resulting differences.",
  "rpm -qa --qf '%{NAME} %{EPOCHNUM}:%{VERSION}-%{RELEASE}.%{ARCH}\\n' | LC_ALL=C sort | head -30",
)

const serviceProbe = lesson(
  "local-probe",
  "Define a service compatibility fixture",
  "A running process can still return a different response after its libraries or configuration change. Store a small known input, the expected response and the exact version of the client alongside the server build. Repeat the request over loopback to remove DNS and external network changes from the comparison.",
  ["loopback request", "expected response", "client version"],
  "Prepare a local service with one predictable response and compare its status, content and exit code before and after an update.",
)
const bootCompare = lesson(
  "kernel-comparison",
  "Change one boot variable at a time",
  "Two kernel boots can share the same userspace and still differ in command line, firmware and module selection. Capture each of those inputs before interpreting a changed device or timing result. A previous kernel entry can make a controlled comparison possible without downgrading the installed package set.",
  ["kernel release", "/proc/cmdline", "module inventory"],
  "Boot two available kernels on a clone and explain which observations are comparable and which inputs also changed.",
  "uname -r\ncat /proc/cmdline\nlsmod | head",
)

const pacmanFull = lesson(
  "coherent-upgrades",
  "Upgrade the whole repository package set",
  "Pacman synchronises repository databases and resolves a system upgrade with -Syu. Refreshing databases alone and then installing one package can combine new libraries with consumers built for older ones. Read distribution announcements first and treat a full transaction as the normal boundary for rolling maintenance.",
  ["pacman -Syu", "partial upgrades", "shared-library dependencies"],
  "On a cloned guest review a complete upgrade proposal and explain why refreshing databases before a single install can break consumers.",
)
const pacmanFiles = lesson(
  "pacman-files",
  "Trace files and package integrity",
  "Pacman’s local database maps installed paths to packages and records expected file attributes. A package integrity query can reveal missing files even if repository metadata has moved ahead. Check the local owner and its file list before attributing a missing executable to the mirror selected for updates.",
  ["pacman -Qo", "pacman -Ql", "pacman -Qk"],
  "Trace /usr/bin/pacman to its installed package and verify that the files in its local manifest exist.",
  "pacman -Qo /usr/bin/pacman\npacman -Qk pacman",
)
const pacmanConfig = lesson(
  "pacnew",
  "Merge a new packaged configuration",
  "Pacman can leave a .pacnew file beside a locally edited configuration when both the package default and local copy have changed. The service continues reading the old path. Compare directives with the new default and validate a merged copy before restarting a systemd unit that relies on the file.",
  ["backup array", ".pacnew", "pacdiff"],
  "Check for pending configuration merges and use a scratch copy of one packaged config to demonstrate a three-way review.",
  "find /etc -type f -name '*.pacnew' -print 2>/dev/null",
)
const pacmanForeign = lesson(
  "foreign-packages",
  "Account for packages outside sync databases",
  "Pacman’s foreign-package query lists installed names absent from the configured sync databases. A locally built package, a former repository package and an AUR build can all appear in that result. Identify the build recipe and ABI dependencies before deciding whether a foreign package needs rebuilding after an update.",
  ["pacman -Qm", "sync databases", "local build provenance"],
  "Classify one foreign package using its build records, or explain how an empty result depends on the currently enabled repositories.",
  "pacman -Qm\npacman -Qe | head",
)
const pkgbuild = lesson(
  "local-packages",
  "Read a PKGBUILD before building it",
  "A PKGBUILD is executable shell code that declares sources, integrity checks, build steps and packaging instructions. makepkg runs it as an ordinary user and stages files under pkgdir before assembling an archive. Read every function and any install script before building even a simple local package.",
  ["PKGBUILD", "makepkg", "pkgdir"],
  "Package a locally authored text file under /usr/share, inspect the resulting archive and identify the code that selected its destination.",
)
const kernelEntries = lesson(
  "kernel-entries",
  "Check that a second kernel can boot",
  "A second kernel package gives a recovery option only when a matching initramfs and a usable boot entry are available. Some loaders discover entries through generated configuration and others use explicit entry files. Check the loader installed on this guest and boot the alternate kernel once before relying on it.",
  ["kernel package", "initramfs", "boot menu"],
  "Install a distribution-supported alternate kernel on a clone, boot it once and record its release and root mount.",
)
const pacmanLog = lesson(
  "transaction-log",
  "Reconstruct pacman’s last change",
  "Pacman records package actions and hook execution in /var/log/pacman.log. A kernel package can finish unpacking before a later initramfs hook reports an error. Read through the end of the transaction and correlate the time with the next boot before calling a kernel update successful.",
  ["ALPM actions", "post-transaction hooks", "pacman.log"],
  "Find the most recent kernel or initramfs-related transaction and identify the last hook and its outcome.",
  "tail -60 /var/log/pacman.log",
)
const archRepos = lesson(
  "repo-order",
  "Read pacman repository precedence",
  "Pacman reads repository sections in configuration order, including files referenced by Include directives. When repositories contain the same package name, section order affects which source supplies it. Compare the sync record with the installed record before attributing a build to Arch or a derivative’s overlay.",
  ["pacman-conf --repo-list", "Include", "pacman -Si"],
  "List repositories in effective order and identify the repository, packager and version for one candidate.",
  "pacman-conf --repo-list\npacman -Si pacman",
)

const benchmarkInputs = lesson(
  "measurement-inputs",
  "Control a local timing experiment",
  "Scheduler and kernel comparisons are sensitive to background activity, CPU frequency, caches and the hypervisor’s own scheduler. Pin down the input, command, number of workers and measurement interval first. Repeated trials under a recorded load make it possible to distinguish an effect from ordinary run-to-run variation.",
  ["warm-up", "trial ordering", "background load"],
  "Run a fixed local job in alternating trial order and record raw timings, CPU count and whether the guest was otherwise idle.",
)

const zyppRepos = lesson(
  "zypp-repos",
  "Read libzypp’s repository choices",
  "Zypper shows repository aliases, priorities and URLs. A lower numeric priority means a higher preference, while vendor stickiness can keep an installed package with its current supplier. Inspect both the configured source and installed vendor when a candidate differs from the one expected by simple version ordering.",
  ["zypper lr -d", "repository priority", "vendor stickiness"],
  "Trace one installed package to its vendor and compare all available candidates with the configured repository aliases.",
  "zypper lr -d\nzypper se -s bash",
)
const snapperScope = lesson(
  "filesystem-history",
  "Map Snapper coverage to subvolume boundaries",
  "A Btrfs snapshot captures one subvolume and shares unchanged extents with its source. Nested subvolumes have their own contents and can deliberately keep logs or user data outside a root rollback. Map the guest’s active mounts before predicting whether restoring root will recover a particular changed file.",
  ["Btrfs subvolume", "Snapper root config", "snapshot exclusions"],
  "Choose two paths on different subvolumes and predict which marker a root rollback will restore.",
  "findmnt -t btrfs\nsudo snapper list-configs",
)
const snapDiff = lesson(
  "snapshot-diff",
  "Read a pre/post snapshot pair",
  "Snapper can label snapshots as pre and post around a package transaction. The pair records filesystem differences inside the configured subvolume, including changes from other processes during the interval. Match its numbers and timestamps with the package log before attributing every changed path to the installer.",
  ["snapper list", "snapper status", "/var/log/zypp/history"],
  "Choose a real pre/post pair and compare the changed paths with one package action in the corresponding transaction.",
  "sudo snapper -c root list\ntail /var/log/zypp/history",
)
const btrfsSpace = lesson(
  "snapshot-space",
  "Account for space pinned by snapshots",
  "Copy-on-write snapshots initially share blocks with the live filesystem. Removing a large live file can leave its extents allocated while a retained snapshot still refers to them. Inspect filesystem usage and snapshot retention together before diagnosing a root filesystem that remains full after deleting a test file.",
  ["shared extents", "btrfs filesystem usage", "Snapper cleanup"],
  "Compare filesystem usage and snapshot age on the guest and explain why adding the apparent sizes of snapshots overcounts storage.",
  "sudo btrfs filesystem usage /\nsudo snapper -c root list",
)

const libcAbi = lesson(
  "libc-abi",
  "Inspect the executable’s dynamic interpreter",
  "An ELF executable can request a specific dynamic loader at an absolute path. A glibc-linked program copied into a musl installation may report a missing file even when its executable bit and pathname are correct. Use readelf from binutils to inspect the requested interpreter before changing permissions or installing random compatibility libraries.",
  ["ELF PT_INTERP", "musl", "glibc"],
  "Inspect a dynamically linked utility with readelf and match its requested loader to a file in the target root.",
  "readelf -l /bin/sh | grep interpreter",
)

const openrcLevels = lesson(
  "openrc-runlevels",
  "Match an OpenRC service to its runlevel",
  "OpenRC orders service scripts using their declared dependencies and runlevel membership. A service can be started by hand without being selected for the next boot. Compare the active status with the configured runlevels before deciding that a daemon which works now will return after the guest restarts.",
  ["rc-status", "rc-update show", "/etc/runlevels"],
  "Trace an active service to its init script and runlevel link and explain how a one-time start differs from enablement.",
  "rc-status\nrc-update show",
)

const fixtureHash = lesson(
  "fixture-receipt",
  "Create a verifiable receipt for a local fixture",
  "A cryptographic digest lets another analyst check that two byte sequences agree, but a digest alone cannot identify where the original came from. Record its source, size and collection time separately. Store the receipt outside the working directory so an analysis step cannot silently replace both data and reference.",
  ["SHA-256", "byte count", "independent receipt"],
  "Create a harmless sample in an empty directory, record its digest and prove that editing a working copy leaves the original verifiable.",
  "d=$(mktemp -d)\nprintf 'example event\\n' > \"$d/events.log\"\nwc -c \"$d/events.log\"\nsha256sum \"$d/events.log\"",
)
const timeEvidence = lesson(
  "event-time",
  "Preserve timezone and timestamp meaning",
  "An application timestamp, filesystem modification time and collection time describe different events. Local-time formatting can make identical instants look different across guests. Preserve original fields and explicit offsets, then generate a separate UTC timeline from known sample events to make the conversion auditable.",
  ["UTC offset", "mtime", "collection timestamp"],
  "Create two benign fixture events with explicit offsets and demonstrate their correct UTC order while retaining the original strings.",
  "date -u '+%Y-%m-%dT%H:%M:%SZ'",
)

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
    ...curriculum(
      stage(
        "Install an Ubuntu LTS server",
        "Bring an amd64 UEFI guest from signed installation media to an identifiable server boot.",
        capstone(
          "ubuntu-first-server",
          "LTS boot receipt",
          "Build a blank Ubuntu Server guest using guided storage. Hand a second operator the verified image identity, root volume and GRUB boot evidence needed to recognise the installation.",
          ["Subiquity", "UEFI", "LVM"],
          ["Authenticate the ISO digest", "Sketch the accepted storage proposal", "Boot twice from the virtual disk"],
        ),
        lesson(
          "install-media",
          "Select the Ubuntu Server installer",
          "Ubuntu publishes Desktop and Server images for different installation workflows. Use the LTS live-server image for this exercise and follow the Ubuntu Server installation tutorial. Authenticate the signed SHA256SUMS file with the Ubuntu image signing key before comparing your download with its entry.",
          ["live-server ISO", "SHA256SUMS.gpg", "Ubuntu Server tutorial"],
          "Record the image architecture, LTS series and verified signing fingerprint alongside the computed digest.",
        ),
        diskMap,
        firmware,
        lesson(
          "subiquity-storage",
          "Read Subiquity’s guided storage proposal",
          "Subiquity can allocate the root filesystem inside an LVM logical volume. Space left in the volume group is available for later allocation even if the mounted root looks small. On the UEFI path locate the FAT EFI System Partition holding Ubuntu’s shim and GRUB before confirming the proposed writes.",
          ["Subiquity", "volume group free space", "shim and GRUB"],
          "Compare the proposed size of the root volume with the virtual disk and account for the difference after installation.",
        ),
        lesson(
          "first-boot",
          "Identify the installed server",
          "Eject the live-server ISO after Subiquity finishes and restart the guest. The installer shell and the installed server both provide familiar commands, so use the root mount and the release codename as evidence before recording the first systemd boot in your installation notes.",
          ["VERSION_CODENAME", "systemd boot ID", "root mount"],
          "Record the codename and root device, reboot once and show which identifier changes.",
          "cat /etc/os-release\nfindmnt /\ncat /proc/sys/kernel/random/boot_id",
        ),
        mountIds,
      ),
      stage(
        "Ubuntu archives and snap channels",
        "Explain who supplies a package and when its next update can arrive.",
        capstone(
          "ubuntu-package-provenance-card",
          "Package provenance card",
          "Trace one Ubuntu deb and one snap to their publishers. Predict which update mechanism will replace each and give an operator a way to check your prediction.",
          ["archive pockets", "snap tracking", "phased updates"],
          ["Inspect the apt candidate", "Record the snap tracking channel", "Identify the next refresh opportunity"],
        ),
        aptOrigin,
        dpkgOwner,
        lesson(
          "package-origins",
          "Read Ubuntu archive pockets",
          "A single Ubuntu series has a release pocket and additional pockets such as updates and security. Components such as main and universe divide the archive along a different axis. Reading both fields explains why enabling a component and switching the release codename have very different effects.",
          ["suite codename", "-security and -updates", "archive components"],
          "Find a security or updates entry in the guest’s APT policy and label the suite and component separately.",
          "apt-cache policy",
        ),
        lesson(
          "snap-tracking",
          "Inspect the channel a snap tracks",
          "A snap channel combines a track with a risk level such as stable or candidate. The installed revision identifies the exact payload already on disk. Use snap info on an installed snap to distinguish a future refresh policy from the revision you could reproduce today.",
          ["snap info", "track and risk", "revision"],
          "List installed snaps and annotate the tracking channel and installed revision of one, or record an empty installation.",
          "snap list\nsnap refresh --time",
        ),
        lesson(
          "phasing",
          "Recognise phased deb updates",
          "Ubuntu can gradually offer an update across machines using phased-update metadata. Two otherwise similar guests may therefore have different upgrade plans while reading the same mirror. Examine the available version and the solver explanation before forcing a package that appears to be deferred.",
          ["Phased-Update-Percentage", "APT policy", "upgrade simulation"],
          "Compare an available version with the upgrade simulation and record whether the cache contains any phased updates.",
          "apt-get -s upgrade",
        ),
      ),
      stage(
        "Trace a Netplan configuration",
        "Follow a server interface from installer YAML to live routing and name resolution.",
        capstone(
          "ubuntu-network-handover",
          "Network handover",
          "Document a Netplan-managed Ubuntu guest so another operator can locate a broken network setting. Demonstrate a reversible configuration change from its VM console.",
          ["Netplan", "systemd-networkd", "DNS routing"],
          ["Map the active interface", "Trace renderer and DNS ownership", "Validate and revert a console change"],
        ),
        lesson(
          "network-configuration",
          "Find the effective Netplan definition",
          "Netplan merges YAML fragments from its configuration directories. A later fragment can override an earlier scalar, so reading just the installer-created file can give an incomplete picture. Inspect the merged definition at the console and keep credentials out of any handover notes.",
          ["netplan get", "/etc/netplan", "YAML merging"],
          "Identify the effective DHCP setting for the guest NIC and trace the value back to a local YAML fragment.",
          "sudo netplan get network.renderer\nip -brief link",
        ),
        lesson(
          "renderer",
          "Follow the renderer to the interface",
          "Netplan delegates the application of network settings to a renderer. Ubuntu Server commonly uses systemd-networkd while Desktop commonly uses NetworkManager. Match the device to the active backend before interpreting an unmanaged message from a tool that belongs to the other backend.",
          ["renderer", "networkctl", "NetworkManager"],
          "Match the installer-created NIC to its networkd status and identify the configuration file reported there.",
          "networkctl list\nsystemctl is-active systemd-networkd",
        ),
        lesson(
          "route",
          "Read the kernel’s forwarding decision",
          "A DHCP lease can supply an address while the default route is absent or has an unexpected metric. The kernel can resolve a route lookup without sending a packet. Compare that decision with the gateway reported by networkd to isolate configuration errors from an unreachable upstream router.",
          ["DHCP lease", "route metric", "ip route get"],
          "Predict the outgoing interface for a documentation address and check your answer without sending traffic.",
          "ip route\nip route get 192.0.2.1",
        ),
        lesson(
          "resolved",
          "Trace per-link DNS on Ubuntu",
          "systemd-resolved can associate different DNS servers and search domains with individual links. An application reading a local stub address therefore reveals little about which upstream server receives its query. Follow the guest’s resolver symlink and inspect the DNS settings on its active link.",
          ["systemd-resolved", "stub-resolv.conf", "per-link domains"],
          "Draw the resolver path from /etc/resolv.conf to the DNS server assigned to the guest interface.",
          "readlink -f /etc/resolv.conf\nresolvectl status",
        ),
        lesson(
          "netplan-try",
          "Test a Netplan change with a deadline",
          "A syntactically valid network edit can still disconnect the administrator who applied it. Netplan offers a timed trial that requests confirmation and attempts to restore the prior configuration on timeout. Keep the VM console available and verify actual addresses and routes after the trial.",
          ["netplan generate", "netplan try", "console recovery"],
          "On a cloned guest change a route metric, validate the YAML, let the trial expire and compare the restored route.",
          "# At the clone’s VM console, after editing its YAML:\nsudo netplan generate && sudo netplan try --timeout 60",
        ),
      ),
      stage(
        "Rehearse an LTS transition",
        "Decide whether an Ubuntu LTS host can move to its next supported series.",
        capstone(
          "ubuntu-lts-upgrade-rehearsal",
          "LTS upgrade rehearsal",
          "Take a clone through the supported Ubuntu release upgrade path or document the release upgrader’s eligibility decision. Prove that a baseline service and its data survive the rehearsal.",
          ["do-release-upgrade", "archive eligibility", "service acceptance"],
          ["Save package origins and a service fixture", "Record the upgrader decision and logs", "Repeat the service test on the restored clone"],
        ),
        lesson(
          "release-maintenance",
          "Check the supported LTS hop",
          "The Ubuntu release upgrader discovers supported transitions using release metadata and the policy in release-upgrades. An LTS host normally moves one supported LTS step at a time. Consult the destination release notes and check availability before scheduling an outage or changing archive names manually.",
          ["Prompt=lts", "do-release-upgrade -c", "release notes"],
          "Record the configured prompt policy and the upgrader’s eligibility result, including a no-upgrade result.",
          "cat /etc/update-manager/release-upgrades\ndo-release-upgrade -c",
        ),
        aptPlan,
        debConfig,
        lesson(
          "external-archives",
          "Account for packages from PPAs",
          "A PPA can publish a newer build of a library also shipped by Ubuntu. Disabling the PPA during a release upgrade leaves that installed library on disk until the solver replaces it. Record the origin and reverse dependencies so a service regression can be traced to a specific non-archive version.",
          ["Launchpad PPAs", "apt-cache rdepends", "third-party versions"],
          "Inventory the enabled sources and follow one non-Ubuntu candidate, or document a clean official-only baseline.",
        ),
        lesson(
          "upgrade-logs",
          "Read the release upgrader’s evidence",
          "Ubuntu records a release transition under /var/log/dist-upgrade. The main log describes the upgrader’s phases while the APT log exposes package resolution decisions. Compare timestamps with the systemd journal and the service fixture to distinguish a solver refusal from a post-reboot service failure.",
          ["main.log", "apt.log", "systemd journal"],
          "Find the last completed phase on the rehearsal clone and attach the matching service probe or solver explanation.",
        ),
      ),
    ),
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
        task: "Global Netplan renderer, when set",
        command: "sudo netplan get network.renderer"
      },
      { task: "Next snap refresh", command: "snap refresh --time" },
      { task: "Server renderer state", command: "networkctl list" },
      { task: "Per-link DNS configuration", command: "resolvectl status" },
      { task: "Archive origins for the base shell", command: "apt-cache policy bash" },
      { task: "Release upgrade eligibility", command: "do-release-upgrade -c" },
      { task: "LTS upgrade policy", command: "cat /etc/update-manager/release-upgrades" }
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
    ...curriculum(
      stage(
        "Install Debian stable with netinst",
        "Build an amd64 stable guest and explain which parts came from the network.",
        capstone(
          "debian-netinst-record",
          "Netinst build record",
          "Reconstruct a small Debian server from its signed netinst image. Record the mirror, task selections and GRUB destination so a peer can repeat the installation.",
          ["debian-installer", "tasksel", "GRUB"],
          ["Verify signed checksums", "Record mirror and tasks", "Boot the installed root"],
        ),
        lesson(
          "install-media",
          "Choose netinst or offline media",
          "The Debian Installation Guide is published for each release and architecture. A netinst image contains enough for a base installation but obtains much optional software from a mirror. Choose fuller media if the target must finish a desktop task without connectivity during installation.",
          ["Debian Installation Guide", "netinst", "DVD media"],
          "Locate the amd64 guide and identify which requested tasks depend on having a working mirror.",
        ),
        isoTrust,
        diskMap,
        lesson(
          "tasksel",
          "Control the initial package set",
          "debian-installer passes software selections to tasksel late in installation. Selecting a desktop environment pulls in a substantial dependency tree, while standard system utilities can suit a console guest. Record whether you set a root password because that choice also affects the first user’s administration workflow.",
          ["tasksel", "standard system utilities", "root account"],
          "Install a console guest and verify both the selected tasks and the first user’s path to administrative access.",
          "tasksel --list-tasks\nid",
        ),
        lesson(
          "first-boot",
          "Match Debian’s boot to the installer choices",
          "On an amd64 UEFI guest the guided Debian install normally registers GRUB on the EFI System Partition. After ejecting netinst, use the installed root and systemd target to distinguish a server boot from another installer session. Compare the live identifiers with the partitioner’s final proposal.",
          ["grub-efi-amd64", "systemd target", "/etc/debian_version"],
          "Capture the Debian version, active root and default target after a cold boot with netinst detached.",
          "cat /etc/debian_version\nfindmnt /\nsystemctl get-default",
        ),
      ),
      stage(
        "Debian suites and package selection",
        "Choose a stable suite and evaluate the effect of an explicitly requested backport.",
        capstone(
          "debian-suite-comparison",
          "Suite comparison",
          "Explain how the same stable host can track security fixes while taking one selected backport. Capture the candidate table and simulate the transaction before approving it.",
          ["suite aliases", "backports", "APT preferences"],
          ["Identify the installed codename", "Compare candidate versions", "Review the simulated dependencies"],
        ),
        lesson(
          "archive-suites",
          "Follow a codename across release day",
          "Debian assigns a codename to each release while stable is a moving alias. When a new release becomes stable, an entry naming that alias can begin offering a different suite. Use a codename when the administrator needs to decide exactly when a server crosses the release boundary.",
          ["stable alias", "VERSION_CODENAME", "Release metadata"],
          "Compare the codename and suite reported by the archive with the release installed on the guest.",
          "cat /etc/os-release\napt-cache policy",
        ),
        aptSources,
        aptOrigin,
        lesson(
          "backports",
          "Request a backport selectively",
          "Debian backports rebuild selected software for a stable base. Their archive priorities normally keep an unrelated package from replacing its stable counterpart automatically. Consult the Backports Instructions for the installed codename and simulate one explicit selection to see the additional dependencies.",
          ["codename-backports", "apt-get -t", "archive priorities"],
          "Find an available backport and compare the solver plan with and without targeting its named suite.",
        ),
        aptManual,
      ),
      stage(
        "Inspect and rebuild Debian packages",
        "Connect an installed binary to its source package and maintenance policy.",
        capstone(
          "debian-package-family-tree",
          "Package family tree",
          "Follow a Debian executable from its installed path to a binary archive and then to the source package. Explain one dependency and one change from the Debian changelog.",
          ["dpkg-query", "source records", "Debian packaging"],
          ["Identify file ownership", "Read the binary control record", "Map the build to a changelog entry"],
        ),
        dpkgOwner,
        packageArchive,
        lesson(
          "package-anatomy",
          "Map binaries to their source",
          "One Debian source package can build several binary packages with different names. Build dependencies belong to the source record while runtime dependencies appear in each binary control record. Enable the matching deb-src index to inspect source metadata for the same suite as the installed binary.",
          ["deb-src", "apt-cache showsrc", "debian/control"],
          "Find a source package with two binary outputs and explain why their runtime dependency lists differ.",
        ),
        debConfig,
        lesson(
          "debian-revision",
          "Read the Debian revision",
          "Debian versions may include an epoch, an upstream version and a Debian revision. Lexical ordering gives wrong answers for epochs and tilde suffixes such as release candidates. Use dpkg’s version comparison and read the distribution changelog to identify packaging changes within one upstream release.",
          ["epoch", "Debian revision", "dpkg --compare-versions"],
          "Predict how a release candidate and a Debian revision sort, then verify both predictions with dpkg.",
          "dpkg --compare-versions '1.0~rc1' lt '1.0' && echo earlier\ndpkg-query -L dpkg | grep '/changelog'",
        ),
      ),
      stage(
        "Rehearse a stable release transition",
        "Use Debian release notes to stage and verify a supported stable-to-stable upgrade.",
        capstone(
          "debian-release-transition-log",
          "Release transition log",
          "Use the destination’s Debian Release Notes to upgrade a disposable clone from the preceding stable release. Keep a decision log for removals, conffiles and the first systemd boot.",
          ["release notes", "APT transactions", "restore testing"],
          ["Read architecture-specific caveats", "Capture both upgrade phases", "Verify a service on the new kernel"],
        ),
        lesson(
          "release-transitions",
          "Read the destination release notes",
          "Debian documents supported upgrade paths, known issues and configuration changes in the release notes for the destination architecture. Complete pending updates in the old suite before switching sources. Skipping a stable release can bypass maintainer scripts that assume an intermediate version has already run.",
          ["Debian Release Notes", "oldstable", "supported upgrade path"],
          "Prepare a clone on the preceding stable codename and identify a release-note check relevant to its installed packages.",
        ),
        aptHealth,
        aptPlan,
        lesson(
          "minimal-upgrade",
          "Separate the minimal and full upgrade",
          "Debian’s release notes can prescribe a minimal upgrade before the full dependency transition. This gives essential package tools a chance to move first. Review held packages, proposed removals and free space on the boot filesystem before accepting a plan that installs a new kernel metapackage.",
          ["minimal upgrade", "apt-mark showhold", "kernel metapackage"],
          "Record the proposed changes at both phases of the documented transition and explain one dependency change.",
          "apt-mark showhold\ndf -h /boot /",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Debian release identifier", command: "cat /etc/debian_version" },
      { task: "Installer task selections", command: "tasksel --list-tasks" },
      { task: "Record APT holds", command: "apt-mark showhold" },
      { task: "Preview release dependency changes", command: "apt-get -s full-upgrade" },
      { task: "Read a binary package manifest", command: "dpkg-query -L dpkg" },
      { task: "Compare Debian revision ordering", command: "dpkg --compare-versions 1.0-2 gt 1.0-1 && echo newer" }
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
    ...curriculum(
      stage(
        "Install the Ubuntu-based Mint desktop",
        "Select and verify a Mint edition, then prove the guest boots its own desktop.",
        capstone(
          "linux-mint-install-card",
          "Cinnamon installation card",
          "Install the Ubuntu-based Cinnamon edition in a UEFI guest. Record the Mint edition, its upstream codename and the firmware entry that starts the desktop from disk.",
          ["Mint editions", "GRUB", "live media"],
          ["Authenticate the Mint image", "Check the live desktop", "Identify the installed boot entry"],
        ),
        lesson(
          "install-media",
          "Choose Mint’s edition and upstream",
          "Cinnamon, MATE and Xfce are desktop choices for the main Ubuntu-based Mint edition. LMDE follows a Debian base and has different upgrade instructions. Follow the Linux Mint Installation Guide for the selected image and record both the desktop choice and the upstream family before looking for drivers.",
          ["Cinnamon", "LMDE", "Mint Installation Guide"],
          "Compare the image labels and explain which upstream archive and desktop the selected image will install.",
        ),
        isoTrust,
        diskMap,
        grubEfi,
        lesson(
          "first-boot",
          "Identify the installed Mint release",
          "Mint’s desktop and upstream Ubuntu release use different codenames. The release record under /etc/linuxmint/info describes Mint itself, which matters when choosing an upgrade guide. On UEFI installations the firmware entry for Mint can be labelled ubuntu, so use the mounted root to confirm which system started.",
          ["linuxmint/info", "EFI boot label", "upstream codename"],
          "Record both release identities, then cold boot with the ISO detached and identify the root device.",
          "cat /etc/linuxmint/info\ncat /etc/os-release\nfindmnt /",
        ),
      ),
      stage(
        "Maintain Mint through Update Manager",
        "Explain a Mint update proposal and retain a working kernel for recovery.",
        capstone(
          "linux-mint-desktop-maintenance-card",
          "Desktop maintenance card",
          "Write a maintenance card for a Cinnamon workstation. Show how its operator can review a Mint update, identify the running kernel and return to a previously working kernel.",
          ["mintupdate", "kernel series", "APT origins"],
          ["Record two archive origins", "Review a kernel proposal", "Locate the previous boot option"],
        ),
        lesson(
          "update-control",
          "Read Update Manager’s proposed changes",
          "Mint’s Update Manager presents updates drawn from configured APT sources and can also manage other supported update types. A Mint desktop component and an Ubuntu base library can arrive together. Open the package details and compare the source and changelog before deciding when a reboot is warranted.",
          ["mintupdate", "Mint archive", "Ubuntu archive"],
          "Choose two entries or installed candidates from different origins and explain who supplies each version.",
        ),
        aptOrigin,
        kernelPair,
        lesson(
          "mint-kernels",
          "Keep a known-working kernel",
          "Update Manager’s Linux Kernels view groups installed and available builds by series. Installing a new build leaves the old running kernel in memory until the next boot. Retaining a tested previous entry under GRUB’s advanced options gives the desktop a recovery path if a graphics module fails.",
          ["Linux Kernels view", "GRUB advanced options", "kernel support window"],
          "Locate the active build in Update Manager and demonstrate how to identify a previous build at the next boot.",
        ),
        gpuBinding,
      ),
      stage(
        "Audit applications on a Cinnamon desktop",
        "Distinguish Mint packages, upstream debs and sandboxed applications in Software Manager.",
        capstone(
          "linux-mint-application-audit",
          "Application audit",
          "Audit two entries for a desktop application in Mint Software Manager. Explain which format you chose using its publisher, update source and access to a sample document.",
          ["mintinstall", "Flatpak remotes", "dpkg ownership"],
          ["Compare the listings", "Trace each publisher", "Test document access"],
        ),
        lesson(
          "desktop-applications",
          "Read Software Manager’s format selector",
          "Mint Software Manager can offer system packages and Flatpaks under similar application names. Their launchers, disk use and update sources can differ even when their windows look identical. Record the format and application identifier from the listing before comparing version numbers or permissions.",
          ["mintinstall", "system package", "Flatpak identifier"],
          "Find one application offered in both formats and write down how you would distinguish its two launchers.",
        ),
        flatpakOrigin,
        flatpakAccess,
        dpkgOwner,
        lesson(
          "mint-drivers",
          "Separate driver selection from application updates",
          "Driver Manager evaluates hardware and can offer alternative drivers from configured repositories. An empty recommendation on a virtual graphics adapter is a meaningful result. Compare its assessment with the kernel’s PCI binding before treating a missing application feature as a reason to switch display drivers.",
          ["Driver Manager", "PCI binding", "driver packages"],
          "Record Driver Manager’s assessment of the VM and match it to the display adapter visible to Linux.",
        ),
      ),
      stage(
        "Recover Mint and plan a major upgrade",
        "Use Timeshift and personal-file backups to rehearse a Mint desktop recovery.",
        capstone(
          "linux-mint-desktop-restore-drill",
          "Desktop restore drill",
          "Recover a changed Mint system setting from a Timeshift snapshot on a clone. Restore a separate user document and explain which recovery source supplied each result.",
          ["Timeshift", "user backups", "mintupgrade"],
          ["Record snapshot mode and coverage", "Restore a system marker", "Verify the document checksum"],
        ),
        lesson(
          "snapshot-recovery",
          "Choose a Timeshift snapshot mode",
          "Timeshift can copy system files with rsync or use snapshots on a supported Btrfs layout. Its default system focus usually excludes personal files. Inspect the selected device, filters and snapshot dates before relying on the Welcome Screen’s snapshot recommendation for a particular restore.",
          ["Timeshift rsync", "Btrfs subvolumes", "user filters"],
          "Create a named snapshot on a disposable Mint guest and predict which of two test files its filters will cover.",
        ),
        homeBackup,
        restoreTest,
        lesson(
          "mintupgrade",
          "Read the Mint-specific upgrade path",
          "Mint publishes instructions for particular source and target releases. Some major transitions use mintupgrade, while point releases can be offered by Update Manager. Match the installed Mint version and edition to the appropriate community guide before adjusting repositories or starting a desktop migration.",
          ["Mint upgrade guide", "mintupgrade", "point release"],
          "Locate the supported next step for the installed edition and record its snapshot and package prerequisites.",
        ),
        aptHealth,
      ),
    ),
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
        command: "sudo timeshift --list"
      },
      {
        task: "Desktop system",
        command: "inxi -S"
      },
      { task: "Identify Mint edition and release", command: "cat /etc/linuxmint/info" },
      { task: "Find the Ubuntu base codename", command: "cat /etc/os-release" },
      { task: "Check the running kernel", command: "uname -r" },
      { task: "List installed module trees", command: "ls /lib/modules" },
      { task: "Identify Flatpak origins", command: "flatpak list --app --columns=application,origin" },
      { task: "Inspect the Mint update package", command: "apt-cache policy mintupdate" }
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
    ...curriculum(
      stage(
        "Install Pop!_OS with its recovery path",
        "Select System76 media for the graphics device and trace an installed UEFI boot.",
        capstone(
          "pop-os-install-map",
          "Pop!_OS disk map",
          "Install Pop!_OS onto a blank UEFI guest disk and identify its boot, root and recovery volumes. Use System76’s bootloader documentation to label each handoff.",
          ["System76 images", "EFI partition", "recovery volume"],
          ["Select a matching image", "Review the clean-install proposal", "Boot from disk and map the mounts"],
        ),
        lesson(
          "install-media",
          "Match the Pop image to the graphics device",
          "System76 offers installation guidance and images for different graphics hardware. An NVIDIA-labelled image includes driver support intended for matching devices. Inspect what the VM exposes and consult the current Pop download notes before picking an image based on the host laptop’s graphics sticker.",
          ["System76 download notes", "NVIDIA image", "virtual GPU"],
          "Record the selected image digest and explain which guest display device determined your choice.",
        ),
        firmware,
        diskMap,
        lesson(
          "clean-layout",
          "Read the clean-install storage plan",
          "The Pop installer’s guided layout can reserve space for a recovery environment as well as the EFI boot files and root filesystem. Encryption introduces another mapping between disk and root. Review the proposed partitions on an empty guest disk and preserve the passphrase separately for a later recovery exercise.",
          ["clean install", "recovery partition", "LUKS"],
          "Sketch the proposed clean-install layout and mark where a recovery session would need the encryption passphrase.",
        ),
        lesson(
          "first-boot",
          "Identify Pop’s installed boot manager",
          "Pop normally uses systemd-boot when installed in UEFI mode and GRUB for legacy BIOS installs. The System76 bootloader repair article has separate procedures for each. Confirm the firmware mode and live loader before interpreting a missing GRUB configuration as a broken Pop installation.",
          ["systemd-boot", "legacy GRUB", "System76 bootloader repair"],
          "Capture the installed loader identity after ejecting the ISO and match it to the appropriate System76 repair section.",
          "bootctl status\nfindmnt /",
        ),
      ),
      stage(
        "Understand Pop graphics and software sources",
        "Trace a graphics symptom from guest hardware through the running driver to package ownership.",
        capstone(
          "pop-os-graphics-inventory",
          "Graphics inventory",
          "Prepare a support-quality graphics inventory for a Pop installation. Show which switching modes the hardware supports and identify the package source of one relevant userspace component.",
          ["system76-power", "PCI devices", "APT policy"],
          ["Identify the exposed GPU", "Record driver binding", "Check switching support and package origin"],
        ),
        gpuBinding,
        lesson(
          "graphics-configuration",
          "Determine whether graphics switching applies",
          "System76’s graphics switching depends on the installed hardware and supported software. Hybrid laptops may offer integrated, NVIDIA and hybrid modes, while a VM often has only one virtual adapter. Check the System76 graphics switching guide before expecting a mode switch to change the renderer.",
          ["system76-power graphics", "hybrid graphics", "supported models"],
          "Report the graphics mode or unsupported result and explain it using the devices visible inside the guest.",
        ),
        kernelPair,
        aptOrigin,
        lesson(
          "pop-archives",
          "Trace a System76 package to its source",
          "Pop uses APT to integrate Ubuntu base packages with packages maintained for Pop hardware and desktop support. An upstream Ubuntu codename alone cannot identify the supplier of an installed build. Read the candidate table for a System76 component before substituting an Ubuntu troubleshooting procedure.",
          ["Pop repositories", "system76-power", "APT priorities"],
          "Compare apt-cache policy for a Pop-specific component and a base utility and record their archive origins.",
          "apt-cache policy system76-power bash",
        ),
      ),
      stage(
        "Maintain Pop’s UEFI kernel entries",
        "Explain how kernelstub connects package updates to bootable systemd-boot entries.",
        capstone(
          "pop-os-boot-entry-map",
          "Boot entry map",
          "Map the default Pop kernel and its fallback entry to their EFI files. Show how to select a known-working entry and confirm the running kernel from the desktop.",
          ["kernelstub", "systemd-boot", "initramfs"],
          ["Inspect kernelstub settings", "Locate loader targets", "Test a one-boot menu selection"],
        ),
        bootEntries,
        lesson(
          "boot-entries",
          "Read kernelstub’s installation state",
          "On UEFI Pop installations kernelstub manages kernel and initramfs copies and boot options on the EFI System Partition. A successful package installation in the root filesystem does not guarantee a successful copy when the ESP was full or unmounted. Compare kernelstub’s reported paths with the active mounts.",
          ["kernelstub -p", "ESP capacity", "Pop kernel copies"],
          "Record kernelstub’s reported kernel and ESP paths and verify the destination has space for another kernel.",
          "sudo kernelstub -p\ndf -h /boot/efi",
        ),
        initrd,
        bootLog,
        lesson(
          "oldkern",
          "Test the old kernel entry",
          "Pop’s kernel maintenance can retain an old kernel entry alongside the current one. That entry provides a useful comparison after a driver regression, but both entries still share the installed root and user files. Use the boot menu on a clone and record the selected release before changing package state.",
          ["Pop_OS-oldkern", "boot menu", "shared root"],
          "List available Pop entries and, when an old kernel is present, boot it once and compare uname with the previous record.",
        ),
      ),
      stage(
        "Recover a Pop workstation",
        "Distinguish recovery media, refresh installation and a supported Pop release upgrade.",
        capstone(
          "pop-os-recovery-handbook",
          "Recovery handbook",
          "Test a Pop workstation recovery procedure against a cloned guest. Document which option preserves personal files, which software needs rebuilding and how to regain a verified boot.",
          ["Pop Recovery", "refresh install", "pop-upgrade"],
          ["Back up a document", "Start recovery and inspect volumes", "Validate a restored workstation"],
        ),
        lesson(
          "recovery-media",
          "Enter Pop Recovery from the boot menu",
          "A guided Pop installation can provide a recovery entry that starts a local live environment. Its version and contents have a lifecycle separate from the installed root. Check the recovery entry against System76’s recovery partition instructions and keep independent live media available for a failed disk.",
          ["Pop Recovery", "systemd-boot menu", "recovery image"],
          "Boot recovery on a clone, identify the installed root without modifying it and record how to return to the desktop.",
        ),
        homeBackup,
        lesson(
          "refresh",
          "Inventory what a refresh must rebuild",
          "The Pop refresh-install option is intended to retain user accounts and home data while rebuilding system software. Additional packages and local system settings may need to be restored afterward. Read the installer’s actual summary on the clone and compare a package inventory and a sample document across the operation.",
          ["refresh install", "APT manual selections", "home data"],
          "Create a refresh checklist from one manual package, a system setting and a user document, then verify each outcome.",
        ),
        lesson(
          "pop-upgrade",
          "Check the Pop release upgrader",
          "Pop manages supported release and recovery updates with its own tooling. The System76 upgrade guide defines eligibility and prerequisites for the installed release. Check the reported release before interpreting upstream Ubuntu release announcements as an available Pop desktop upgrade.",
          ["pop-upgrade", "release check", "System76 upgrade guide"],
          "Record the upgrader’s reported release and compare the next supported step with the System76 guide.",
          "pop-upgrade release check",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Enumerate Pop boot entries", command: "bootctl list" },
      { task: "Check free EFI space on UEFI Pop", command: "df -h /boot/efi" },
      { task: "Inspect graphics mode on supported hardware", command: "system76-power graphics" },
      { task: "Trace System76 package origins", command: "apt-cache policy system76-power" },
      { task: "Check Pop release upgrade availability", command: "pop-upgrade release check" },
      { task: "Map the recovery volume", command: "lsblk -o NAME,LABEL,PARTLABEL,FSTYPE,MOUNTPOINTS" }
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
    ...curriculum(
      stage(
        "Install Fedora Workstation",
        "Boot a verified Workstation live image and account for its UEFI and Btrfs layout.",
        capstone(
          "fedora-workstation-map",
          "Workstation storage map",
          "Install Fedora Workstation in an amd64 UEFI VM. Label the ESP, boot filesystem and root and home subvolumes using evidence from the installed system.",
          ["Anaconda", "Btrfs", "GRUB"],
          ["Check the signed Fedora checksum", "Review automatic storage", "Verify the mounted subvolumes"],
        ),
        lesson(
          "install-media",
          "Select the Workstation live image",
          "Fedora Workstation provides a live GNOME environment and an Anaconda installation workflow. Fedora Server and Atomic desktops lead to different storage and package workflows. Use Fedora’s Workstation installation documentation and the signed CHECKSUM for the chosen architecture to identify the exercise image.",
          ["Workstation Live", "Anaconda", "Fedora CHECKSUM"],
          "Verify the selected Workstation image and identify one way its installed software workflow differs from Silverblue.",
        ),
        firmware,
        diskMap,
        lesson(
          "btrfs-layout",
          "Read the Workstation Btrfs proposal",
          "Automatic Workstation storage typically puts root and home in separate Btrfs subvolumes sharing one filesystem. Their available capacities therefore do not add up like independent partitions. GRUB and the EFI loader use separate boot storage on the usual amd64 UEFI layout, which also needs its own free-space check.",
          ["Btrfs subvolumes", "/boot", "EFI System Partition"],
          "Compare filesystem IDs for root and home and explain which mount can fill independently of their shared pool.",
          "findmnt -T /\nfindmnt -T /home\ndf -h /boot",
        ),
        lesson(
          "first-boot",
          "Read the Workstation identity",
          "The installed Fedora release exposes an edition identifier in os-release and an RPM release package in the local database. After the live ISO is detached, compare these with the root mount and systemd default target. Together they distinguish an installed graphical workstation from the live installer session.",
          ["VARIANT_ID", "fedora-release", "graphical.target"],
          "Record the Workstation variant and target, then verify that the same user account survives a disk-only restart.",
          "cat /etc/os-release\nrpm -q fedora-release-workstation\nsystemctl get-default",
        ),
      ),
      stage(
        "Read Fedora package transactions",
        "Explain how a Fedora RPM reaches updates and how DNF records its installation.",
        capstone(
          "fedora-rpm-inventory",
          "RPM inventory",
          "Trace a Workstation executable from its RPM header through a DNF repository to its Fedora update record. Record the exact build so another user can check the same change.",
          ["RPM", "DNF history", "Bodhi"],
          ["Resolve file ownership", "Inspect enabled repositories", "Find the corresponding Fedora update"],
        ),
        rpmOwner,
        dnfRepos,
        lesson(
          "rpm-transactions",
          "Inspect DNF transaction history",
          "DNF groups related package operations into a transaction. A user-requested application can bring dependencies, replacements and scriptlets in the same operation. Match the transaction details to current RPM headers before assuming that undoing the transaction would also undo application data migrations.",
          ["dnf history", "transaction ID", "scriptlets"],
          "Choose a recorded transaction and name one package action and one state change outside DNF’s rollback scope.",
          "dnf history list",
        ),
        rpmVerify,
        lesson(
          "bodhi",
          "Follow a Fedora update through Bodhi",
          "Fedora maintainers submit built packages to Bodhi for update testing and publication. A successful Koji build can exist before a normal Workstation receives the update. Compare the exact name-version-release in the update with the installed package and check the release branch and update status.",
          ["Bodhi", "Koji", "updates-testing"],
          "Find a Bodhi update for one installed component and identify its Fedora release, build and publication status.",
        ),
      ),
      stage(
        "Diagnose SELinux service access",
        "Explain a local service denial using process context, path labels and an audit record.",
        capstone(
          "fedora-label-review",
          "Label review",
          "Diagnose a local web-content label mismatch on a disposable Fedora guest. Restore the intended mapping and demonstrate an HTTP read while SELinux stays enforcing.",
          ["SELinux types", "audit records", "restorecon"],
          ["Inspect expected and actual types", "Correlate the service request with an AVC", "Restore and repeat the request"],
        ),
        selinuxLabel,
        selinuxRestore,
        units,
        lesson(
          "avc",
          "Read an access vector cache denial",
          "An SELinux AVC record identifies the source context, target context, object class and denied permission. Collect a timestamp from a local test request so unrelated service denials do not dominate the diagnosis. Use Fedora’s SELinux troubleshooting documentation to distinguish an incorrect label from an intended policy boundary.",
          ["ausearch -m AVC", "source and target contexts", "object class"],
          "Find an AVC in the training guest or parse one from Fedora documentation and annotate the attempted access.",
          "sudo ausearch -m AVC -ts recent",
        ),
        lesson(
          "booleans",
          "Inspect policy switches before changing them",
          "SELinux booleans express supported policy variations without writing a local policy module. A web server reading static files and one making outbound connections exercise different permissions. Record the current boolean state and identify the documented capability it controls before attributing a denial to that setting.",
          ["getsebool", "httpd policy", "persistent booleans"],
          "Choose an httpd boolean and describe a workload that would need it, using the locally installed policy documentation.",
          "getsebool -a | grep '^httpd_' | head",
        ),
      ),
      stage(
        "Move Workstation between Fedora releases",
        "Prepare and validate an offline DNF release upgrade on a Workstation clone.",
        capstone(
          "fedora-workstation-transition",
          "Workstation transition",
          "Stage a supported Fedora release upgrade on a clone using the DNF instructions for its version. Check the new kernel, graphical login and a local service after the offline transaction.",
          ["system-upgrade", "BLS entries", "RPM configuration"],
          ["Check release eligibility and repositories", "Record the offline transaction", "Test the desktop and previous boot entry"],
        ),
        lesson(
          "release-upgrades",
          "Match the upgrade procedure to DNF’s generation",
          "Fedora’s Quick Docs describe downloading a system-upgrade transaction for a target release and applying it during an offline reboot. DNF4 plugin commands and DNF5 offline controls differ. Identify the installed DNF generation and supported release distance before choosing the matching reboot procedure.",
          ["Fedora Quick Docs", "system-upgrade download", "offline transaction"],
          "Record the DNF generation and copy the matching staging and reboot sequence into a clone-specific rehearsal plan.",
          "dnf --version\ncat /etc/fedora-release",
        ),
        lesson(
          "upgrade-metadata",
          "Check release-specific repository availability",
          "A third-party repository may support the running Fedora release before it publishes metadata for the next one. An offline transaction cannot resolve a layered set of dependencies against a missing target repository. Record enabled repository IDs and check target support before deciding whether to remove or replace a package on the clone.",
          ["target releasever", "repository metadata", "DNF dependency solver"],
          "Trace a third-party package to its repository and check target availability, or document an official-only upgrade baseline.",
        ),
        rpmConfigs,
        bls,
        restoreTest,
      ),
    ),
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
      { task: "Inspect Workstation release identity", command: "rpm -q fedora-release-workstation" },
      { task: "Read DNF transaction history", command: "dnf history list" },
      { task: "Inspect recent SELinux denials", command: "sudo ausearch -m AVC -ts recent" },
      { task: "Check expected log-directory context", command: "matchpathcon /var/log" },
      { task: "Review bootable kernel records", command: "sudo grubby --info=ALL" },
      { task: "Identify the DNF generation", command: "dnf --version" }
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
    ...curriculum(
      stage(
        "Install one Enterprise Linux vendor build",
        "Choose a vendor and major version, then verify registration, storage and package identity.",
        capstone(
          "enterprise-linux-install-receipt",
          "Vendor installation receipt",
          "Install a minimal RHEL, Rocky Linux or AlmaLinux guest using that vendor’s installation guide. Prove the origin of its base software and identify the loader used on amd64 UEFI.",
          ["Anaconda", "vendor identity", "GRUB"],
          ["Choose the vendor and ISO kind", "Record install source and disk proposal", "Check release RPM and repositories"],
        ),
        lesson(
          "install-media",
          "Choose a vendor and an installation source",
          "RHEL, Rocky Linux and AlmaLinux publish separate installation media, signing keys and repositories. A boot ISO expects an accessible installation tree while a fuller DVD can provide a local package source. Match the major release and architecture to the selected vendor’s installation guide before starting Anaconda.",
          ["boot ISO", "DVD installation tree", "vendor signing keys"],
          "Choose a minimal environment and identify how Anaconda will obtain its packages if the guest has no network.",
        ),
        diskMap,
        firmware,
        bls,
        lesson(
          "first-boot",
          "Identify the release RPM",
          "The release file supplies a familiar Enterprise Linux version string, but the owning release RPM identifies which vendor packaged it. RHEL content access may depend on registration or a cloud-provided repository, while Rocky and Alma use their own repository definitions. Record the actual enabled sources after the first boot.",
          ["redhat-release", "release RPM", "CDN and cloud repositories"],
          "Capture the release-file owner and enabled repositories for this guest and identify the correct vendor support documentation.",
          "cat /etc/redhat-release\nrpm -qf /etc/redhat-release\ndnf repolist",
        ),
      ),
      stage(
        "Choose BaseOS and application content",
        "Explain how the chosen vendor supplies runtime packages and optional build dependencies.",
        capstone(
          "enterprise-linux-repository-comparison",
          "Repository comparison",
          "Map one operating-system package and one application to the repositories supplied by your chosen Enterprise Linux vendor. Explain the equivalent role of the build repository on another vendor.",
          ["BaseOS", "AppStream", "CodeReady Builder and CRB"],
          ["Capture repository IDs", "Trace two package candidates", "Compare the vendors’ build-content instructions"],
        ),
        lesson(
          "vendor-repositories",
          "Read BaseOS and AppStream together",
          "Enterprise Linux separates core operating-system components from application content while resolving dependencies across both repositories. The repository IDs vary by vendor, architecture and major release. Diagnose a missing dependency by checking the entire matching repository set before introducing an unrelated distribution’s RPM.",
          ["BaseOS", "AppStream", "releasever"],
          "Trace bash and one application to their candidate repositories and match both to the guest’s vendor and major version.",
        ),
        dnfRepos,
        rpmOwner,
        lesson(
          "builder-content",
          "Locate the matching builder repository",
          "Development headers and less common build dependencies may be published in CodeReady Linux Builder on RHEL or a corresponding CRB repository on community distributions. Repository names vary across major versions. Use vendor documentation and the disabled repository list before planning a source build.",
          ["CodeReady Linux Builder", "CRB", "development headers"],
          "Find the vendor’s builder repository ID for the installed release and record whether the guest currently enables it.",
          "dnf repolist --all",
        ),
        rpmVerify,
      ),
      stage(
        "Verify a confined enterprise service",
        "Test service startup, SELinux labels and listening scope as distinct acceptance conditions.",
        capstone(
          "enterprise-linux-service-policy-record",
          "Service policy record",
          "Build a service acceptance record for a local test page on Enterprise Linux. Document the owning RPM, systemd unit and persistent SELinux context needed to serve it after reboot.",
          ["systemd", "SELinux", "RPM ownership"],
          ["Identify the service unit", "Verify policy and listener", "Repeat the local read after reboot"],
        ),
        lesson(
          "service-policy",
          "Locate vendor service defaults",
          "Enterprise Linux ships vendor units under /usr/lib/systemd/system and supports administrator drop-ins under /etc/systemd/system. An edit to a packaged unit can disappear during an RPM update. Inspect the merged unit and its owner before selecting a drop-in for a local service requirement.",
          ["vendor unit", "systemctl cat", "drop-in directory"],
          "Choose an installed service and identify its packaged unit, effective settings and any administrator drop-ins.",
          "systemctl cat systemd-logind.service",
        ),
        units,
        selinuxLabel,
        selinuxRestore,
        lesson(
          "firewall-zone",
          "Match a listener to a firewalld zone",
          "A successful local service probe confirms that a process accepts requests locally. Reaching it through a guest interface also depends on its bind address and the firewalld zone assigned to that interface. Inspect runtime and permanent zone settings separately when a rule works until the next reboot.",
          ["firewall-cmd --get-active-zones", "bind address", "runtime and permanent rules"],
          "Compare the zone on the guest NIC with a local service’s listening address and predict which requests can reach it.",
          "ss -lnt\nsudo firewall-cmd --get-active-zones",
        ),
      ),
      stage(
        "Repeat an Enterprise Linux installation",
        "Validate an unattended build across vendor-specific installation trees and content sources.",
        capstone(
          "enterprise-linux-enterprise-build-comparison",
          "Enterprise build comparison",
          "Rebuild a minimal Enterprise Linux VM from a reviewed Kickstart. Compare its RPM manifest and service policy with the reference guest and explain vendor-specific substitutions.",
          ["Kickstart", "RPM manifests", "release lifecycle"],
          ["Review the installation recipe", "Rebuild on a blank disk", "Diff package and service evidence"],
        ),
        lesson(
          "fleet-installation",
          "Recover the Anaconda recipe",
          "Anaconda normally saves a record of the installation as /root/anaconda-ks.cfg. The file is a starting point for a repeatable build and can include password hashes and machine-specific storage choices. Read it locally and remove credentials and installation-specific identifiers before sharing a reusable recipe.",
          ["anaconda-ks.cfg", "installation tree", "credential handling"],
          "Identify the package environment, source and storage directives in the guest’s saved Kickstart without copying credentials.",
          "# Show section headers only. Credentials can appear elsewhere in this file.\nsudo awk '/^%(packages|pre|post|end)( |$)/ {print NR, $1}' /root/anaconda-ks.cfg",
        ),
        kickstart,
        rpmManifest,
        lesson(
          "major-transition",
          "Check vendor-specific major upgrade support",
          "An Enterprise Linux point update and an in-place major upgrade have different support conditions. RHEL documents supported Leapp paths, while community vendors publish their own migration tooling and matrices. Match both endpoints, architecture and repositories before interpreting a preupgrade report or accepting a migration plan.",
          ["Leapp preupgrade", "vendor support matrix", "upgrade inhibitors"],
          "Use the selected vendor’s guide to identify a supported source-target pair and one inhibitor requiring operator action.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "List optional builder repositories", command: "dnf repolist --all" },
      { task: "Inspect enabled service units", command: "systemctl list-unit-files --type=service --state=enabled" },
      { task: "Preview file-context correction", command: "restorecon -nv /var/log" },
      { task: "Check HTTP service configuration ownership", command: "rpm -qc httpd" },
      { task: "Check whether Anaconda saved its recipe", command: "sudo ls -l /root/anaconda-ks.cfg" },
      { task: "Inspect alternate kernel entries", command: "sudo grubby --info=ALL" }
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
    ...curriculum(
      stage(
        "Install a CentOS Stream test system",
        "Identify the Stream major branch and prove which compose and repositories supplied a guest.",
        capstone(
          "centos-stream-compose-receipt",
          "Compose receipt",
          "Install CentOS Stream on an amd64 UEFI guest and record the media identity and enabled repository set. Make the record precise enough to distinguish a later compose of the same stream.",
          ["compose", "Anaconda", "GRUB"],
          ["Verify the image digest", "Capture the installation source", "Identify the release package after boot"],
        ),
        lesson(
          "install-media",
          "Choose a Stream compose",
          "A CentOS Stream major version identifies an ongoing development branch for the corresponding RHEL major release. Installation images are produced from changing content, so the major number alone cannot reconstruct the input. Keep the compose filename and checksum with the installation notes from the CentOS project.",
          ["CentOS Stream downloads", "compose date", "major branch"],
          "Record the exact ISO and its published digest and explain why a newer download from the same major branch may differ.",
        ),
        firmware,
        diskMap,
        bls,
        lesson(
          "first-boot",
          "Identify the installed Stream branch",
          "After Anaconda finishes, the release package and repository definitions establish which Stream branch supplies updates. An old image can boot successfully while its first DNF transaction proposes many replacements. Capture the installed baseline before refreshing packages so the original compose remains comparable.",
          ["centos-stream-release", "centos-stream-repos", "systemd target"],
          "Capture the release and repository RPM versions on the first disk boot and label the initial systemd target.",
          "rpm -q centos-stream-release centos-stream-repos\nsystemctl get-default",
        ),
      ),
      stage(
        "Follow a build into CentOS Stream",
        "Distinguish a source change, a successful build and a package available from a compose.",
        capstone(
          "centos-stream-build-ledger",
          "Build ledger",
          "Trace one CentOS Stream RPM from the installed NEVRA back to a source change. Record the build and repository evidence needed to tell a pending change from published content.",
          ["dist-git", "Koji", "DNF metadata"],
          ["Record the exact NEVRA", "Find the matching build", "Check availability in Stream metadata"],
        ),
        lesson(
          "stream-lineage",
          "Place Stream in the RHEL development sequence",
          "CentOS Stream delivers work intended for a forthcoming RHEL minor release within a major branch. A particular package build can reach Stream independently of the date of a numbered RHEL release. Use the CentOS contributors’ documentation to trace the build pipeline before drawing timing conclusions from a release suffix.",
          ["RHEL minor development", "Stream dist-git", "compose"],
          "Diagram the path from a Stream merge request to a consumable RPM and mark which step the installed header can prove.",
        ),
        rpmOwner,
        dnfRepos,
        rpmManifest,
        lesson(
          "source-tag",
          "Read the source RPM reference",
          "A binary RPM carries the name of the source RPM used to produce it. Several binary subpackages can point back to one source build, so the binary name alone can lead to the wrong dist-git search. Match the full source version and release before inspecting patches or their merge requests.",
          ["SOURCERPM", "subpackage", "dist-git branch"],
          "Find the source RPM for two installed binaries and identify whether they came from the same source build.",
          "rpm -q --qf '%{SOURCERPM}\\n' bash rpm",
        ),
      ),
      stage(
        "Qualify changes ahead of deployment",
        "Design a repeatable service test that distinguishes a Stream update from guest configuration drift.",
        capstone(
          "centos-stream-compatibility-gate",
          "Compatibility gate",
          "Build a local compatibility test for a service running on CentOS Stream. Repeat it across a DNF transaction and identify the exact changed packages when the result differs.",
          ["service fixtures", "DNF transaction", "boot IDs"],
          ["Freeze test inputs", "Capture before and after builds", "Classify response and journal differences"],
        ),
        lesson(
          "compatibility-testing",
          "Freeze a baseline before updating Stream",
          "Two fresh Stream guests installed days apart may already start with different builds. Clone one powered-off baseline and refresh only the candidate to make a package comparison meaningful. Preserve the fixture and expected output outside both guests so a regression cannot overwrite its own reference.",
          ["clone baseline", "Stream compose", "candidate manifest"],
          "Create reference and candidate guests from one install and prove their RPM manifests agree before changing the candidate.",
        ),
        serviceProbe,
        rpmConfigs,
        bootCompare,
        bootLog,
      ),
      stage(
        "Prepare a CentOS maintainer handoff",
        "Turn a Stream compatibility change into a scoped, reproducible package report.",
        capstone(
          "centos-stream-maintainer-handoff",
          "Maintainer handoff",
          "Draft a CentOS Stream report for a local package behaviour change. Include the first differing build, reproduction on a clean guest and a linkable source or build identifier.",
          ["NEVRA comparison", "clean reproduction", "CentOS contribution workflow"],
          ["Bound the change to two builds", "Reduce the local fixture", "Identify the owning package and tracker"],
        ),
        lesson(
          "upstream-feedback",
          "Locate the package’s contribution workflow",
          "CentOS Stream components have source projects and documented contribution routes. A report against a downstream rebuild may involve different patches or configuration. Start with the CentOS contributors’ guide and the source RPM from the clean reproducer before choosing a tracker or drafting a proposed fix.",
          ["CentOS contributors’ guide", "source project", "merge request"],
          "Draft a report header containing Stream major, architecture, source package and the tracker indicated by the package project.",
        ),
        rpmVerify,
        kickstart,
        lesson(
          "bound-build",
          "Bound the first observed difference",
          "A whole Stream transaction can change several linked libraries together. Comparing only the application version may miss the build that altered behaviour. Retain two coherent package sets and compare their manifests, configuration files and service output before assigning the regression to a particular source component.",
          ["coherent compose", "library dependency", "first affected build"],
          "Reduce the list of suspected builds using the service’s RPM dependencies and record one remaining uncertainty.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Identify Stream repository definitions", command: "rpm -q centos-stream-repos" },
      { task: "Trace a library to its source build", command: "rpm -q --qf '%{SOURCERPM}\\n' glibc" },
      { task: "Check installed package verification", command: "rpm -V bash" },
      { task: "List previous boot IDs", command: "journalctl --list-boots" },
      { task: "List the affected package’s configuration", command: "rpm -qc setup" },
      { task: "Check the current kernel arguments", command: "cat /proc/cmdline" }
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
    ...curriculum(
      stage(
        "Build an Arch system from the live ISO",
        "Follow the ArchWiki Installation guide from a UEFI shell to a bootable base guest.",
        capstone(
          "arch-first-install",
          "Arch installation notebook",
          "Install Arch on a blank UEFI virtual disk using the ArchWiki Installation guide. Record the mount tree, selected kernel, initramfs tool and bootloader so the install can be reconstructed.",
          ["pacstrap", "genfstab", "arch-chroot"],
          ["Verify ISO and mount the target", "Install and configure the base", "Boot the disk and verify networking"],
        ),
        lesson(
          "install-media",
          "Start at the ArchWiki Installation guide",
          "The official Arch ISO starts a live administrative environment for building a system under /mnt. Its configured network and installed utilities belong to the live image. Verify the detached ISO signature, check firmware mode and test DNS before attempting to fetch packages into the empty target.",
          ["ArchWiki Installation guide", "ISO signature", "archiso"],
          "Record the verified image and use the live shell to identify the target disk, clock state and active network link.",
        ),
        diskMap,
        lesson(
          "pacstrap",
          "Install the base into mounted filesystems",
          "Mount the future root under /mnt and mount the FAT ESP at the location expected by your chosen loader. pacstrap installs base, a selected kernel and any needed firmware into that tree. A misplaced ESP can send kernel or loader files to a directory later hidden by the real partition.",
          ["pacstrap -K", "base and linux", "ESP mountpoint"],
          "Review findmnt -R /mnt before pacstrap and explain where the kernel and EFI executable will reside.",
          "# In archiso, after checking all intended mounts under /mnt:\nfindmnt -R /mnt\n# For this example choose the stock kernel and ext4 root.\npacstrap -K /mnt base linux linux-firmware e2fsprogs networkmanager\ngenfstab -U /mnt",
        ),
        lesson(
          "chroot",
          "Configure the system inside arch-chroot",
          "genfstab derives persistent mounts from the mounted target, so appending its output twice creates duplicate entries. Inside arch-chroot configure time, locale, hostname, accounts and a network service that exists in the target. The live ISO’s working network does not guarantee networking after the first reboot.",
          ["genfstab -U", "arch-chroot", "systemd network service"],
          "Compare generated fstab entries with the mount tree and record which installed unit will manage networking after reboot.",
        ),
        lesson(
          "first-boot",
          "Choose and test an Arch bootloader",
          "A manual Arch installation has no mandatory bootloader selection. For this UEFI exercise choose systemd-boot and follow its ArchWiki page to create a working kernel entry, or document a GRUB installation and generated menu. Confirm the initramfs and root identifier before unmounting the target and restarting.",
          ["systemd-boot", "GRUB", "root UUID"],
          "Cold boot without archiso and trace the selected entry through the running kernel to the installed root.",
          "cat /proc/cmdline\nfindmnt /\nuname -r",
        ),
      ),
      stage(
        "Maintain a coherent Arch system",
        "Use Arch News and pacman records to review complete upgrades and local exceptions.",
        capstone(
          "arch-maintenance-journal",
          "Maintenance journal",
          "Document an Arch update from the applicable Arch News announcement through pacman hooks and configuration merges. Verify one installed file and one service after reboot.",
          ["Arch News", "pacman", "pacnew"],
          ["Review intervention notices", "Capture package and hook changes", "Verify the booted result"],
        ),
        pacmanFull,
        pacmanFiles,
        pacmanConfig,
        pacmanForeign,
        pacmanLog,
      ),
      stage(
        "Build and inspect an Arch package",
        "Produce a reviewed PKGBUILD that installs cleanly and has a traceable dependency set.",
        capstone(
          "arch-local-package",
          "Local Arch package",
          "Build an original package for a small local utility and test it on a clean Arch guest. Document how its files, dependencies and upgrade revision appear to pacman.",
          ["makepkg", "PKGBUILD", "clean chroot"],
          ["Stage files under pkgdir", "Inspect archive metadata", "Test install and replacement"],
        ),
        pkgbuild,
        lesson(
          "package-version",
          "Separate pkgver and pkgrel",
          "Arch distinguishes the upstream program version from the packaging revision. A packaging fix for unchanged upstream code can therefore produce a higher pkgrel without inventing a new program version. Compare candidate version strings with vercmp before testing whether pacman treats a rebuilt archive as an upgrade.",
          ["pkgver", "pkgrel", "vercmp"],
          "Repair one file mode in your local package and demonstrate that the corrected build sorts after the initial revision.",
          "vercmp 1.0-2 1.0-1",
        ),
        lesson(
          "clean-chroot",
          "Detect undeclared build dependencies",
          "A build that succeeds on a developer workstation may silently use a compiler helper or header installed for another project. Arch devtools provides clean chroot builds with controlled package inputs. Use the ArchWiki clean chroot instructions and distinguish tools needed to compile from libraries needed when the program runs.",
          ["devtools", "makedepends", "depends"],
          "Build a small package in a clean Arch chroot, record its inputs and verify the installed result on a separate guest.",
        ),
        archRepos,
        lesson(
          "pkg-archive",
          "Inspect an archive before installation",
          "An Arch package archive contains the staged filesystem tree plus metadata describing dependencies and build settings. pacman can query an archive directly, even when the package has never been installed. Check paths and ownership expectations first so an unintended prefix is caught in the artifact review.",
          ["pacman -Qip", "pacman -Qlp", ".PKGINFO"],
          "Inspect your built archive and demonstrate that every installed path belongs under the prefix specified by the PKGBUILD.",
        ),
      ),
      stage(
        "Recover a rolling Arch guest",
        "Diagnose a boot regression from archiso and restore a coherent kernel and loader setup.",
        capstone(
          "arch-boot-recovery-map",
          "Boot recovery map",
          "Use archiso to inspect a clone whose boot configuration points to the wrong test entry. Restore the intended entry and verify the root identifier and kernel modules after reboot.",
          ["arch-chroot", "initramfs", "boot entries"],
          ["Locate and mount the actual filesystems", "Compare loader and kernel evidence", "Boot and verify the repaired clone"],
        ),
        lesson(
          "boot-recovery",
          "Re-enter the installed Arch system",
          "arch-chroot runs commands with the installed tree as root while the rescue ISO still supplies the running kernel. Mount the real root and its boot filesystems in their original positions first. Otherwise regenerating an initramfs can produce a correct image in a directory that the firmware path never reads.",
          ["archiso", "arch-chroot /mnt", "nested boot mounts"],
          "Use archiso on a clone to reconstruct its mount tree and compare the rescue kernel with the installed kernel packages.",
        ),
        initrd,
        kernelEntries,
        bootCompare,
        restoreTest,
      ),
    ),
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
      { task: "Inspect repository order", command: "pacman-conf --repo-list" },
      { task: "Find unresolved package configuration merges", command: "find /etc -name '*.pacnew' 2>/dev/null" },
      { task: "Check local package files", command: "pacman -Qk pacman" },
      { task: "Read upgrade and hook history", command: "tail -60 /var/log/pacman.log" },
      { task: "Inspect a mounted installation target", command: "findmnt -R /mnt" },
      { task: "Compare Arch packaging revisions", command: "vercmp 1.0-2 1.0-1" }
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
    ...curriculum(
      stage(
        "Install EndeavourOS from the live desktop",
        "Distinguish online installation choices and trace the selected EndeavourOS boot path.",
        capstone(
          "endeavouros-install-notes",
          "EndeavourOS install notes",
          "Install an EndeavourOS desktop in a UEFI VM. Record the Calamares mode, desktop, boot manager and package sources so the same choices can be tested with a later ISO.",
          ["Calamares", "online installation", "systemd-boot"],
          ["Verify the release ISO", "Record installer choices", "Check the loader from disk"],
        ),
        lesson(
          "install-media",
          "Choose an installation mode in Welcome",
          "The EndeavourOS live desktop launches Calamares through the Welcome application. Online installation draws from current mirrors and offers desktop selections that depend on the release image. Read that ISO’s release notes before assuming an offline fallback contains the same desktop or current package versions.",
          ["Welcome", "Calamares", "EndeavourOS release notes"],
          "Record which choices the live installer offers and explain what happens to your chosen path if a package mirror is unavailable.",
        ),
        firmware,
        diskMap,
        lesson(
          "loader-choice",
          "Record the installer’s loader choice",
          "EndeavourOS offers systemd-boot on UEFI systems alongside a GRUB path. The two setups differ in where kernel entries are generated and how a kernel command line becomes persistent. Choose the systemd-boot path for this exercise and note its proposed boot partition mount before committing storage.",
          ["systemd-boot", "GRUB option", "EFI mount"],
          "Use the EndeavourOS Discovery boot guide to annotate the ESP mount and loader shown by Calamares.",
        ),
        lesson(
          "first-boot",
          "Inspect a freshly installed EndeavourOS desktop",
          "The live image can lag behind the package versions selected by an online install. Read the installed system identity and pacman repository order after ejecting the ISO. The EndeavourOS tooling comes from its own repository while much of the desktop comes from Arch repositories.",
          ["endeavouros repository", "Arch repositories", "systemd default target"],
          "Identify the origin of eos-hooks and a base package and capture the default boot target from the installed guest.",
          "pacman -Si eos-hooks bash\nsystemctl get-default",
        ),
      ),
      stage(
        "Separate EndeavourOS and Arch mirror decisions",
        "Locate the correct repository and mirror list when an EndeavourOS update stalls.",
        capstone(
          "endeavouros-mirror-notebook",
          "Mirror notebook",
          "Trace an EndeavourOS tool and an Arch base package to their respective mirror configurations. Diagnose a simulated stale-list report without mixing partial upgrades into the test.",
          ["eos-rankmirrors", "pacman.conf", "Arch mirrorlist"],
          ["Trace both Include directives", "Record two candidate origins", "Explain a coherent retry"],
        ),
        lesson(
          "repository-layers",
          "Follow the two mirror lists",
          "EndeavourOS and Arch publish distinct repositories. Refreshing Arch mirrors can leave the EndeavourOS mirror list untouched and vice versa. Trace each Include in pacman.conf and consult Discovery’s mirror guidance to choose the right list before blaming an apparently fast mirror for a missing overlay package.",
          ["endeavouros-mirrorlist", "Arch mirrorlist", "eos-rankmirrors"],
          "Identify the actual paths included for each repository and compare the hostnames that would serve one package from each.",
          "pacman-conf --repo-list\nls /etc/pacman.d/*mirrorlist*",
        ),
        archRepos,
        pacmanFiles,
        pacmanFull,
        pacmanForeign,
      ),
      stage(
        "Maintain systemd-boot on EndeavourOS",
        "Trace kernel-install and dracut output for an EndeavourOS UEFI installation.",
        capstone(
          "endeavouros-fallback-kernel",
          "Fallback kernel",
          "Add a supported alternate kernel to a cloned EndeavourOS guest. Trace its generated boot entry and demonstrate a disk-only boot into both available kernel releases.",
          ["kernel-install", "dracut", "bootctl"],
          ["Record active entry", "Inspect alternate kernel artifacts", "Boot and identify both kernels"],
        ),
        kernelEntries,
        bootEntries,
        lesson(
          "eos-kernel-install",
          "Trace EndeavourOS kernel-install integration",
          "The EndeavourOS systemd-boot setup uses kernel-install integration to maintain loader entries and initramfs artifacts. Its documented reinstall-kernels helper reapplies the configured installation steps. Check the ESP mount and available space before rebuilding, since kernel files under the root alone cannot satisfy a loader entry.",
          ["reinstall-kernels", "kernel-install", "dracut"],
          "Use Discovery’s systemd-boot guide to trace one installed kernel from its module directory to its generated entry.",
        ),
        initrd,
        lesson(
          "eos-cmdline",
          "Locate persistent kernel arguments",
          "In the EndeavourOS systemd-boot workflow /etc/kernel/cmdline supplies arguments used when kernel entries are generated. Editing just a generated entry can lose the change at the next kernel installation. Compare the source, the entry and the running command line to find out which stage has incorporated a change.",
          ["/etc/kernel/cmdline", "loader entry options", "/proc/cmdline"],
          "Identify one shared option in all three locations and explain when a changed source option becomes effective.",
          "cat /etc/kernel/cmdline\nbootctl list\ncat /proc/cmdline",
        ),
      ),
      stage(
        "Rehearse EndeavourOS rolling maintenance",
        "Review both projects’ notices and verify EndeavourOS boot hooks across a complete upgrade.",
        capstone(
          "endeavouros-update-rehearsal",
          "Update rehearsal",
          "Upgrade a clone after reviewing EndeavourOS announcements and Arch News. Verify the generated kernel entry, a desktop login and the recovery procedure against the recorded baseline.",
          ["release announcements", "pacman hooks", "boot recovery"],
          ["Capture both repository sets", "Review logs and config merges", "Cold boot the upgraded desktop"],
        ),
        lesson(
          "rolling-maintenance",
          "Read EndeavourOS migration notices",
          "EndeavourOS ISO releases describe installer defaults that need not migrate existing systems. A machine originally installed with GRUB may still use it after current images favour another path. Separate notices for existing installations from new ISO features before applying any change to boot or mirror tooling.",
          ["EndeavourOS announcements", "ISO defaults", "existing installations"],
          "Find one release announcement and classify its installer changes separately from actions an existing user must take.",
        ),
        pacmanLog,
        pacmanConfig,
        bootCompare,
        restoreTest,
      ),
    ),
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
      { task: "Compare EndeavourOS and Arch package origins", command: "pacman -Si eos-hooks bash" },
      { task: "List active repositories in order", command: "pacman-conf --repo-list" },
      { task: "Inspect generated EFI entries", command: "bootctl list" },
      { task: "Read the kernel-install command-line source", command: "cat /etc/kernel/cmdline" },
      { task: "Read running kernel arguments", command: "cat /proc/cmdline" },
      { task: "Inspect kernel installation hooks", command: "tail -60 /var/log/pacman.log" }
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
    ...curriculum(
      stage(
        "Install for the CPU the guest exposes",
        "Select CachyOS media and trace the installer’s ISA, kernel and boot-manager choices.",
        capstone(
          "cachyos-install-receipt",
          "CachyOS hardware receipt",
          "Build an amd64 CachyOS desktop guest and document its exposed CPU features, selected repositories and installed boot manager. Compare these observations with the CachyOS installation wiki.",
          ["Calamares", "CPU flags", "EFI loader"],
          ["Verify the ISO", "Capture virtual CPU features", "Match installer choices to disk artifacts"],
        ),
        lesson(
          "install-media",
          "Inspect the virtual CPU before installation",
          "CachyOS offers packages built for different x86-64 feature levels. A hypervisor may hide host features to support migration, so a capable physical CPU can still expose a smaller instruction set inside a guest. Consult the CachyOS desktop installation guide and examine CPU flags in the live image.",
          ["CachyOS Wiki", "x86-64 ISA levels", "virtual CPU model"],
          "Record the VM CPU model and the flags visible in the installer, then compare them with the repository requirements.",
          "lscpu",
        ),
        firmware,
        diskMap,
        lesson(
          "boot-manager",
          "Follow CachyOS boot-manager integration",
          "CachyOS documents separate workflows for Limine, GRUB, rEFInd and systemd-boot. The installer choices depend on firmware mode and the release image. Record the highlighted default and choose Limine for this exercise where offered, then locate the hook that maintains its generated kernel entries.",
          ["CachyOS Offered Boot Managers", "Limine", "limine-entry-tool"],
          "Record the offered default and selected loader and match its documented boot partition requirements to the storage plan.",
        ),
        lesson(
          "first-boot",
          "Identify the installed CachyOS kernel",
          "CachyOS kernel builds and repository variants can change independently of the desktop environment. After booting from disk compare the running release with the installed kernel packages and the enabled repository order. This establishes an actual baseline for later optimisation experiments.",
          ["linux-cachyos", "pacman-conf", "systemd target"],
          "Capture the kernel release, repository order and systemd target from the disk-installed guest.",
          "uname -r\npacman-conf --repo-list\nsystemctl get-default",
        ),
      ),
      stage(
        "Audit the optimised repositories",
        "Match a package candidate to CachyOS repository priority and guest ISA support.",
        capstone(
          "cachyos-isa-inventory",
          "ISA inventory",
          "Audit a CachyOS guest for compatibility with a second virtual CPU model. Identify which optimised repository supplies a sample package and what evidence would justify moving the disk.",
          ["x86-64 levels", "repository priority", "CPU model"],
          ["Capture flags and repo order", "Trace an installed executable", "Document destination requirements"],
        ),
        lesson(
          "cpu-repositories",
          "Match ISA tiers to package origins",
          "The architecture field on a pacman package may say x86_64 even when its repository targets a higher microarchitecture level. Compare the repository name and CachyOS’s documented CPU requirements with guest-visible flags. Copying the disk to an older CPU can otherwise fail before a desktop starts.",
          ["x86-64-v3", "x86-64-v4", "repository selection"],
          "Choose a CachyOS candidate, find its originating repository and list one feature required by that tier.",
          "pacman -Si linux-cachyos\nlscpu",
        ),
        archRepos,
        pacmanFiles,
        pacmanForeign,
        pacmanFull,
      ),
      stage(
        "Compare CachyOS kernel variants",
        "Maintain a working comparison kernel and verify which scheduler configuration really booted.",
        capstone(
          "cachyos-kernel-comparison-kit",
          "Kernel comparison kit",
          "Prepare two bootable kernel configurations on a CachyOS clone. Record their package names, arguments and observed scheduling settings before timing any workload.",
          ["CachyOS Kernel Manager", "boot hooks", "kernel arguments"],
          ["Select two supported builds", "Verify both loader entries", "Capture runtime evidence"],
        ),
        lesson(
          "kernel-variants",
          "Read the kernel variant description",
          "CachyOS Kernel Manager exposes builds with differing patches, scheduling choices or tuning goals. A package name describes the intended build, while the active scheduler may also depend on runtime settings. Read the variant description in the CachyOS Wiki and state a testable prediction for a specific local workload.",
          ["CachyOS Kernel Manager", "kernel patches", "scheduler selection"],
          "Choose a baseline and one alternative and record the build difference that your proposed experiment actually tests.",
        ),
        kernelEntries,
        pacmanLog,
        kernelPair,
        lesson(
          "limine-hooks",
          "Trace a Limine command-line change",
          "When CachyOS manages Limine entries, the documented configuration under /etc/default/limine can feed a generated limine.conf. A hand edit to the generated entry may disappear after a kernel hook. Compare the source arguments with the booted command line before treating a benchmark as a test of that setting.",
          ["limine-mkinitcpio", "/etc/default/limine", "kernel command line"],
          "On the Limine guest trace one option from its configured source into the running kernel and locate the generating hook.",
        ),
      ),
      stage(
        "Measure responsiveness on CachyOS",
        "Separate latency, throughput and measurement noise in a controlled kernel comparison.",
        capstone(
          "cachyos-latency-notebook",
          "Latency notebook",
          "Compare two CachyOS kernels with a fixed local workload and a foreground latency probe. Publish raw observations and describe the limits imposed by the VM scheduler.",
          ["trial design", "kernel identification", "latency distribution"],
          ["Define the workload and metric", "Alternate kernels and retain raw trials", "Explain variability and throughput cost"],
        ),
        lesson(
          "workload-measurement",
          "Choose a latency metric before tuning",
          "A faster batch completion time does not establish that interactive tasks wake sooner under contention. Define an observable latency such as wake-up delay as well as total throughput. Record the CachyOS kernel package and runtime settings with every sample to make a negative or noisy result interpretable.",
          ["wake-up latency", "throughput", "scheduler contention"],
          "Specify a foreground timing probe and a repeatable background job, then write down the units and expected sources of error.",
        ),
        benchmarkInputs,
        bootCompare,
        lesson(
          "sched-ext",
          "Check whether a sched_ext scheduler is active",
          "A CachyOS kernel with sched_ext support can run a compatible userspace-selected BPF scheduler. Installing its package alone does not establish that it is attached. Inspect the kernel interface and the distribution’s scheduler-management documentation before attributing a timing difference to a particular implementation.",
          ["sched_ext", "scx scheduler", "/sys/kernel/sched_ext"],
          "Record the active scheduler state or the absence of its kernel interface, and include that result in the trial notebook.",
          "if test -r /sys/kernel/sched_ext/state; then cat /sys/kernel/sched_ext/state; fi",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Identify optimised repository priority", command: "pacman-conf --repo-list" },
      { task: "Trace the CachyOS kernel candidate", command: "pacman -Si linux-cachyos" },
      { task: "List installed CachyOS packages", command: "pacman -Qs cachyos" },
      { task: "Read Limine argument defaults when selected", command: "cat /etc/default/limine" },
      { task: "Inspect kernel module trees", command: "ls /lib/modules" },
      { task: "Inspect sched_ext state on supported kernels", command: "cat /sys/kernel/sched_ext/state" }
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
    ...curriculum(
      stage(
        "Install a Manjaro Stable desktop",
        "Record the selected edition, GRUB installation, kernel series and Manjaro repository branch.",
        capstone(
          "manjaro-install-profile",
          "Guest hardware profile",
          "Install a Manjaro Stable desktop on a blank UEFI guest. Explain how its edition, driver profile and branch each describe a different part of the installed system.",
          ["Calamares", "GRUB", "MHWD"],
          ["Verify edition and digest", "Review the installer storage plan", "Record the booted kernel and branch"],
        ),
        lesson(
          "install-media",
          "Choose a Manjaro edition and driver path",
          "The desktop edition determines the initial graphical environment, while the live media’s driver selection affects how the display hardware starts. A VM generally presents a virtual GPU. Read the Manjaro user guide and choose the live boot option that matches the device the guest actually exposes.",
          ["Manjaro user guide", "live driver selection", "desktop editions"],
          "Record the image edition and compare its live driver options with the PCI display controller reported inside the guest.",
        ),
        diskMap,
        grubEfi,
        gpuBinding,
        lesson(
          "first-boot",
          "Read the installed branch and kernel",
          "After Calamares installs Manjaro, GRUB normally selects a packaged kernel from the guest disk. The branch tracked by pacman-mirrors determines package availability independently of the desktop edition. Save both identities before changing mirrors or testing a kernel offered by Manjaro Settings Manager.",
          ["pacman-mirrors", "mhwd-kernel", "systemd boot"],
          "Capture the active branch and running kernel after a disk-only restart and match the kernel to an installed series.",
          "pacman-mirrors --get-branch\nmhwd-kernel -li\nuname -r",
        ),
      ),
      stage(
        "Follow Manjaro’s branch cadence",
        "Distinguish mirror synchronisation from promotion between Manjaro package branches.",
        capstone(
          "manjaro-branch-ledger",
          "Branch ledger",
          "Compare a Manjaro Stable update announcement with this guest’s package candidates. Explain whether a missing version belongs to a different branch or an out-of-date mirror.",
          ["Stable updates", "pacman-mirrors", "branch promotion"],
          ["Record branch and mirror state", "Read the update announcement", "Trace two candidate packages"],
        ),
        lesson(
          "branch-policy",
          "Trace Stable, Testing and Unstable",
          "Manjaro promotes groups of packages through its own branches. A version visible upstream in Arch may legitimately be absent from Manjaro Stable. Match the active branch to Manjaro’s update announcements and inspect mirror status before treating a version difference as a synchronisation failure.",
          ["Stable", "Testing", "Unstable"],
          "Find an update announcement for the active branch and trace one listed package to its candidate on the guest.",
          "pacman-mirrors --get-branch\npacman-mirrors --status",
        ),
        archRepos,
        pacmanFull,
        pacmanForeign,
        lesson(
          "aur-timing",
          "Check an AUR build against Manjaro’s libraries",
          "AUR recipes are maintained against an Arch environment and may require a library version that has yet to reach Manjaro Stable. A locally built binary can also need rebuilding after its linked ABI changes. Compare the recipe requirements with this branch before treating an AUR helper’s build error as a mirror fault.",
          ["AUR dependency versions", "Manjaro Stable", "ABI rebuild"],
          "Read one harmless AUR recipe and compare its declared dependencies with versions available in your Manjaro branch.",
        ),
      ),
      stage(
        "Keep two supported Manjaro kernels",
        "Use mhwd-kernel and GRUB to install and verify an independently bootable fallback series.",
        capstone(
          "manjaro-dual-kernel-guest",
          "Dual-kernel guest",
          "Maintain two supported kernel series on a Manjaro VM. Demonstrate a successful boot into each from GRUB and explain how to avoid removing the running kernel.",
          ["mhwd-kernel", "GRUB advanced options", "module trees"],
          ["List offered and installed series", "Add a supported alternate", "Verify both boot paths"],
        ),
        lesson(
          "kernel-management",
          "Distinguish available and installed kernel series",
          "Manjaro names kernel package series separately and offers mhwd-kernel to inspect and manage them. An offered series and the kernel currently executing in memory are different observations. Read the Manjaro Kernels wiki and retain a supported known-working series while trying an alternative on the clone.",
          ["mhwd-kernel -l", "mhwd-kernel -li", "Manjaro Settings Manager"],
          "List available and installed series and identify which installed package corresponds to the running release.",
          "mhwd-kernel -l\nmhwd-kernel -li\nuname -r",
        ),
        kernelEntries,
        kernelPair,
        pacmanLog,
        bootCompare,
      ),
      stage(
        "Diagnose a Manjaro graphics transition",
        "Relate MHWD profiles, module availability and branch updates to a reproducible graphics result.",
        capstone(
          "manjaro-driver-handover",
          "Driver handover",
          "Prepare a graphics handover for a Manjaro guest after a complete Stable update. Compare the installed MHWD profile with the active driver under each retained kernel.",
          ["MHWD profiles", "kernel modules", "branch announcements"],
          ["Record the hardware profile", "Compare both kernel boots", "Document the known-working recovery choice"],
        ),
        lesson(
          "hardware-profiles",
          "Compare offered and installed MHWD profiles",
          "Manjaro Hardware Detection lists profiles suitable for detected hardware and separately reports installed profiles. A profile can install packages and configuration that span kernel and userspace. Check the actual PCI binding and the running kernel before interpreting the presence of a profile as successful module loading.",
          ["mhwd -l", "mhwd -li", "PCI binding"],
          "Compare the offered profile list with the installed set and identify the module that actually handles the guest display.",
          "mhwd -l\nmhwd -li\nlspci -k",
        ),
        bootLog,
        pacmanConfig,
        lesson(
          "driver-series",
          "Check driver modules for both kernel series",
          "A driver package built for one Manjaro kernel series may have no usable module in the other series. DKMS-based modules also require matching headers and a successful build. Inspect the installed module trees and pacman transaction hooks before changing a working display profile on the fallback kernel.",
          ["series-specific modules", "DKMS", "matching headers"],
          "For the active display driver check its module path on each retained kernel and explain any built-in or virtual driver exception.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "List offered Manjaro kernel series", command: "mhwd-kernel -l" },
      { task: "Identify the running series", command: "uname -r" },
      { task: "Inspect PCI driver bindings", command: "lspci -nnk" },
      { task: "Read candidate versions in this branch", command: "pacman -Si mhwd" },
      { task: "Check kernel and driver install hooks", command: "tail -60 /var/log/pacman.log" },
      { task: "Find kernel messages from this boot", command: "journalctl -b -k -n 30" }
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
    ...curriculum(
      stage(
        "Install a Tumbleweed snapshot",
        "Identify the image snapshot, installer’s boot choice and rollback-capable root layout.",
        capstone(
          "opensuse-tumbleweed-install-map",
          "Snapshot installation map",
          "Install Tumbleweed with a Btrfs root in an amd64 UEFI guest. Draw the boundary between the rolling distribution snapshot, the EFI boot files and local filesystem snapshots.",
          ["openQA", "GRUB2-BLS", "Btrfs"],
          ["Verify image identity", "Review the Btrfs proposal", "Check installed release and mounts"],
        ),
        lesson(
          "install-media",
          "Identify a tested distribution snapshot",
          "Tumbleweed publishes coherent sets of packages that pass its staging and openQA process. The ISO represents a particular published set while a network installation may consume newer repository content. Use the openSUSE Tumbleweed portal to record the image identity and distinguish it from a local Snapper snapshot.",
          ["openQA", "Tumbleweed snapshot", "installation media"],
          "Record the verified ISO identity and predict how the first network transaction could move the guest beyond that image.",
        ),
        diskMap,
        firmware,
        lesson(
          "tw-boot",
          "Identify traditional GRUB or GRUB2-BLS",
          "New Tumbleweed YaST installations on supported UEFI systems moved to GRUB2-BLS by default, while older installations can retain traditional GRUB. BLS entries on the ESP and a generated grub.cfg have different maintenance paths. Read the installer proposal and openSUSE’s GRUB2-BLS announcement before investigating missing menu entries.",
          ["GRUB2-BLS", "ESP loader entries", "traditional GRUB"],
          "Identify the selected boot method and locate the menu source the installed loader actually reads.",
        ),
        lesson(
          "first-boot",
          "Read the snapshot identity on disk",
          "A rolling Tumbleweed install exposes release information through its openSUSE release package and os-release. After detaching the media compare the booted root subvolume with the configured Snapper root. A successful desktop boot alone leaves unanswered whether a later rollback will cover that system.",
          ["openSUSE-release", "VERSION_ID", "Snapper configuration"],
          "Record the installed snapshot identifier, root filesystem and available Snapper configs after the first disk boot.",
          "cat /etc/os-release\nfindmnt /\nsudo snapper list-configs",
        ),
      ),
      stage(
        "Advance the distribution with zypper dup",
        "Review a Tumbleweed distribution upgrade as one tested repository transition.",
        capstone(
          "opensuse-tumbleweed-snapshot-manifest",
          "Snapshot manifest",
          "Record two Tumbleweed package states around a distribution upgrade. Explain a replacement or retained vendor and match the result to the guest’s new snapshot identifier.",
          ["zypper dup", "vendor policy", "RPM versions"],
          ["Save the starting snapshot", "Review the solver proposal", "Compare release and package records"],
        ),
        lesson(
          "snapshot-upgrades",
          "Preview a distribution upgrade",
          "Tumbleweed uses zypper dup to move the installed set toward the published distribution snapshot. A snapshot can remove, rename or downgrade a package as dependencies change. Read the entire proposal, including vendor conflicts from extra repositories, before assuming a list of newer versions describes the transition.",
          ["zypper dup", "package replacements", "solver conflicts"],
          "Preview a distribution upgrade and classify the proposed installations, removals and vendor decisions.",
          "sudo zypper dup --dry-run",
        ),
        zyppRepos,
        rpmOwner,
        rpmManifest,
        lesson(
          "tw-openqa",
          "Read a snapshot’s openQA evidence",
          "openQA runs scenarios against candidate openSUSE builds before publication. Passing a tested desktop or installer scenario provides evidence for that configuration, while a third-party package or local GPU can still behave differently. Locate an actual Tumbleweed job and compare its machine settings with those of the exercise guest.",
          ["openQA job", "test module", "snapshot build"],
          "Find one published openQA result and identify the desktop, architecture and a condition outside its coverage.",
        ),
      ),
      stage(
        "Interpret local Btrfs history",
        "Use Snapper’s root configuration to attribute file changes and account for retained space.",
        capstone(
          "opensuse-tumbleweed-change-inspector",
          "Change inspector",
          "Use a Snapper pair to identify exactly what changed during a small Tumbleweed package operation. Compare included system files with an independently mounted user-data fixture.",
          ["Snapper diff", "zypp history", "subvolumes"],
          ["Map the snapshot boundaries", "Inspect the change pair", "Account for a file outside root"],
        ),
        snapperScope,
        snapDiff,
        btrfsSpace,
        rpmConfigs,
        lesson(
          "single-restore",
          "Recover one configuration file",
          "A Tumbleweed root snapshot provides a read-only historical view of system files. For a single accidental edit, inspect the saved file and reconcile only that path so later unrelated package changes remain intact. Confirm ownership, permissions and service configuration after copying a reviewed change into the live root.",
          ["/.snapshots", "snapper diff", "single-file recovery"],
          "Change a harmless configuration marker on a clone and recover its earlier content without rolling back the whole system.",
        ),
      ),
      stage(
        "Rehearse a Tumbleweed rollback",
        "Trace boot selection, writable root and package state through a supported Snapper recovery.",
        capstone(
          "opensuse-tumbleweed-recovery-ledger",
          "Recovery ledger",
          "Rehearse recovery after a failed Tumbleweed change on a clone. Record the booted subvolume, the next writable root and the fate of a personal-data marker at each step.",
          ["snapshot boot", "snapper rollback", "systemd journal"],
          ["Create markers on two subvolumes", "Boot a known-good snapshot", "Verify writable recovery and data"],
        ),
        lesson(
          "rollback-rehearsal",
          "Distinguish snapshot boot from committed rollback",
          "On a supported openSUSE boot and subvolume layout the boot menu can select an earlier read-only snapshot for inspection. Snapper rollback establishes a new writable default root for a subsequent boot. Follow the recovery instructions for the installed loader because menu integration depends on the actual layout.",
          ["read-only snapshot boot", "writable default subvolume", "snapper rollback"],
          "On a clone identify the mounted root before snapshot boot, during inspection and after committing the documented rollback.",
        ),
        bootLog,
        kernelPair,
        homeBackup,
        restoreTest,
      ),
    ),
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
      { task: "Read the published snapshot identity", command: "cat /etc/os-release" },
      { task: "Compare package builds by repository", command: "zypper se -s bash" },
      { task: "Locate the BLS directory on a GRUB2-BLS install", command: "sudo ls /boot/efi/loader/entries" },
      { task: "Map subvolume mount boundaries", command: "findmnt -t btrfs" },
      { task: "Inspect shared filesystem usage", command: "sudo btrfs filesystem usage /" },
      { task: "Correlate changes with the zypp log", command: "tail /var/log/zypp/history" }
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
    ...curriculum(
      stage(
        "Install a named Leap release",
        "Match the Leap image and installer generation to the guest CPU, storage and GRUB setup.",
        capstone(
          "opensuse-leap-install-baseline",
          "Leap installation baseline",
          "Build a Leap guest from verified media and record its exact release, installer and bootloader. Identify which repository definitions and filesystem snapshots belong to this installation.",
          ["Agama", "GRUB", "release repositories"],
          ["Verify release requirements", "Review the installer proposal", "Capture first-boot evidence"],
        ),
        lesson(
          "install-media",
          "Match the installer to the Leap generation",
          "Leap 16 uses the Agama installer and its x86-64 CPU requirements differ from the Leap 15 series. A virtual CPU model can hide required features even on a newer host. Check the openSUSE Leap Release Notes for the chosen point release before downloading offline media or selecting a network installation.",
          ["Agama", "Leap Release Notes", "x86-64-v2"],
          "Record the chosen ISO and verify its architecture and CPU requirements against the live guest’s reported flags.",
        ),
        diskMap,
        grubEfi,
        lesson(
          "leap-storage",
          "Review Agama’s storage and boot proposal",
          "Agama combines product, software and storage decisions into an installation proposal. On a conventional amd64 UEFI Leap guest, identify the GRUB EFI path and the Btrfs root before accepting the proposed changes. Treat optional bootloader previews and layouts from another Leap release as distinct installation choices.",
          ["Agama proposal", "GRUB EFI", "Btrfs root"],
          "Annotate the proposal with the ESP, root and user-data locations and identify which space is shared between subvolumes.",
        ),
        lesson(
          "first-boot",
          "Identify the installed Leap product",
          "Leap tracks a named fixed release, so the installed product record matters when selecting update repositories and migration instructions. After ejecting the ISO read os-release, the product metadata and systemd’s default target. Compare the resulting version with the one used in your installation guide.",
          ["zypper products", "VERSION_ID", "systemd target"],
          "Show the installed Leap product and target and identify the exact point release to which this guest belongs.",
          "zypper products -i\ncat /etc/os-release\nsystemctl get-default",
        ),
      ),
      stage(
        "Read Leap maintenance advisories",
        "Distinguish a patch advisory from one replacement RPM and verify its applicability.",
        capstone(
          "opensuse-leap-patch-register",
          "Patch register",
          "Record a Leap maintenance advisory and determine whether it applies to the installed package set. Show how to verify the resulting RPM build or explain an empty applicable-patch list.",
          ["zypper patches", "advisory metadata", "RPM verification"],
          ["List applicable patches", "Trace advisory to package", "Verify installed build"],
        ),
        lesson(
          "maintenance-patches",
          "Read the applicability of a patch",
          "Zypper can evaluate patch metadata against installed packages and report security or recommended maintenance. The patch is a collection of conditions and package fixes, so a published advisory need not apply to every guest. Check that the matching maintenance metadata is available before interpreting an empty result.",
          ["zypper list-patches", "patch category", "applicability"],
          "Record one applicable patch or document why the current release and package set produce an empty list.",
          "zypper list-patches\nzypper patch-check",
        ),
        rpmOwner,
        zyppRepos,
        rpmVerify,
        lesson(
          "restart-processes",
          "Find processes using replaced files",
          "Replacing a library RPM on disk leaves existing processes mapped to the old inode. Zypper can report processes using deleted files, helping decide which services need a restart after patching. Correlate the process with its systemd unit and test the service again after a controlled restart.",
          ["zypper ps", "deleted files", "systemd service restart"],
          "Inspect the process report after a small update and explain whether an affected service restart or a kernel reboot is appropriate.",
          "sudo zypper ps -s",
        ),
      ),
      stage(
        "Audit Leap repository discipline",
        "Explain candidate selection when a third-party repository overlaps the installed Leap product.",
        capstone(
          "opensuse-leap-source-audit",
          "Source audit",
          "Audit a Leap guest for mixed product versions and vendor changes. Document a solver decision and demonstrate how to preserve evidence of the original installed package set.",
          ["libzypp", "vendor selection", "repository services"],
          ["Map aliases to product versions", "Inspect vendor and candidate", "Record a dry-run proposal"],
        ),
        lesson(
          "repository-discipline",
          "Inspect repository services and resolved URLs",
          "Leap repositories can be supplied by a repository service or local definition and may include a release-version variable. A hard-coded URL left behind by an older install can keep supplying obsolete packages. Compare resolved URLs with the installed product and the repository layout documented for this Leap generation.",
          ["zypper services", "releasever", "zypper lr -u"],
          "Identify a service-managed or manually configured repository and explain how its URL would behave during a release migration.",
          "zypper services\nzypper lr -u",
        ),
        rpmManifest,
        rpmConfigs,
        snapDiff,
        lesson(
          "vendor-lock",
          "Explain a retained package vendor",
          "When equivalent packages appear from openSUSE and an additional vendor, the installed vendor influences the solver’s choice. A broad vendor change can move an entire dependency chain. Review the versions and vendors of a single application and its libraries before accepting a change prompted by a third-party repository.",
          ["vendor stickiness", "zypper info", "solver proposal"],
          "Compare the installed vendor with all visible candidates for one package and describe the smallest justified change.",
        ),
      ),
      stage(
        "Rehearse a Leap migration",
        "Select a documented migration path and validate the resulting product and services on a clone.",
        capstone(
          "opensuse-leap-migration-acceptance-test",
          "Migration acceptance test",
          "Take a supported Leap source release through its documented migration on a restored clone. Compare product identity, repository URLs and a local service fixture before and after reboot.",
          ["openSUSE migration tool", "product metadata", "service testing"],
          ["Check supported endpoints", "Record source changes and conflicts", "Verify the destination product"],
        ),
        lesson(
          "release-migration",
          "Select the migration path for both endpoints",
          "openSUSE publishes separate guidance for maintenance within a Leap release and migration to a new product version. The opensuse-migration-tool handles supported transitions and repository changes. Check the destination release notes for eligible source versions, CPU requirements and bootloader limitations before staging the clone.",
          ["opensuse-migration-tool", "supported source release", "destination release notes"],
          "Record the exact documented route from a chosen source guest, including any required intermediate release.",
        ),
        snapperScope,
        kernelPair,
        serviceProbe,
        restoreTest,
      ),
    ),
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
      { task: "Identify the installed Leap product", command: "zypper products -i" },
      { task: "List repository services", command: "zypper services" },
      { task: "Check for applicable maintenance", command: "zypper patch-check" },
      { task: "Find services using replaced files", command: "sudo zypper ps -s" },
      { task: "Compare available package versions", command: "zypper se -s bash" },
      { task: "Inspect recorded package changes", command: "tail /var/log/zypp/history" }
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
    ...curriculum(
      stage(
        "Bootstrap Gentoo from a stage3",
        "Use the amd64 Handbook to turn a matching stage3, profile and init choice into a bootable guest.",
        capstone(
          "gentoo-stage3-build",
          "Stage3 build notebook",
          "Build an amd64 Gentoo guest from a verified stage3 and a distribution kernel. Document the selected init family, root mount and bootloader so the next build can reproduce them.",
          ["stage3", "Portage", "GRUB"],
          ["Authenticate the stage archive", "Configure the chroot and kernel", "Cold boot the installed root"],
        ),
        lesson(
          "install-media",
          "Select live media and a matching stage3",
          "Gentoo’s live media supplies a working kernel and shell, while the stage3 tarball supplies the initial installed userspace. The amd64 Handbook distinguishes OpenRC and systemd stages. Authenticate the chosen archive and preserve its ownership, permissions and extended attributes when unpacking it into the mounted target.",
          ["amd64 Handbook", "stage3 DIGESTS", "OpenRC and systemd"],
          "Record the stage filename, init choice and verification result, then explain which kernel runs while working inside the chroot.",
        ),
        diskMap,
        lesson(
          "portage-bootstrap",
          "Prepare Portage inside the chroot",
          "The stage contains enough tools to bootstrap the installed system, but Portage also needs repository metadata and a suitable profile. Follow the Handbook’s virtual filesystem mounts and resolver setup before entering the chroot. A working network in the live shell alone cannot guarantee DNS or device access inside it.",
          ["Gentoo ebuild repository", "chroot mounts", "eselect profile"],
          "Inside the chroot record the selected profile and verify that repository metadata and name resolution are available.",
        ),
        lesson(
          "dist-kernel",
          "Start with a distribution kernel",
          "Gentoo supports manual kernel configuration as well as maintained distribution kernels. For a first installation, sys-kernel/gentoo-kernel-bin reduces the number of build-time variables. Ensure the initramfs and bootloader can reach the installed root before attempting a custom kernel configuration on a second boot entry.",
          ["gentoo-kernel-bin", "installkernel", "initramfs"],
          "Identify the kernel image and initramfs produced for the target and match their versions to the installed module tree.",
        ),
        lesson(
          "first-boot",
          "Install the chosen loader and enable networking",
          "Gentoo’s manual installation leaves the bootloader and init family to the builder. Follow the Handbook’s GRUB UEFI path for this guest, mount the ESP and verify the resulting entry. On an OpenRC stage add the selected network service to its runlevel before testing a boot without the live environment.",
          ["GRUB EFI", "OpenRC default runlevel", "/etc/fstab"],
          "Boot an OpenRC guest from disk and show which service provides its network and which kernel reached the root.",
          "rc-status\nuname -r\nfindmnt /",
        ),
      ),
      stage(
        "Read Portage’s build decisions",
        "Predict how the active profile, USE settings and keywords affect a proposed build.",
        capstone(
          "gentoo-use-decision-record",
          "USE decision record",
          "Change one package-scoped USE flag on a Gentoo clone. Predict the dependency difference and reconcile that prediction with Portage’s verbose pretend output.",
          ["USE flags", "profile defaults", "emerge --pretend"],
          ["Record the effective profile", "Compare two dependency plans", "Verify the installed build settings"],
        ),
        lesson(
          "build-policy",
          "Read a verbose pretend graph",
          "Portage resolves a graph of package atoms, versions and USE-conditional dependencies before building anything. In a verbose pretend plan the flags explain why an optional feature or dependency appears. Compare the plan against the current profile before setting a global flag that could trigger an unrelated rebuild.",
          ["emerge -pv", "USE dependencies", "package atoms"],
          "Choose an installed package with optional features and annotate its proposed flags and direct dependencies.",
          "emerge -pv sys-apps/portage",
        ),
        lesson(
          "use-scope",
          "Scope a feature to one package",
          "The active profile supplies defaults, make.conf can change them globally and package.use applies choices to matching atoms. A global change can rebuild packages unrelated to the application that needs the feature. Express a narrow exception and use changed-use in a pretend world update to measure its real reach.",
          ["package.use", "make.conf", "--changed-use"],
          "Model one package-specific flag change on a clone and identify every rebuild it causes in the pretend graph.",
          "emerge -pv --changed-use --deep @world",
        ),
        lesson(
          "world-set",
          "Separate selected packages from the closure",
          "Portage’s world set includes explicitly selected packages and the system set through its set relationships. Dependencies can be installed without appearing in the selected package file. Inspect the recorded roots before reviewing depclean so a useful tool installed only as a dependency does not disappear unexpectedly.",
          ["@world", "@selected", "--depclean --pretend"],
          "Trace a selected program to one dependency and review a pretend depclean against the saved selection.",
          "cat /var/lib/portage/world\nemerge -p --depclean",
        ),
        lesson(
          "keywords",
          "Read architecture keywords and masks",
          "A package version can be stable on one Gentoo architecture and keyworded for testing on another. A package mask can express a separate known issue or transition. Read Portage’s explanation and repository mask comments before adding a narrowly scoped exception to the local policy.",
          ["KEYWORDS", "package.accept_keywords", "package.mask"],
          "Inspect a candidate with multiple available versions and explain the policy preventing one version from selection.",
        ),
        lesson(
          "news",
          "Read Gentoo News before changing profiles",
          "Gentoo News items can target users affected by a profile migration, toolchain transition or required rebuild. Repository synchronisation makes these notices available locally. Read matching items before a world update so profile changes, configuration merges and required intermediate steps occur in the documented order.",
          ["eselect news", "repository sync", "profile migration"],
          "List applicable news items and connect one documented action to your guest’s profile or installed packages.",
          "eselect profile show\neselect news list",
        ),
      ),
      stage(
        "Build and recover a Gentoo kernel",
        "Change one kernel configuration on a clone and keep the distribution kernel as a verified fallback.",
        capstone(
          "gentoo-kernel-configuration-notebook",
          "Kernel configuration notebook",
          "Trace the storage drivers required by your Gentoo root and test a custom kernel beside the binary distribution kernel. Record the tested fallback and the evidence for every required driver.",
          ["kernel configuration", "initramfs", "OpenRC"],
          ["Map the root device path", "Compare configuration and modules", "Boot both entries"],
        ),
        lesson(
          "kernel-configuration",
          "Map the guest’s root storage requirements",
          "A kernel must discover its disk controller and filesystem before the installed OpenRC services can run. A required driver can be built in or available as a module in the initramfs. Trace the actual virtual controller and root filesystem before trimming a distribution configuration for a smaller custom kernel.",
          ["CONFIG_VIRTIO_BLK", "filesystem driver", "built-in versus module"],
          "Identify the active disk driver and root filesystem and locate the corresponding symbols in the configuration used for your test kernel.",
        ),
        initrd,
        kernelEntries,
        kernelPair,
        bootCompare,
      ),
      stage(
        "Author and maintain a local Gentoo ebuild",
        "Test a small EAPI 8 ebuild in a named local repository through build, merge and removal.",
        capstone(
          "gentoo-local-ebuild",
          "Local ebuild",
          "Package a locally authored command in a Gentoo overlay. Demonstrate a clean build, correct installed paths and a revision bump that changes packaging without changing the upstream source.",
          ["EAPI 8", "Manifest", "ebuild phases"],
          ["Register a local repository", "Stage and verify the payload", "Install and test a revised ebuild"],
        ),
        lesson(
          "portage-packaging",
          "Give the overlay its own identity",
          "A local ebuild repository lets Portage discover an original package without editing the synchronised Gentoo tree. Repository metadata names its masters and profile identity while repos.conf points Portage at its filesystem location. Keeping those roles separate prevents an ordinary repository sync from replacing your local work.",
          ["repos.conf", "metadata/layout.conf", "profiles/repo_name"],
          "Register a named local repository and demonstrate that Portage can resolve a package specifically from that repository.",
        ),
        lesson(
          "ebuild-phases",
          "Install into the ebuild staging image",
          "An ebuild’s src_install phase builds a staged filesystem image which Portage subsequently merges into the live root. EAPI helpers such as dobin place files in standard directories and preserve package ownership records. Writing directly to the live root bypasses that boundary and defeats clean removal.",
          ["src_install", "dobin", "EAPI 8"],
          "Stage a small locally authored command and inspect the image directory before allowing Portage to merge it.",
          "# In the directory containing your example-1.0.ebuild:\nebuild example-1.0.ebuild clean install\nportageq envvar PORTAGE_TMPDIR",
        ),
        lesson(
          "manifest",
          "Verify source identity and metadata",
          "Gentoo Manifests record digests for fetched source artifacts, while ebuild metadata describes licensing, slots and architecture keywords. A correct checksum alone cannot establish that the source is the intended upstream release. Record the source provenance and check the package using the Gentoo Development Guide and pkgcheck.",
          ["Manifest", "SRC_URI", "pkgcheck"],
          "Create a Manifest for a versioned source archive and run pkgcheck, explaining each finding relevant to the local repository.",
        ),
        lesson(
          "slot-deps",
          "Distinguish build and runtime dependencies",
          "An ebuild can need tools on the build machine, libraries for the target and packages present at runtime. EAPI 8 gives those requirements separate dependency variables. Correct separation becomes visible during cross-building or when the build succeeds but the merged program cannot start on a minimal system.",
          ["BDEPEND", "DEPEND", "RDEPEND"],
          "Classify the tools and libraries for the local build and verify the installed program runs in a minimal guest.",
        ),
        lesson(
          "revision",
          "Ship a packaging-only revision",
          "Gentoo’s -r1 style revision identifies a new ebuild revision for unchanged upstream sources. Portage can therefore resolve a corrected install path or dependency as an upgrade. Verify both the owned file list and removal behaviour so the revised package leaves no untracked copies of its original payload.",
          ["-r1 revision", "installed package database", "emerge --unmerge"],
          "Change a staged path in a revision, inspect the pretend upgrade and prove that the old path disappears after replacement.",
        ),
      ),
    ),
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
      { task: "Read explicit world selections", command: "cat /var/lib/portage/world" },
      { task: "Preview a changed-USE world upgrade", command: "emerge -pvuDN @world" },
      { task: "Preview dependency cleanup", command: "emerge --pretend --depclean" },
      { task: "List configured ebuild repositories", command: "portageq get_repos /" },
      { task: "Inspect the OpenRC boot selection", command: "rc-update show" },
      { task: "Compare installed kernel module trees", command: "ls /lib/modules" }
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
    ...curriculum(
      stage(
        "Install NixOS from a system configuration",
        "Build an amd64 UEFI guest whose filesystems, loader and first account are described in Nix.",
        capstone(
          "nixos-install-config",
          "First system configuration",
          "Install NixOS from a reviewed configuration and prove the resulting system boots from disk. Identify the generated hardware definitions and the settings you would carry to another guest.",
          ["nixos-generate-config", "systemd-boot", "nixos-install"],
          ["Verify installer and mount the target", "Review both configuration files", "Record the booted system closure"],
        ),
        lesson(
          "install-media",
          "Choose the manual NixOS installation path",
          "The NixOS manual documents a graphical installer and a manual route from the live image. Use the manual path on a blank UEFI guest to observe how the mounted target becomes a system configuration. Match the installer release to the manual and retain its published image digest for the build record.",
          ["NixOS Manual", "minimal ISO", "manual installation"],
          "Record the installer version and document which mounts must exist under /mnt before generating the configuration.",
        ),
        diskMap,
        lesson(
          "hardware-config",
          "Review generated hardware declarations",
          "nixos-generate-config scans the mounted target and writes hardware-configuration.nix alongside an initial configuration.nix. It can infer filesystems and initrd modules from the installation machine. Review UUIDs and the import before copying the file to a different guest whose disk identity may differ.",
          ["nixos-generate-config --root", "fileSystems", "boot.initrd.availableKernelModules"],
          "Compare the generated filesystem identifiers with lsblk output and identify two settings specific to this VM.",
          "cat /mnt/etc/nixos/hardware-configuration.nix",
        ),
        lesson(
          "boot-module",
          "Declare the UEFI boot manager",
          "The generated configuration on a typical amd64 UEFI install can enable systemd-boot and allow EFI variable updates. NixOS also supports GRUB through separate module options. Match the configured ESP mount with the actual mounted partition before nixos-install builds and registers the first generation.",
          ["boot.loader.systemd-boot.enable", "efi.canTouchEfiVariables", "ESP mountpoint"],
          "Trace the bootloader settings to the mounted ESP and explain which generated artifacts the firmware will need.",
        ),
        lesson(
          "first-boot",
          "Identify the booted system closure",
          "nixos-install builds the declared system and installs a bootable generation into the target. After the first disk boot /run/current-system identifies the active system store path. An account, network service or program available in the live installer remains available only if the installed declaration provides it.",
          ["nixos-install", "/run/current-system", "systemd target"],
          "Capture the current system path, NixOS version and systemd target after logging in with the configured account.",
          "nixos-version\nreadlink -f /run/current-system\nsystemctl get-default",
        ),
      ),
      stage(
        "Manage NixOS system generations",
        "Predict the runtime and boot effects of a module change and restore a previous generation.",
        capstone(
          "nixos-generation-journal",
          "Generation journal",
          "Add a harmless service or package to a NixOS clone and follow the change through build, activation and reboot. Demonstrate which previous generation restores the old system configuration.",
          ["nixos-rebuild", "system profiles", "activation"],
          ["Record current closure", "Test and activate a change", "Boot the earlier generation"],
        ),
        lesson(
          "system-generations",
          "Distinguish build, test, boot and switch",
          "nixos-rebuild build produces a system closure without activating it. Test activates the result for the running session, boot prepares the next boot and switch both activates and makes the generation the boot default. Choose the mode that gives the right failure boundary for the change you are reviewing.",
          ["nixos-rebuild build", "test versus boot", "switch"],
          "Build a configuration with an extra command, test it and compare its availability before and after reboot without switching.",
          "# After editing the configuration in the cloned guest:\nsudo nixos-rebuild build\nreadlink -f result\nsudo nixos-rebuild test\nreadlink -f /run/current-system",
        ),
        lesson(
          "module-options",
          "Read a module option before enabling it",
          "NixOS modules merge typed option definitions into a single system configuration. Enabling a service can create a user, a systemd unit and generated configuration in the store. Inspect the option documentation and the resulting unit to explain which defaults a one-line declaration actually activates.",
          ["services.*.enable", "option types", "systemctl cat"],
          "Enable a small local service on a clone and map one documented module option to its generated systemd unit.",
          "systemctl cat systemd-logind.service",
        ),
        units,
        lesson(
          "state-version",
          "Keep state compatibility separate from package inputs",
          "system.stateVersion selects compatibility defaults for stateful services and file formats. Updating the NixOS channel or a flake input changes software independently. Consult the option description before changing this value because a service may interpret existing on-disk data differently even when a rebuild succeeds.",
          ["system.stateVersion", "release inputs", "stateful service defaults"],
          "Find the guest’s stateVersion and explain why it may legitimately differ from the running NixOS release.",
          "nixos-version\ngrep stateVersion /etc/nixos/configuration.nix",
        ),
        lesson(
          "profile-history",
          "Trace an older generation to its closure",
          "The system profile retains links to system generations, which can keep their store paths alive and make rollback possible. Removing generation links and garbage collecting can remove that recovery path. List retained generations before a cleanup and test the earlier boot entry on a disposable clone.",
          ["system profile", "generation symlinks", "garbage collection roots"],
          "Match a generation number in the system profile with its store path and locate the corresponding loader choice.",
          "sudo nix-env --list-generations -p /nix/var/nix/profiles/system",
        ),
      ),
      stage(
        "Pin a reproducible development environment",
        "Make a project shell whose compiler and dependencies come from a recorded nixpkgs input.",
        capstone(
          "nixos-portable-workstation-shell",
          "Portable workstation shell",
          "Define a development shell for a small program and reproduce its build in a second NixOS guest. Record the locked input and compare compiler versions and executable output.",
          ["flake.lock", "mkShell", "nix develop"],
          ["Enable the required Nix features", "Declare and lock the shell", "Build and compare on a fresh guest"],
        ),
        lesson(
          "pinned-environments",
          "Identify what fixes the package set",
          "A shell expression importing <nixpkgs> follows the caller’s NIX_PATH, so identical project text can resolve different compilers on different machines. A flake lock records a specific input revision and content hash. Enable the nix-command and flakes features where needed and keep the lock with the project.",
          ["NIX_PATH", "flake.lock", "nix-command and flakes"],
          "Compare two environments’ nixpkgs revisions and locate the input hash that lets a fresh guest fetch the same source.",
          "cat flake.lock",
        ),
        lesson(
          "shell-packages",
          "Declare build tools in mkShell",
          "A devShell provides an environment with declared packages and setup hooks without permanently adding tools to the system profile. Use a consistent system attribute such as x86_64-linux when exposing it. Check the compiler path inside and outside nix develop to distinguish shell tooling from host configuration.",
          ["pkgs.mkShell", "devShells", "nix develop"],
          "Create a shell containing a compiler and make, build a tiny program and identify the store path for each tool.",
          "nix develop --command sh -c 'command -v cc && command -v make'",
        ),
        lesson(
          "lock-update",
          "Review an input update as a dependency change",
          "Updating a flake lock can move the entire nixpkgs package set even when the shell expression remains unchanged. Record the old revision, update the intended input and rebuild a known fixture. A lock diff plus compiler output helps identify whether a changed result follows the input or a local environment difference.",
          ["locked revision", "narHash", "input update"],
          "Update a project lock on a copy and compare its compiler version and test output with the preserved original.",
        ),
        lesson(
          "shell-purity",
          "Find undeclared host dependencies",
          "An interactive development shell may inherit environment variables and can read files in the user’s home directory. A command that succeeds there may fail in a sandboxed derivation. Repeat the build on a fresh guest with just the declared inputs and record any tool, locale or configuration the project assumed.",
          ["inherited environment", "build sandbox", "undeclared tools"],
          "Remove a tool from the shell inputs and determine whether the build still finds it through the host PATH.",
        ),
        lesson(
          "nar-closure",
          "Measure the dependency closure",
          "A store path can reference many other store paths needed at runtime. The size of one output directory therefore understates the space needed to copy a working tool to a fresh guest. Query the recursive closure and compare it with the direct output before choosing a smaller dependency.",
          ["nix path-info", "closure size", "store references"],
          "Measure the closure of the compiler in your development shell and identify a dependency that contributes to deployment size.",
          "compiler=$(readlink -f \"$(command -v cc)\")\nnix path-info -Sh \"${compiler%/bin/*}\"",
        ),
      ),
      stage(
        "Build and inspect a Nix derivation",
        "Package a local program, inspect its runtime closure and test it after a controlled input change.",
        capstone(
          "nixos-reproducible-package",
          "Reproducible package",
          "Package a small local program with a derivation and a build-time test. Inspect its runtime references and verify the installed command on a second guest using the same locked inputs.",
          ["mkDerivation", "checkPhase", "store references"],
          ["Declare sources and inputs", "Install and test the output", "Compare repeated builds"],
        ),
        lesson(
          "derivations",
          "Separate evaluation from a build",
          "Evaluating a Nix expression describes a derivation with inputs, outputs, a builder and arguments. Realising it may fetch a substitute from a binary cache or run the builder locally. Inspect the derivation before deciding that a quick successful build proves the local machine compiled any source.",
          ["derivation show", "substitution", "builder inputs"],
          "Inspect the derivation for a small package and identify its builder, source and one input derivation.",
        ),
        lesson(
          "build-inputs",
          "Classify build tools and linked libraries",
          "stdenv.mkDerivation distinguishes tools executed during a build from libraries used by the produced program. The difference becomes particularly visible in cross compilation where the build and host architectures differ. Declare the tool in nativeBuildInputs and inspect the output references for the runtime library.",
          ["nativeBuildInputs", "buildInputs", "build and host platforms"],
          "Package a utility with a build-time generator and explain which input must execute during the build.",
        ),
        lesson(
          "out-path",
          "Install into the derivation output",
          "A Nix builder installs its result into the assigned output path, commonly exposed as $out. Hard-coded destinations such as /usr/local either fail in the sandbox or leave the declared output incomplete. Verify that the executable and its supporting data can be located using only the realised output.",
          ["installPhase", "$out/bin", "store immutability"],
          "Install a program and a data file into the output and run the program from an unrelated working directory.",
          "# In a scratch directory with the chosen nixpkgs on NIX_PATH:\ncat > default.nix <<'NIX'\nlet pkgs = import <nixpkgs> {};\nin pkgs.stdenvNoCC.mkDerivation {\n  name = \"trace-greet\";\n  dontUnpack = true;\n  installPhase = ''\n    mkdir -p \"$out/bin\"\n    printf '%s\\n' '#!${pkgs.runtimeShell}' 'echo hello' > \"$out/bin/greet\"\n    chmod +x \"$out/bin/greet\"\n  '';\n}\nNIX\nnix-build && ./result/bin/greet",
        ),
        lesson(
          "package-check",
          "Exercise the installed artifact",
          "Build-time checks can pass against files still present in the source tree even when the installed package is missing them. Add a test that invokes the installed executable with an independent fixture. Compare its output with an expected value stored in the project and make the build fail on a mismatch.",
          ["doCheck", "installCheckPhase", "test fixture"],
          "Introduce a deliberate packaging omission on a copy and demonstrate that the installed-artifact check catches it.",
        ),
        lesson(
          "repeat-build",
          "Distinguish input identity from identical bytes",
          "Matching derivation inputs normally produce the same expected store path, but a builder can still embed timestamps or other nondeterministic data. A binary cache hit also bypasses a new build. Compare independent realised contents or use the documented rebuild check before claiming byte-for-byte reproducibility.",
          ["rebuild check", "NAR content hash", "nondeterministic inputs"],
          "Build the package independently twice with the same locked inputs and compare content hashes as well as output paths.",
        ),
      ),
    ),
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
        task: "System profile generations",
        command: "sudo nix-env --list-generations -p /nix/var/nix/profiles/system"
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
      { task: "Identify the system booted by the loader", command: "readlink -f /run/booted-system" },
      { task: "Inspect the declared compatibility defaults", command: "grep stateVersion /etc/nixos/configuration.nix" },
      { task: "Trace direct store references", command: "nix-store -q --references /run/current-system" },
      { task: "Inspect a locked project’s inputs", command: "nix flake metadata" },
      { task: "List a flake’s declared outputs", command: "nix flake show" },
      { task: "Check the compiler inside a project shell", command: "nix develop --command cc --version" }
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
    ...curriculum(
      stage(
        "Install Void with the intended libc",
        "Install an x86_64 Void guest from a verified live image and boot its runit-managed system.",
        capstone(
          "void-install-record",
          "Void installation record",
          "Build a Void guest with a deliberate libc and installation source. Show how its GRUB entry, XBPS architecture and first supervised services reflect the installer decisions.",
          ["void-installer", "libc choice", "runit"],
          ["Verify the signed checksum", "Choose local or network source", "Check architecture and services after boot"],
        ),
        lesson(
          "install-media",
          "Choose base or Xfce and glibc or musl",
          "Void publishes different x86_64 live images for libc and desktop choices. The Void Handbook explains which applications depend on glibc and how to authenticate the image manifest with signify and the release key. Treat the libc as part of the target ABI when picking the initial image.",
          ["Void Handbook", "signify", "x86_64-musl"],
          "Record the image filename, release key and libc choice and explain one consequence for third-party binaries.",
        ),
        diskMap,
        firmware,
        lesson(
          "void-source",
          "Select local or network source in void-installer",
          "The local source uses packages shipped on the live image, so an Xfce image can install its bundled graphical environment. A network install supplies a base system from the repository. Configure the ESP mount and GRUB destination for an x86_64 UEFI guest before committing the installer’s filesystem choices.",
          ["void-installer", "local source", "GRUB EFI"],
          "Install from the selected source and account for the presence or absence of a graphical session in the result.",
        ),
        lesson(
          "first-boot",
          "Identify XBPS architecture and active runsvdir",
          "On a disk-installed Void system runit starts the active service directory and XBPS reports an architecture that distinguishes the musl variant. A running shell on the live image can look similar. Check the installed root and service supervision tree together after removing the ISO.",
          ["xbps-uhelper arch", "/var/service", "runit stages"],
          "Record the architecture and active service directory, then identify a supervised service surviving reboot.",
          "xbps-uhelper arch\nreadlink -f /var/service\nls /var/service",
        ),
      ),
      stage(
        "Query and maintain the XBPS package set",
        "Trace installed files to repositories and review rolling updates using the XBPS tool family.",
        capstone(
          "void-package-survey",
          "Void package survey",
          "Trace an installed Void command to its XBPS package, repository and dependency list. Explain which information remains available offline and what changes after synchronising metadata.",
          ["xbps-query", "repository indexes", "XBPS transactions"],
          ["Identify local ownership", "Compare remote metadata", "Review a dry-run update"],
        ),
        lesson(
          "package-queries",
          "Separate local and repository queries",
          "xbps-query reads installed package metadata by default and can switch to repository mode with -R. The same name may resolve to a different version in each view after the rolling repository advances. Check package revision and architecture before interpreting that difference as local database corruption.",
          ["xbps-query -S", "xbps-query -R", "pkgver_revision"],
          "Compare local and repository metadata for xbps and identify the revision and repository URL.",
          "xbps-query -S xbps\nxbps-query -RS xbps",
        ),
        lesson(
          "xbps-owner",
          "Follow an XBPS file manifest",
          "XBPS records files installed by each package and can search that inventory for a pathname. A shell alias or locally created wrapper has no necessary package owner. Start from the actual executable path and inspect the owner’s manifest before deciding which package needs repair.",
          ["xbps-query -o", "xbps-query -f", "file manifest"],
          "Find the package owning xbps-query and locate a manual page in its installed file list.",
          "xbps-query -o /usr/bin/xbps-query\nxbps-query -f xbps | head",
        ),
        lesson(
          "xbps-update",
          "Handle an XBPS self-update",
          "Void’s handbook recommends synchronising repositories and upgrading the system with xbps-install -Su. When XBPS itself is updated separately another pass may be needed to finish the system transaction. Preview changes, read Void News for interventions and inspect the final plan before calling the maintenance window complete.",
          ["xbps-install -Su", "self-update", "Void News"],
          "Preview the available transaction and document whether the package manager itself would need an earlier pass.",
          "xbps-install -nu",
        ),
        lesson(
          "xbps-roots",
          "Read manual, automatic and orphan sets",
          "XBPS tracks which packages were installed explicitly and which arrived as dependencies. An orphan query can reveal automatic packages no longer required by the current graph. Review the list before removal because an application invoked directly by a user may have originally arrived only as a dependency.",
          ["xbps-query -m", "xbps-query -O", "automatic packages"],
          "Identify an explicit package and compare its dependency list with the current orphan report.",
          "xbps-query -m | head\nxbps-query -O",
        ),
        libcAbi,
      ),
      stage(
        "Supervise a service with runit",
        "Create a foreground process with a supervised logger and distinguish enablement from runtime state.",
        capstone(
          "void-supervised-logger",
          "Supervised logger",
          "Write a small runit service that emits a timestamp and logs through a supervised log service. Prove how restart, disablement and reboot affect it on a Void guest.",
          ["runsvdir", "svlogd", "foreground process"],
          ["Write the run script", "Enable and inspect the logger", "Demonstrate restart and disablement"],
        ),
        lesson(
          "service-supervision",
          "Follow a service definition to its supervisor",
          "Void packages typically place runit service definitions under /etc/sv. A symlink in the active /var/service tree lets runsvdir discover and supervise the directory. A definition can therefore be installed without a running process, while an enabled service can still repeatedly exit because its run script fails.",
          ["/etc/sv", "/var/service", "sv status"],
          "Choose one active service and trace the symlink to its run script and current supervisor status.",
          "ls -l /var/service\nsv status /var/service/*",
        ),
        lesson(
          "foreground-run",
          "Keep the supervised process in the foreground",
          "runsv watches the process started by the executable run script. If the daemon forks into the background, the supervisor may launch repeated copies or report an immediate exit. Use a foreground mode and exec the program so signals and termination status belong to the process you intend to manage.",
          ["run script", "exec", "foreground mode"],
          "Write a run script for a local timestamp producer and demonstrate that its reported PID changes once after a supervised restart.",
          "#!/bin/sh\n# Save as the exercise service's executable run file.\nexec 2>&1\nexec sh -c 'while :; do date -u; sleep 5; done'",
        ),
        lesson(
          "log-service",
          "Send standard output to a supervised logger",
          "A log subdirectory with its own executable run script gives a runit service a separate logging process. svlogd can write and rotate the stream when it has a writable destination. Test permissions as the logger’s actual user and retain a marker to distinguish fresh messages from an old run.",
          ["log/run", "svlogd", "log directory ownership"],
          "Emit a unique marker through the local service and find it in the logger’s current file after a restart.",
          "#!/bin/sh\n# Save as log/run. Supply a writable service-specific log directory.\nexec svlogd -tt /var/log/tracewise-clock",
        ),
        lesson(
          "down-file",
          "Control one start without losing the definition",
          "A down file tells runsv that the default state should be down when supervision begins. An explicit sv up request can still start the service for a test. Distinguish that runtime decision from removing the enablement symlink when documenting what will happen after a reboot.",
          ["down file", "sv up", "service symlink"],
          "Test a down file on the local exercise service and record its state before a manual start and after reboot.",
        ),
        lesson(
          "service-ready",
          "Test readiness separately from process lifetime",
          "A runit service can be alive before it is ready to consume input, and short dependencies may take longer after a cold boot. A service-specific check can test the actual local interface. Compare supervisor status with one end-to-end fixture before reporting that a repaired service is usable.",
          ["sv check", "service/check", "functional readiness"],
          "Write a check for the local logger that observes a fresh marker and explain what a PID-only check would miss.",
        ),
      ),
      stage(
        "Build a Void package with xbps-src",
        "Package a local program in void-packages and validate its dependencies and libc assumptions.",
        capstone(
          "void-portable-xbps-package",
          "Portable XBPS package",
          "Write a void-packages template for a small utility. Build it with xbps-src and document whether it works on both glibc and musl using the same functional fixture.",
          ["xbps-src", "template revisions", "libc ABI"],
          ["Declare source and checksum", "Build and inspect the package", "Install from the local repository and test"],
        ),
        lesson(
          "template-builds",
          "Read the void-packages template",
          "The void-packages repository describes builds under srcpkgs using shell templates interpreted by xbps-src. A build style supplies standard phases while the template declares source, revision, checksum and dependencies. Read the project Manual.md before overriding a phase already handled by the selected build style.",
          ["srcpkgs", "build_style", "Manual.md"],
          "Compare two small templates with the same build style and identify the minimum metadata for a local utility.",
        ),
        lesson(
          "masterdir",
          "Build inside a bootstrapped masterdir",
          "xbps-src prepares an isolated build root containing the target’s tools and declared dependencies. A successful direct build on a developer workstation can hide a missing dependency present only on that host. Bootstrap the documented build environment and inspect the first failing phase before adding packages to the template.",
          ["binary-bootstrap", "masterdir", "hostmakedepends"],
          "Build a local template in a clean masterdir and classify one dependency by whether it runs during the build.",
        ),
        lesson(
          "pkg-revision",
          "Revise packaging independently of the source",
          "Void package versions include a separate revision that increases when the packaging changes for the same upstream version. The source checksum should still match the original archive. Bump the revision for a packaging fix and inspect both artifacts before testing that XBPS recognises the replacement.",
          ["version", "revision", "checksum"],
          "Correct a staged path in a second revision and compare the two local package filenames and manifests.",
        ),
        lesson(
          "local-repo",
          "Install the result from the local binary repository",
          "xbps-src places completed binary packages in a local repository under hostdir/binpkgs. The target must consult the correct repository and architecture to resolve that build. Inspect the archive metadata before installation and use a disposable guest to prove that its declared runtime dependencies are sufficient.",
          ["hostdir/binpkgs", "xbps-install --repository", "target architecture"],
          "Install the locally built package in a fresh guest and prove that XBPS attributes its executable to the expected revision.",
        ),
        lesson(
          "musl-test",
          "Check portability at the source boundary",
          "A build that passes with glibc may rely on a nonstandard header, function or dynamic loader convention absent on musl. Void’s separate target environments make those assumptions observable. Compare clean build logs and the same runtime fixture before attributing a difference merely to the package architecture name.",
          ["glibc build root", "musl build root", "portable interfaces"],
          "Attempt both libc builds and record the first differing compile or runtime step, including a passing result where appropriate.",
        ),
      ),
    ),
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
      { task: "Identify the XBPS architecture and libc", command: "xbps-uhelper arch" },
      { task: "Trace xbps-query to its package", command: "xbps-query -o /usr/bin/xbps-query" },
      { task: "Inspect repository metadata for XBPS", command: "xbps-query -RS xbps" },
      { task: "Review automatic orphan packages", command: "xbps-query -O" },
      { task: "Preview upgrades using local indexes", command: "xbps-install -nu" },
      { task: "Resolve the active supervision directory", command: "readlink -f /var/service" }
    ]
  },
  {
    id: "alpine",
    name: "Alpine Linux",
    family: "independent",
    packageManager: "apk",
    initSystem: "BusyBox init and OpenRC",
    releaseModel: "fixed",
    difficulty: "core",
    bestFor: ["Small images", "Appliance systems"],
    summary: "The world file lists explicitly requested packages or constraints. The solver adds dependencies from the selected Alpine branch.",
    ...curriculum(
      stage(
        "Install Alpine in sys mode",
        "Distinguish a disk-backed Alpine guest from the live system and diskless configurations.",
        capstone(
          "alpine-sys-install",
          "Alpine sys-mode receipt",
          "Install Alpine on a blank virtual disk using sys mode. Show how the installed root, bootloader, OpenRC services and APK repository differ from the live image.",
          ["setup-alpine", "sys mode", "OpenRC"],
          ["Verify the image and boot mode", "Review the target disk", "Cold boot and identify persistent state"],
        ),
        lesson(
          "install-media",
          "Select the Alpine image and storage mode",
          "Alpine offers Standard and Virtual images and can run in sys, data or diskless modes. The installer initially runs from memory, so a working login is possible before any persistent system exists. Read the Alpine installation handbook and choose sys mode for a conventional disk-backed training guest.",
          ["Virtual ISO", "setup-alpine", "sys versus diskless"],
          "Record the chosen image, digest and intended persistence mode and identify what a reboot of the live system would discard.",
        ),
        firmware,
        lesson(
          "setup-disk",
          "Review the setup-alpine disk question",
          "setup-alpine collects keyboard, network, mirror, account and disk choices through smaller setup scripts. Selecting sys for a target disk authorises repartitioning that disk. Identify the blank virtual target by its size from the installer console and record the selected repository before accepting the storage change.",
          ["setup-interfaces", "setup-apkrepos", "setup-disk"],
          "Review the proposed target against the VM disk capacity and list the setup decisions that must persist after reboot.",
          "cat /proc/partitions\ncat /etc/apk/repositories",
        ),
        lesson(
          "alpine-loader",
          "Trace the bootloader selected by setup-disk",
          "On x86 Alpine’s conventional sys installation can use Syslinux for legacy BIOS and GRUB on UEFI. The live image’s own boot menu describes a different filesystem. Match the installed boot files and ESP to the guest firmware mode before diagnosing an Alpine kernel or initramfs loading problem.",
          ["Syslinux", "GRUB EFI", "mkinitfs"],
          "On a UEFI sys guest locate the ESP and identify the installed kernel and initramfs that boot the disk.",
        ),
        lesson(
          "first-boot",
          "Identify the installed BusyBox and OpenRC system",
          "Alpine packages a compact BusyBox userspace and normally uses BusyBox init with OpenRC managing services. After removing the ISO compare the root mount, Alpine release and active runlevel. The same shell prompt in a diskless live system can otherwise hide that configuration changes are still temporary.",
          ["BusyBox init", "/etc/alpine-release", "OpenRC"],
          "Capture the installed release and root mount and show that a harmless marker survives a disk-only reboot.",
          "cat /etc/alpine-release\nmount | head\nrc-status",
        ),
      ),
      stage(
        "Maintain APK world constraints",
        "Explain package selection, stable branch repositories and APK configuration merges.",
        capstone(
          "alpine-appliance-manifest",
          "Appliance manifest",
          "Build a minimal Alpine appliance inventory from world constraints and the installed closure. Identify one transitive package and demonstrate the effect of removing a temporary dependency group.",
          ["APK world", "virtual dependency group", "branch repositories"],
          ["Record roots and branch", "Simulate a selection", "Verify the resolved package list"],
        ),
        lesson(
          "world-constraints",
          "Read /etc/apk/world as requested constraints",
          "APK records explicitly desired package constraints in /etc/apk/world and solves their dependency closure from configured repositories. Copying the installed package list back into world would turn dependencies into permanent roots. Compare world with apk info before deciding what recreates a minimal appliance.",
          ["/etc/apk/world", "dependency solver", "apk info"],
          "Pick a package absent from world and trace which requested component needs it.",
          "cat /etc/apk/world\napk info | head",
        ),
        lesson(
          "apk-branch",
          "Keep main and community on one release",
          "Alpine repository paths encode the branch and component. Mixing stable with edge testing can make a small application request bring in incompatible libraries. Use the Alpine release and package indexes to locate a supported build for the guest’s architecture before adding a repository intended for another branch.",
          ["main", "community", "edge/testing"],
          "Match every configured APK repository to the installed release and architecture and inspect the candidate for busybox.",
          "cat /etc/apk/repositories\napk --print-arch\napk policy busybox",
        ),
        lesson(
          "apk-virtual",
          "Group temporary build tools",
          "apk add --virtual creates a named dependency group whose members can be removed together after a build. A library needed by the installed program must still have a runtime dependency or another world root keeping it present. Inspect the removal simulation before dropping temporary tools from a service image.",
          ["apk add --virtual", ".build-deps", "apk del --simulate"],
          "In a clone create a temporary build-tools group and compare its simulated removal with the actual runtime libraries your program requires.",
          "# Run inside a disposable Alpine build guest.\napk add --virtual .trace-build build-base\napk info -R .trace-build\napk del --simulate .trace-build",
        ),
        lesson(
          "apk-owner",
          "Trace a BusyBox applet to its package",
          "Many standard Alpine commands are links to the BusyBox multicall executable. An applet’s accepted flags can differ from a separately packaged GNU utility. Check its link target, package ownership and built-in help before assuming that a shell snippet written for a larger distribution will work unchanged.",
          ["BusyBox applets", "apk info --who-owns", "applet help"],
          "Trace one shell utility to BusyBox and identify one documented option supported by the Alpine applet.",
          "ls -l /bin/ls\napk info --who-owns /bin/busybox\nbusybox ls --help",
        ),
        lesson(
          "apk-new",
          "Review a protected configuration change",
          "APK can preserve a locally modified configuration and place the incoming version in an .apk-new file. Alpine’s update-conf tool helps review those differences. Merge the relevant defaults before restarting the OpenRC service so the newly installed package and the still-active configuration remain compatible.",
          [".apk-new", "update-conf", "protected paths"],
          "Locate any pending .apk-new files or reproduce a comparison with scratch copies of an Alpine package configuration.",
        ),
      ),
      stage(
        "Trace OpenRC startup on Alpine",
        "Connect boot runlevels, service dependencies, configuration and logs for a small local daemon.",
        capstone(
          "alpine-boot-service-map",
          "Boot service map",
          "Map a local Alpine service from its package to its OpenRC script and runlevel. Verify startup after a cold boot and distinguish a running process from a successful application response.",
          ["rc-service", "conf.d", "runlevel membership"],
          ["Identify startup dependencies", "Record the service configuration", "Test the booted service"],
        ),
        openrcLevels,
        lesson(
          "conf-d",
          "Separate OpenRC settings from packaged scripts",
          "Alpine OpenRC scripts commonly read settings from /etc/conf.d under the same service name. Local arguments there can survive a package replacement more cleanly than an edit to the packaged init script. Read the script first to discover which variables it actually consumes and how it starts the daemon.",
          ["/etc/init.d", "/etc/conf.d", "openrc-run"],
          "Inspect one service script and match a configuration variable to the command or argument passed to its process.",
          "ls /etc/init.d\nls /etc/conf.d",
        ),
        lesson(
          "openrc-deps",
          "Read need, use and after dependencies",
          "OpenRC dependency declarations distinguish mandatory services from optional ones and ordering relationships. Merely ordering a daemon after networking does not prove that a remote endpoint is available. Read the depend function and design a local readiness check for the service’s actual input or output.",
          ["depend()", "need and use", "before and after"],
          "Draw the startup dependency graph of one installed service and identify one condition the graph cannot guarantee.",
        ),
        lesson(
          "alpine-logs",
          "Locate the configured logging destination",
          "A small Alpine sys installation may use BusyBox syslog with a memory buffer or a configured file destination. A failed service can therefore leave no systemd journal and a volatile log may vanish on reboot. Inspect syslog’s OpenRC settings and emit a marker through logger to identify the active destination.",
          ["BusyBox syslogd", "logread", "logger"],
          "Send a labelled local test message and recover it from the selected logging destination before restarting the guest.",
        ),
        serviceProbe,
      ),
      stage(
        "Build and recover a small Alpine image",
        "Reconstruct an Alpine service from branch-pinned packages and verify persistence across boot modes.",
        capstone(
          "alpine-minimal-service-image",
          "Minimal service image",
          "Build a small Alpine service root from an explicit world and release branch. Test a local fixture on a fresh guest and document which files require an overlay on a diskless deployment.",
          ["APK target roots", "musl", "lbu"],
          ["Define roots and repository branch", "Verify the running fixture", "Restore configuration on a fresh instance"],
        ),
        lesson(
          "small-image-builds",
          "Declare the inputs to a minimal root",
          "APK can populate an alternative root using an explicit repository configuration, trusted keys and an initial package database. A branch name selects a moving set of package revisions within that release. Preserve the actual resolved versions and architecture alongside world to explain differences between later builds.",
          ["apk --root", "--initdb", "trusted keys"],
          "Build a disposable Alpine root using the handbook’s bootstrap procedure and compare its world file with the resolved package manifest.",
        ),
        libcAbi,
        lesson(
          "lbu",
          "Persist diskless configuration with lbu",
          "A diskless Alpine boot reconstructs much of the system in RAM. Local Backup Utility saves selected configuration in an apkovl archive, while package availability may depend on a persistent cache or repository. A successful sys-mode backup procedure therefore needs a different persistence test on a diskless system.",
          ["lbu status", "apkovl", "local package cache"],
          "In a diskless test guest save a configuration marker in the overlay and verify it after a disconnected reboot.",
        ),
        lesson(
          "alpine-upgrade",
          "Rehearse a stable branch change",
          "An Alpine point update stays within a configured stable branch, while a branch upgrade changes the repositories the solver reads. Follow the Alpine upgrade notes for the supported hop and review local .apk-new files, kernel packages and boot artifacts. On diskless systems also update the media and overlay as documented.",
          ["APK branch upgrade", "apk upgrade --available", "diskless boot media"],
          "Clone a stable guest, document the supported target and verify the service fixture and boot kernel after rehearsal.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Read the selected stable branch", command: "cat /etc/apk/repositories" },
      { task: "Identify the APK target architecture", command: "apk --print-arch" },
      { task: "Trace the BusyBox executable to an APK", command: "apk info --who-owns /bin/busybox" },
      { task: "List scripts available to OpenRC", command: "ls /etc/init.d" },
      { task: "Read the installed Alpine version", command: "cat /etc/alpine-release" },
      { task: "Inspect pending diskless overlay changes", command: "lbu status" }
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
    ...curriculum(
      stage(
        "Install Slackware64 15.0 with setup",
        "Follow the release media’s instructions from manual partitioning through the first BSD-style startup.",
        capstone(
          "slackware-install-ledger",
          "Slackware installation ledger",
          "Install Slackware64 15.0 on a blank UEFI guest using its setup program. Record selected package series, boot files and startup services so a second operator can reproduce the install.",
          ["setup", "package series", "ELILO"],
          ["Authenticate the release media", "Prepare and record partitions", "Boot the installed system"],
        ),
        lesson(
          "install-media",
          "Read the release media before setup",
          "Slackware64 15.0 carries installation notes, README_UEFI.TXT and package series directories on its media. A full installation is a useful reference because Slackware’s native package tools do not resolve dependencies automatically. Match the signed release checksums and architecture before choosing a smaller custom selection.",
          ["Slackware-HOWTO", "README_UEFI.TXT", "package series"],
          "Record the authenticated image and identify which media document explains installation on your guest’s firmware mode.",
        ),
        firmware,
        diskMap,
        lesson(
          "setup-target",
          "Partition before running setup",
          "Slackware’s setup expects you to create the target partitions first and then assign them as swap, root and additional mount points. Select the correct installation source and package series before entering configuration. On the UEFI path preserve a FAT EFI System Partition where the configured loader can find its files.",
          ["cfdisk", "TARGET and SOURCE", "package selection"],
          "Record the partition types and setup mount assignments on a blank guest and explain how setup obtains its package series.",
        ),
        lesson(
          "first-boot",
          "Follow the Slackware64 15.0 ELILO path",
          "On the 15.0 UEFI exercise the installer offers ELILO, while legacy BIOS installations can use LILO. ELILO reads its configuration and kernel files from the ESP. After booting from disk verify the release and runlevel and keep this version-specific procedure separate from newer development-tree boot tooling.",
          ["eliloconfig", "EFI/Slackware", "/etc/inittab"],
          "Match the kernel on the ESP to the version actually running after a disk-only boot and record the default runlevel.",
          "cat /etc/slackware-version\nuname -r\ngrep initdefault /etc/inittab",
        ),
      ),
      stage(
        "Maintain Slackware package records",
        "Trace a package through pkgtools and review an official stable-branch slackpkg update.",
        capstone(
          "slackware-package-ledger",
          "Package ledger",
          "Build an inventory from Slackware’s local package records and compare it with the stable ChangeLog. Explain how to apply a published patch while retaining a record of locally built packages.",
          ["pkgtools", "slackpkg", "ChangeLog.txt"],
          ["Identify the installed build tag", "Trace its recorded paths", "Review the matching stable update"],
        ),
        lesson(
          "package-records",
          "Read an installed pkgtools record",
          "Slackware package filenames encode name, version, architecture and build, and package records include the installed file list. Slackware 15.0 stores the pkgtools database under /var/lib/pkgtools, with compatibility paths on standard installations. Inspect the actual record when tracing a file with a similarly named package.",
          ["pkgtools database", "build tag", "FILE LIST"],
          "Find the installed record for bash and identify the version, architecture and one manual page it supplies.",
          "ls /var/lib/pkgtools/packages/bash-*\nhead -25 /var/lib/pkgtools/packages/bash-*",
        ),
        lesson(
          "install-upgrade",
          "Choose installpkg or upgradepkg",
          "installpkg merges a new archive into the filesystem and records it, while upgradepkg replaces an existing package and handles files from the earlier package. Neither tool fetches an undeclared runtime dependency. Check the old and new package identifiers and the release notes before choosing the operation.",
          ["installpkg", "upgradepkg", "removepkg"],
          "Inspect two package filenames and document the appropriate operation for a first install and for a revised local build.",
        ),
        lesson(
          "slack-mirror",
          "Keep slackpkg on one release tree",
          "slackpkg reads its configured mirror from /etc/slackpkg/mirrors and uses metadata for that selected Slackware tree. The development tree called current can diverge substantially from a stable release. Check architecture, branch and signing configuration before refreshing the package list on a stable guest.",
          ["slackpkg mirrors", "stable versus current", "GPG key"],
          "Identify the enabled mirror and match its path to the guest’s architecture and release.",
          "grep -vE '^([[:space:]]*#|[[:space:]]*$)' /etc/slackpkg/mirrors\ncat /etc/slackware-version",
        ),
        lesson(
          "slack-changelog",
          "Read the stable ChangeLog and patches tree",
          "Slackware publishes package changes in ChangeLog.txt and stable fixes under the matching patches tree. A package’s upstream version may remain unchanged while its Slackware build number increases. Follow the exact archive named in the announcement before deciding that a vulnerable older build and a fixed rebuild are equivalent.",
          ["ChangeLog.txt", "patches/packages", "build revision"],
          "Pick a stable patch and compare its full package identifier with the installed record on the guest.",
        ),
        lesson(
          "new-config",
          "Review incoming .new files",
          "Slackware package install scripts commonly leave an incoming configuration as .new when a local file already exists and differs. slackpkg offers configuration review after updates. Compare the files before choosing to keep, replace or merge them, particularly when the service still reads the old filename.",
          [".new files", "doinst.sh", "slackpkg new-config"],
          "Locate pending .new files or stage a sample pair and demonstrate a review that preserves a local setting.",
          "find /etc -type f -name '*.new' 2>/dev/null",
        ),
      ),
      stage(
        "Trace Slackware startup scripts",
        "Follow SysV init into Slackware’s BSD-style rc scripts and prove how one local daemon starts.",
        capstone(
          "slackware-boot-script-atlas",
          "Boot script atlas",
          "Trace a boot on Slackware64 from inittab to a local service script. Explain the effect of its executable bit and demonstrate a reversible startup change on a clone.",
          ["inittab", "rc.M", "rc.local"],
          ["Map the runlevel path", "Find the invocation condition", "Verify one service after reboot"],
        ),
        lesson(
          "startup-scripts",
          "Follow init through rc.S and rc.M",
          "Slackware uses SysV init with BSD-style shell scripts for much of system startup. inittab associates runlevels with scripts, rc.S handles early system work and rc.M starts multiuser services. Read the actual call sites when tracing a daemon because individual services can have their own invocation conditions.",
          ["/etc/inittab", "rc.S", "rc.M"],
          "Trace one multiuser boot path from inittab into rc.M and identify where a chosen daemon becomes eligible to start.",
          "grep 'rc[.][SM]' /etc/inittab",
        ),
        lesson(
          "rc-mode",
          "Read an executable-bit service gate",
          "Many Slackware startup blocks check whether a particular rc script is executable before invoking it. The executable bit only matters when a parent script actually tests and calls that path. Inspect both sides of the relationship before assuming every executable file in rc.d will automatically run at boot.",
          ["test -x", "rc.d", "start argument"],
          "Locate an executable-bit condition inside rc.M and check the target script’s mode and accepted arguments.",
          "ls -l /etc/rc.d/rc.* | head",
        ),
        lesson(
          "rc-local",
          "Add a reversible local startup action",
          "rc.local provides a conventional location for site-specific startup commands after much of the multiuser sequence has run. Long-running foreground commands can block later commands in the script. Use an idempotent marker for the first experiment and document a separate shutdown action if the real service needs one.",
          ["rc.local", "rc.local_shutdown", "idempotent startup"],
          "Add a timestamp marker on a cloned guest and confirm that exactly one new record appears for each cold boot.",
        ),
        lesson(
          "generic-initrd",
          "Match a generic kernel with its initrd",
          "Slackware’s generic kernel normally requires an initrd containing modules needed to reach the root filesystem. The mkinitrd command generator can suggest options based on the running system. Check the intended kernel release and loader file placement so a new image is paired with its matching modules.",
          ["generic kernel", "mkinitrd_command_generator.sh", "initrd.gz"],
          "Inspect the suggested initrd command and identify the root filesystem driver and intended kernel version.",
          "sh /usr/share/mkinitrd/mkinitrd_command_generator.sh",
        ),
        serviceProbe,
      ),
      stage(
        "Produce a maintainable SlackBuild",
        "Turn upstream source into a reviewable Slackware package and test an upgrade on a clean guest.",
        capstone(
          "slackware-local-slackbuild",
          "Local SlackBuild",
          "Write a SlackBuild for a small original utility using a separate staging tree. Install and upgrade two revisions on a clean Slackware guest and verify ownership and configuration behaviour.",
          ["SlackBuild", "makepkg", "upgradepkg"],
          ["Verify source and stage files", "Build and inspect the archive", "Test upgrade and removal"],
        ),
        lesson(
          "slackbuilds",
          "Read a SlackBuilds.org entry as source",
          "SlackBuilds.org distributes reviewed build scripts and metadata for named Slackware releases. Upstream source downloads and declared additional requirements are separate inputs. Read the README, .info metadata and shell script before executing the build, then match its supported release to the training guest.",
          ["SlackBuilds.org", ".info", "REQUIRES"],
          "Choose a small entry for Slackware 15.0 and map each required input to either the release installation or an external source.",
        ),
        lesson(
          "staging",
          "Install into a temporary package tree",
          "A SlackBuild typically builds under a scratch directory and installs beneath a separate package staging root through DESTDIR or equivalent upstream support. A mistaken prefix can write into the builder’s live filesystem. Inspect the staged paths and modes before invoking makepkg on that directory.",
          ["DESTDIR", "staging root", "makepkg"],
          "Stage an executable and manual page for a local program and list the archive contents before any installation.",
          "# On a disposable Slackware builder with pkgtools, in a fresh staging tree:\nwork=$(mktemp -d)\nmkdir -p \"$work/root/usr/share/tracewise\"\nprintf 'Hello from Slackware\\n' > \"$work/root/usr/share/tracewise/message\"\n(cd \"$work/root\" && makepkg -l y -c n \"$work/trace-note-1.0-noarch-1_local.txz\")\ntar -tf \"$work/trace-note-1.0-noarch-1_local.txz\"",
        ),
        lesson(
          "slack-desc",
          "Describe and version a local archive",
          "Slackware packages carry an install/slack-desc description and a filename containing architecture and build revision. A local tag helps distinguish your rebuild from the official distribution. Change the build component for a packaging-only revision and retain the upstream version so the ledger explains what actually changed.",
          ["slack-desc", "architecture tag", "BUILD"],
          "Prepare two filenames for successive packaging revisions and check that their descriptions identify the intended utility.",
        ),
        lesson(
          "install-script",
          "Keep package setup safe on repeated upgrades",
          "An install/doinst.sh script may create links or reconcile configuration files after extraction. It can run again on an upgrade, so an unconditional rewrite may destroy administrator settings. Test initial install and replacement with a modified configuration before treating the package as suitable for an existing machine.",
          ["doinst.sh", "configuration preservation", "upgrade test"],
          "Ship a sample default, edit the installed copy on a clone and verify the next revision preserves the local value.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Read the default runlevel", command: "grep initdefault /etc/inittab" },
      { task: "Inspect bash’s installed build record", command: "ls /var/lib/pkgtools/packages/bash-*" },
      { task: "Find executable rc scripts", command: "find /etc/rc.d -maxdepth 1 -type f -executable" },
      { task: "Find incoming configuration files", command: "find /etc -type f -name '*.new' 2>/dev/null" },
      { task: "Inspect 15.0 ELILO boot files on UEFI", command: "ls /boot/efi/EFI/Slackware" },
      { task: "Inspect the suggested initrd command", command: "sh /usr/share/mkinitrd/mkinitrd_command_generator.sh" }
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
    ...curriculum(
      stage(
        "Install Kali for offline evidence review",
        "Select the correct Kali artifact and establish a disk-installed, identifiable forensic training guest.",
        capstone(
          "kali-installer-receipt",
          "Kali installer receipt",
          "Install a small Kali guest from an authenticated installer ISO. Record its package branch and prove that its systemd boot and local review workspace survive detaching the media.",
          ["Kali installer", "GRUB", "kali-rolling"],
          ["Verify signed image digests", "Choose a minimal task set", "Check the installed branch and boot"],
        ),
        lesson(
          "install-media",
          "Distinguish Kali Installer and Live images",
          "Kali distributes installer media, live images and prebuilt virtual machines with different boot workflows. The installer image is appropriate for a persistent system built through Debian Installer, while forensic live mode belongs to the live media. Use Kali’s Getting Started documentation and signed checksums for the exact artifact.",
          ["Kali Installer", "Kali Live", "SHA256SUMS.gpg"],
          "Record which image builds the guest and which separate image provides the documented live forensic boot option.",
        ),
        diskMap,
        grubEfi,
        lesson(
          "kali-tasks",
          "Select a small installer profile",
          "Kali’s installer groups desktops and tools into selectable tasks and metapackages. Selecting a large collection changes storage and future update costs without establishing that a single local evidence workflow needs it. Start with a modest desktop and document the specific packages required to inspect your own synthetic logs.",
          ["tasksel", "desktop selection", "Kali metapackages"],
          "Record the selected installer tasks and identify the packages actually needed to inspect a local text fixture.",
        ),
        lesson(
          "first-boot",
          "Record Kali’s installed identity",
          "Boot the installed amd64 UEFI guest through GRUB after detaching the installer. Kali’s systemd and APT state identify the operating environment in which evidence will be reviewed. Save the suite and service inventory separately from case data so later software changes can be distinguished from changed inputs.",
          ["kali-rolling", "systemd", "os-release"],
          "Identify the root, installed release and configured Kali suite and create a case directory under the ordinary user account.",
          "cat /etc/os-release\nfindmnt /\napt-cache policy",
        ),
      ),
      stage(
        "Scope a Kali review workstation",
        "Choose the smallest documented Kali package set that can reproduce an offline review.",
        capstone(
          "kali-forensic-workstation-manifest",
          "Forensic workstation manifest",
          "Compare two Kali metapackages and justify a minimal offline evidence-review workstation. Trace the actual parser executable to its package and record the candidate’s origin.",
          ["metapackages", "APT origins", "dpkg ownership"],
          ["Inspect metapackage relationships", "Trace parser provenance", "Save the minimal package manifest"],
        ),
        lesson(
          "curated-packages",
          "Read metapackage dependencies",
          "A Kali metapackage describes a collection through its dependencies rather than supplying all tools in its own archive. Different collections can overlap heavily. Compare kali-linux-core with the forensic tools collection using Kali’s metapackage documentation and the current APT metadata before selecting an image profile.",
          ["kali-linux-core", "kali-tools-forensics", "APT dependencies"],
          "Compare the dependency lists and select only the tools necessary for your locally generated evidence fixture.",
          "apt-cache depends kali-linux-core\napt-cache depends kali-tools-forensics",
        ),
        aptOrigin,
        aptManual,
        dpkgOwner,
        lesson(
          "kali-suite",
          "Distinguish rolling from last-snapshot",
          "Kali publishes kali-rolling and kali-last-snapshot for different update cadences. A suite name is a moving reference, so neither name by itself identifies the parser version used last month. Read the official repository guide and retain a versioned package manifest with each offline exercise.",
          ["kali-rolling", "kali-last-snapshot", "Kali archive keyring"],
          "Identify the active suite and record a parser’s complete installed version and the archive offering its candidate.",
          "apt-cache policy kali-archive-keyring\ndpkg-query -W coreutils",
        ),
      ),
      stage(
        "Preserve a synthetic evidence fixture",
        "Distinguish acquisition, read-only inspection and derived output on a local practice image.",
        capstone(
          "kali-evidence-receipt",
          "Evidence receipt",
          "Review a synthetic evidence image through a read-only workflow in Kali. Produce a receipt that another reviewer can use to verify the original bytes and reproduce the derived timeline.",
          ["forensic boot mode", "checksums", "UTC timeline"],
          ["Create a known-good fixture", "Inspect only a working copy", "Verify the original against an independent receipt"],
        ),
        lesson(
          "evidence-handling",
          "Inspect Kali Live forensic mode",
          "Kali Live’s forensic boot option is designed to avoid automatic disk mounting and swap use. That behaviour belongs to the selected live boot mode and must be verified in the running environment. Use a synthetic virtual disk and inspect mount and swap state before attaching meaning to an unchanged hash.",
          ["Kali Live forensic mode", "automatic mounts", "swap"],
          "Boot the separate live image in forensic mode and document the mount and swap state of a disposable fixture disk.",
          "findmnt\ncat /proc/swaps",
        ),
        fixtureHash,
        timeEvidence,
        lesson(
          "readonly-image",
          "Use a read-only view of a known image",
          "A filesystem mounted read-only may still involve journal recovery depending on the filesystem and options. An independently write-protected source or read-only backing image provides another boundary. Use a small, clean synthetic filesystem, retain its original digest and carry out any required replay on a disposable copy.",
          ["read-only backing device", "journal replay", "working image"],
          "Inspect a clean synthetic image through a verified read-only device and compare its digest before and after detaching it.",
        ),
        lesson(
          "derived",
          "Keep parser output outside the source tree",
          "A parser can create indexes, caches or normalised exports even when its input files are opened only for reading. Give derived data its own writable directory and record tool versions and arguments. This permits a second analyst to delete and reproduce outputs without altering the source fixture or its receipt.",
          ["derived directory", "parser version", "repeatable manifest"],
          "Parse a synthetic text log twice into fresh output directories and explain every difference in the resulting files.",
        ),
      ),
      stage(
        "Build a Kali live review image",
        "Review a minimal live-build configuration and verify its offline evidence workflow after boot.",
        capstone(
          "kali-review-image",
          "Offline review image",
          "Build a small Kali Live image using Kali’s documented live-build configuration. Boot it offline and verify both the installed package manifest and the output for a known local fixture.",
          ["live-build", "Kali package lists", "offline verification"],
          ["Record the configuration revision", "Build and hash the ISO", "Cold boot and repeat the fixture test"],
        ),
        lesson(
          "reproducible-images",
          "Start from Kali’s documented live-build tree",
          "Kali publishes configuration and build instructions for custom live images. The configuration revision, selected variant and archive state all affect the result. Record each before modifying a package list so a later maintainer can distinguish your changes from a new upstream live-build baseline.",
          ["live-build-config", "variant", "configuration revision"],
          "Identify the chosen variant and package list in a local copy of the official configuration and save its upstream revision.",
        ),
        lesson(
          "kali-image-inputs",
          "Record the packages the build resolved",
          "A pinned live-build configuration still fetches packages from whatever archive state is selected for that build. Two builds from the same source revision can therefore contain different tool versions. Preserve the resolved manifest, archive settings and generated ISO digest alongside the fixture used for acceptance.",
          ["archive state", "binary package manifest", "ISO digest"],
          "Compare the manifest inside a built image with its requested package list and explain one transitive dependency.",
        ),
        aptHealth,
        lesson(
          "offline-boot",
          "Verify a live image without network access",
          "An image that built successfully can still lack a parser dependency or expect to fetch data during normal use. Boot the finished ISO with the VM network disconnected and the synthetic fixture attached separately. Use a fresh session for a second run to expose accidental dependencies on persistent caches.",
          ["live squashfs", "disconnected VM", "fresh session"],
          "Run the fixture review after two independent offline boots and compare output and package versions across sessions.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Inspect the forensic metapackage", command: "apt-cache depends kali-tools-forensics" },
      { task: "Locate Kali archive keyring metadata", command: "apt-cache policy kali-archive-keyring" },
      { task: "Check for active swap before inspecting a fixture", command: "cat /proc/swaps" },
      { task: "Record review time in UTC", command: "date -u '+%Y-%m-%dT%H:%M:%SZ'" },
      { task: "Identify read-only block devices", command: "lsblk -o NAME,TYPE,RO,MOUNTPOINTS" },
      { task: "Record the installed hashing package", command: "dpkg-query -W coreutils" }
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
    ...curriculum(
      stage(
        "Install Parrot Home for local analysis",
        "Choose a Parrot edition and verify its Calamares storage, boot and repository decisions.",
        capstone(
          "parrot-home-baseline",
          "Parrot Home baseline",
          "Install Parrot Home on a blank UEFI guest and document the evidence needed to distinguish it from the live session. Record its edition, GRUB path and Parrot repository suite.",
          ["Parrot Home", "Calamares", "APT"],
          ["Verify the edition image", "Review the target disk", "Identify the installed release and suite"],
        ),
        lesson(
          "install-media",
          "Choose Home or Security for the workload",
          "Parrot Home and Security share a distribution base but ship different default tool collections. For a local log-review machine, Home lets the analyst justify additional packages individually. Use the Parrot documentation for the desktop installer and verify the checksum for the selected edition and architecture.",
          ["Home Edition", "Security Edition", "Parrot documentation"],
          "Choose an edition for a synthetic log-review exercise and justify the selection using the image contents and expected footprint.",
        ),
        diskMap,
        firmware,
        grubEfi,
        lesson(
          "first-boot",
          "Read the installed Parrot repository file",
          "After the Calamares install boots through GRUB, check the release identity, systemd target and Parrot archive definitions. The suite in the shipped parrot.list identifies the repository generation used by this guest. An Ubuntu or Kali sources example can look familiar while selecting incompatible archive contents.",
          ["parrot.list", "Parrot archive suite", "systemd target"],
          "Record the suite and components from the installed guest and match them to the Parrot software-management guide.",
          "cat /etc/os-release\ncat /etc/apt/sources.list.d/parrot.list\nsystemctl get-default",
        ),
      ),
      stage(
        "Select tools for Parrot Home",
        "Trace the effect of a Parrot metapackage and document a minimal offline parser installation.",
        capstone(
          "parrot-edition-comparison",
          "Edition comparison",
          "Compare a Parrot Home installation with the package collection described for Security Edition. Document the smallest selection that can reproduce a local log review and its archive provenance.",
          ["Parrot editions", "metapackage dependencies", "APT simulation"],
          ["Identify the edition baseline", "Review the proposed dependency graph", "Verify the selected parser locally"],
        ),
        lesson(
          "edition-selection",
          "Estimate the cost of an edition-wide collection",
          "Parrot makes broader software collections available through metapackages including parrot-tools-full. The metapackage’s own archive size says little about the disk space or dependencies of its full closure. Inspect the relationships and simulate installation before choosing individual tools for a small offline workflow.",
          ["parrot-tools-full", "dependency closure", "APT simulation"],
          "Compare a simulated metapackage installation with one small parser and explain which additional dependencies your fixture exercises.",
          "apt-cache show parrot-tools-full\napt-get -s install parrot-tools-full | tail -20",
        ),
        aptSources,
        aptManual,
        aptOrigin,
        lesson(
          "parrot-tool-version",
          "Record an analysis tool’s build identity",
          "Two editions can provide the same parser from the same repository while differing in what was preinstalled. To reproduce a result record the executable path, owning package and reported tool version. This also exposes wrappers or user-installed commands that shadow the packaged version earlier on PATH.",
          ["command -v", "dpkg-query -S", "package version"],
          "Trace sha256sum to its installed package and compare the binary’s version output with the Debian-style package version.",
          "command -v sha256sum\ndpkg-query -S /usr/bin/sha256sum\ndpkg-query -W coreutils",
        ),
      ),
      stage(
        "Build a Parrot offline case workspace",
        "Keep case originals immutable to the review user and make derived outputs reproducible.",
        capstone(
          "parrot-case-workspace",
          "Case workspace",
          "Configure a Parrot guest for offline review of an invented case. Have a second local account verify the source receipt and reproduce a timeline without writing into the original directory.",
          ["Unix permissions", "independent receipts", "timezone handling"],
          ["Allocate source and output directories", "Prove access as the review user", "Reproduce and verify the timeline"],
        ),
        lesson(
          "workspace-isolation",
          "Separate the evidence owner from the review account",
          "The ordinary desktop user on Parrot can own writable analysis output while a separate account owns the original fixtures. Directory write permission controls removal or replacement of filenames even when a file itself is read-only. Check the entire directory path and test access as the actual review user.",
          ["directory ownership", "group access", "sudo boundary"],
          "Create original and derived areas for two local accounts and test whether the reviewer can replace a disposable source filename.",
        ),
        fixtureHash,
        timeEvidence,
        lesson(
          "parrot-network",
          "Verify a disconnected review session",
          "A privacy-oriented desktop still has network interfaces and services whose state depends on its configuration. Disconnect the VM adapter for this local exercise and check routes and active listeners separately. Use Parrot’s ordinary systemd service inventory to explain any loopback process that remains visible.",
          ["VM adapter state", "ip route", "systemd services"],
          "Demonstrate that the local fixture remains usable in a disconnected Parrot guest and identify any loopback-only service.",
          "ip -brief address\nip route\nss -lnt",
        ),
        homeBackup,
      ),
      stage(
        "Validate a Parrot rolling update",
        "Apply the distribution-supported upgrade on a clone and distinguish tool changes from input changes.",
        capstone(
          "parrot-analysis-regression-pack",
          "Analysis regression pack",
          "Test a Parrot upgrade against a fixed offline log fixture and a retained expected timeline. Document changed package versions and prove that the original receipt remains valid.",
          ["parrot-upgrade", "normalised outputs", "package manifest"],
          ["Freeze the input and baseline", "Upgrade the clone using Parrot tooling", "Compare outputs and explain differences"],
        ),
        lesson(
          "update-validation",
          "Use the Parrot distribution upgrade wrapper",
          "The Parrot software-management guide recommends parrot-upgrade for whole-system transitions. It drives APT with the project’s chosen parameters, while the active Parrot repository configuration determines the candidate set. Review release announcements and preserve a clone before changing a known-good analysis environment.",
          ["parrot-upgrade", "Parrot release notes", "APT candidate set"],
          "Record the wrapper’s owning package and the active suite, then use the supported procedure on a clone.",
          "command -v parrot-upgrade\napt-cache policy",
        ),
        aptPlan,
        debConfig,
        lesson(
          "normalise-output",
          "Separate presentation changes from data loss",
          "A parser update may alter column order, locale-sensitive text or timestamp formatting without changing the underlying events. Preserve raw output as well as a documented normalised representation. Comparing both on Parrot before and after the upgrade can reveal a dropped event that a simple exit-code test misses.",
          ["LC_ALL", "UTC conversion", "event identity"],
          "Compare raw output, normalised event count and known fixture identifiers across the two package versions.",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Read the shipped Parrot repository suites", command: "cat /etc/apt/sources.list.d/parrot.list" },
      { task: "Inspect the edition-wide package collection", command: "apt-cache depends parrot-tools-full" },
      { task: "Locate the supported distribution upgrader", command: "command -v parrot-upgrade" },
      { task: "Identify the package supplying sha256sum", command: "dpkg-query -S /usr/bin/sha256sum" },
      { task: "Check routes in the offline review guest", command: "ip route" },
      { task: "Review local listening sockets", command: "ss -lnt" }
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
    ...curriculum(
      stage(
        "Install a Silverblue deployment",
        "Boot an Atomic Desktop guest and distinguish the OSTree deployment from its writable state.",
        capstone(
          "fedora-silverblue-install-map",
          "Deployment installation map",
          "Install Fedora Silverblue with supported automatic storage on an amd64 UEFI guest. Record the booted deployment checksum and locate system files, mutable configuration and home data.",
          ["Anaconda", "OSTree", "GRUB"],
          ["Authenticate the Silverblue ISO", "Review automatic storage", "Map the booted filesystem"],
        ),
        lesson(
          "install-media",
          "Select the Silverblue Atomic Desktop image",
          "Silverblue uses a versioned operating-system tree with a GNOME desktop. Workstation installation media supplies a different system update workflow even though the login session looks similar. Follow the Fedora Silverblue Installation guide and verify the signed checksum for the Silverblue image before entering Anaconda.",
          ["Fedora Atomic Desktops", "Silverblue Installation guide", "Anaconda"],
          "Record the verified Silverblue artifact and identify the command that will distinguish its installed host from Workstation.",
        ),
        firmware,
        diskMap,
        lesson(
          "atomic-storage",
          "Review automatic partitioning and boot storage",
          "Silverblue’s deployment model imposes constraints on manual mount layouts, particularly paths that redirect into /var. Use the documented automatic layout for this exercise. On amd64 UEFI the normal Fedora GRUB boot path selects a deployment-specific entry, so inspect the boot and EFI partitions separately from the system tree.",
          ["Anaconda automatic layout", "GRUB deployment entries", "OSTree sysroot"],
          "Annotate the installer storage proposal and identify the partitions used before the selected deployment starts.",
        ),
        lesson(
          "first-boot",
          "Find the deployment marked as booted",
          "rpm-ostree status separates the deployment now running from other downloaded or pending deployments. Its origin ref and checksum describe the base more precisely than the Fedora release number. After ejecting the ISO write those values down and check where the writable home directory resolves.",
          ["rpm-ostree status", "origin ref", "/var/home"],
          "Record the booted checksum, branch and home location and confirm them after a second disk-only boot.",
          "rpm-ostree status\nreadlink -f /home\nfindmnt /",
        ),
      ),
      stage(
        "Place applications in the right Silverblue layer",
        "Distinguish a Flatpak, a container tool and a package that really needs host integration.",
        capstone(
          "fedora-silverblue-desktop-app-manifest",
          "Desktop app manifest",
          "Trace two Silverblue applications to their installation scope and update source. Justify the placement of a graphical editor, a compiler and a service that needs host integration.",
          ["Flatpak", "Toolbx", "RPM layering"],
          ["Inspect app identifiers and remotes", "Record permission grants", "Document where each update is applied"],
        ),
        lesson(
          "desktop-application-layers",
          "Choose between Flatpak, Toolbx and the host",
          "Silverblue provides separate software environments for graphical apps, development tools and system components. A Flatpak runtime has its own updates, while a toolbox has an ordinary container package database and host layering produces a new deployment. Choose the boundary based on the integration the software actually needs.",
          ["Flatpak runtime", "Toolbx container", "rpm-ostree layer"],
          "Assign a drawing app, a build tool and a hardware service to suitable environments and explain each integration requirement.",
        ),
        flatpakOrigin,
        flatpakAccess,
        lesson(
          "flatpak-runtime",
          "Trace an app to a runtime branch",
          "Several Flatpaks can share a runtime branch even when their applications update separately. Removing an application may therefore leave a runtime needed by other apps. Inspect application IDs, runtime refs and installation scope before claiming an OS rollback restored the previous graphical application version.",
          ["runtime branch", "flatpak list --runtime", "application installation"],
          "Match an installed or remote application to its runtime ref and explain which operation updates that runtime.",
          "flatpak list --app --columns=application,runtime\nflatpak list --runtime",
        ),
        lesson(
          "layer-request",
          "Read requested layered packages",
          "rpm-ostree can layer a host RPM over the base tree and retain that package request for future deployments. Installing an ordinary application this way adds dependency resolution to future host updates. Inspect status for requested layers and distinguish a package already present in the base from a local request.",
          ["LayeredPackages", "base image", "pending deployment"],
          "Inspect the installed host for package layers and explain why a compiler used only for one project can live in Toolbx.",
          "rpm-ostree status -v",
        ),
      ),
      stage(
        "Develop in a Silverblue toolbox",
        "Prove which files and packages belong to a Toolbx container and which belong to the host.",
        capstone(
          "fedora-silverblue-disposable-build-room",
          "Disposable build room",
          "Compile a local program in a named Silverblue toolbox and recreate the environment in a second container. Show why the source survives replacement and where the compiler was installed.",
          ["toolbox", "Podman", "shared home"],
          ["Record the container image", "Build a fixture in shared home", "Rebuild in a fresh toolbox"],
        ),
        lesson(
          "development-containers",
          "Create and enter a named toolbox",
          "Toolbx uses Podman to provide a mutable development environment integrated with the desktop account. The container has its own RPM database while the working directory and home can be shared. Name the toolbox and record its release so a future shell can be identified before running a DNF transaction.",
          ["toolbox create", "toolbox enter", "container RPM database"],
          "Create a named toolbox and compare os-release and an installed package on the host and inside the container.",
          "toolbox list\npodman images",
        ),
        lesson(
          "toolbox-build",
          "Install build dependencies inside the container",
          "DNF in a Fedora toolbox can install a compiler and headers without composing a new Silverblue host deployment. A project stored under the shared home is still writable from the host. Compare the tool’s path and the host deployment checksum before and after the build to verify which environment changed.",
          ["DNF in Toolbx", "compiler toolchain", "host checksum"],
          "Compile a small program inside the toolbox and show that the source and output are visible from a normal host terminal.",
          "# Inside a Fedora toolbox, from a disposable project directory in your home:\nsudo dnf install gcc\nprintf '%s\\n' '#include <stdio.h>' 'int main(void) { puts(\"toolbox build\"); }' > hello.c\ngcc -Wall -Wextra hello.c -o hello\n./hello",
        ),
        lesson(
          "toolbox-boundary",
          "Inspect the shared home boundary",
          "Toolbx is intentionally integrated with the user session and is unsuitable as a boundary for untrusted code. Changes to a shared home file can persist after the container is removed. Use a scratch file to establish which paths are shared and which belong only to the container filesystem.",
          ["bind mounts", "shared home", "container root"],
          "Create one marker in the shared home and another under the toolbox’s /tmp and compare their visibility from the host.",
        ),
        lesson(
          "toolbox-runtime",
          "Check a binary’s host runtime requirements",
          "A binary produced in a toolbox may depend on libraries supplied only by that container or by a newer Fedora release. Seeing the output file from the host does not establish that it can execute there. Inspect the dynamic dependencies of your own test binary and run the fixture in the intended runtime environment.",
          ["ELF loader", "shared libraries", "Fedora release mismatch"],
          "Build your own program inside the toolbox and compare its library resolution and output inside and outside it.",
        ),
        lesson(
          "toolbox-recreate",
          "Recreate a toolbox from recorded inputs",
          "A long-lived toolbox accumulates interactive DNF installs that are easy to forget. Keep the image release and explicit compiler and library package choices with the project, then construct another named toolbox independently. Compare fixture output as well as package versions before removing the original environment.",
          ["toolbox image", "explicit DNF packages", "rebuild fixture"],
          "Recreate the project in a second toolbox and list any undeclared package required to repeat the original build.",
        ),
      ),
      stage(
        "Rebase and roll back a Silverblue deployment",
        "Trace an atomic system update through staging, reboot and rollback with independent data checks.",
        capstone(
          "fedora-silverblue-deployment-rehearsal",
          "Deployment rehearsal",
          "Stage an upgrade on a Silverblue clone and boot both the new and previous deployments. Record the checksums and explain which home, Flatpak and toolbox changes survive rollback.",
          ["rpm-ostree", "deployment pinning", "OSTree refs"],
          ["Record booted and pending trees", "Verify both boots", "Test markers in shared writable state"],
        ),
        lesson(
          "atomic-deployments",
          "Separate a staged tree from the running root",
          "rpm-ostree upgrade normally prepares a new deployment without changing the running system tree. A reboot selects the new deployment and normally leaves the previous deployment available. Read the booted marker before and after reboot to distinguish a completed download from a successfully booted operating system.",
          ["rpm-ostree upgrade", "pending deployment", "booted checksum"],
          "Stage an available update on the clone and compare status and kernel release on both sides of the reboot.",
          "rpm-ostree status\nostree admin status",
        ),
        lesson(
          "etc-merge",
          "Inspect configuration across deployments",
          "Silverblue stores vendor defaults under /usr/etc and merges configuration into the deployment’s writable /etc. Persistent application and user data under /var follow a different lifetime. Put harmless markers in both places on a clone and track exactly which change survives choosing a previous deployment.",
          ["/usr/etc", "three-way merge", "shared /var"],
          "Compare one vendor default with its active configuration and document the fate of two markers after switching deployments.",
          "ostree admin config-diff",
        ),
        lesson(
          "pin-deployment",
          "Pin a known-good deployment",
          "Silverblue retains a limited deployment history and a later upgrade can displace an old fallback. OSTree supports pinning an identified deployment so normal cleanup retains it. Re-read indices immediately before changing a pin because their ordering can change after each newly staged deployment.",
          ["ostree admin pin", "deployment index", "cleanup"],
          "Identify the working deployment by checksum, pin it on the clone and check the marker after staging another deployment.",
        ),
        lesson(
          "rebase",
          "Select the documented Fedora target ref",
          "A Silverblue rebase changes the tracked operating-system ref, while Flatpak remotes and toolbox images follow separate lifecycles. Check Fedora’s Silverblue upgrade guide and the architecture-specific target branch. Verify layered package compatibility and retain a working deployment before approving the move.",
          ["rpm-ostree rebase", "remote refs", "layer compatibility"],
          "List available Silverblue refs for the configured remote and identify the supported next release for the guest.",
          "ostree remote list\nrpm-ostree status",
        ),
        restoreTest,
      ),
    ),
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
      { task: "Inspect requested host layers", command: "rpm-ostree status -v" },
      { task: "Review local deployment configuration changes", command: "ostree admin config-diff" },
      { task: "List OSTree remotes", command: "ostree remote list" },
      { task: "Check the writable home location", command: "readlink -f /home" },
      { task: "Map apps to their Flatpak runtimes", command: "flatpak list --app --columns=application,runtime" },
      { task: "Check for a host update", command: "rpm-ostree upgrade --check" }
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
    summary: "FreeBSD maintains its kernel and base userland together. Build a ZFS-root system, choose its base update method, run a service in a jail and prove which datasets follow a boot-environment rollback.",
    ...curriculum(
      stage(
        "Install FreeBSD on a ZFS root",
        "Use bsdinstall to create an amd64 UEFI guest with a recorded base-system update method.",
        capstone(
          "freebsd-install-map",
          "FreeBSD boot map",
          "Install a FreeBSD RELEASE guest with a guided ZFS root. Trace firmware through loader.efi to the selected boot environment and identify how the installed base will receive updates.",
          ["bsdinstall", "loader.efi", "ZFS root"],
          ["Verify release media", "Record distribution and partition choices", "Boot from disk and identify the root dataset"],
        ),
        lesson(
          "install-media",
          "Match FreeBSD media to the install source",
          "The FreeBSD Handbook distinguishes bootonly, disc and memstick artifacts as well as RELEASE and development snapshots. A bootonly installation needs a reachable distribution source. Choose the amd64 RELEASE image appropriate to the virtual device and compare it with the project’s signed release checksum announcement.",
          ["FreeBSD Handbook", "bootonly versus disc1", "RELEASE"],
          "Record the image type, architecture and verified digest and explain whether packages or base sets must come from the network.",
        ),
        lesson(
          "bsdinstall-type",
          "Identify the chosen base installation method",
          "FreeBSD 15 bsdinstall offers traditional distribution sets and a package-based base system. This choice changes how the installed kernel and userland receive updates. Record the actual method in the build notes and follow the matching Handbook instructions before treating a third-party pkg inventory as a complete system manifest.",
          ["distribution sets", "pkgbase", "bsdinstall"],
          "Choose a documented installation type and identify the update mechanism for its base separately from third-party packages.",
        ),
        lesson(
          "zfs-guided",
          "Read the guided ZFS proposal",
          "bsdinstall’s guided ZFS route asks for a pool topology and the disks it may initialise. A stripe on one virtual disk is sufficient to study boot environments but provides no redundancy. Review the disk identity, swap and EFI partitions before accepting the proposal and record the name of the root pool.",
          ["Auto ZFS", "pool topology", "GPT partitions"],
          "Draw the proposed GPT and pool layout and confirm that only the blank guest disk will be initialised.",
        ),
        lesson(
          "freebsd-loader",
          "Trace the FreeBSD EFI loader",
          "On amd64 UEFI FreeBSD uses its own loader.efi on the EFI System Partition to load the kernel and modules. Boot-time loader settings and later rc service settings have separate files and consumers. Check the actual EFI entry and ZFS boot dataset before trying Linux-specific GRUB recovery procedures.",
          ["loader.efi", "/boot/loader.conf", "zpool bootfs"],
          "Trace the firmware entry to the EFI loader and identify which pool property points toward the bootable dataset.",
          "efibootmgr -v\nzpool get bootfs",
        ),
        lesson(
          "first-boot",
          "Read kernel and userland versions",
          "FreeBSD can temporarily have different installed-kernel, running-kernel and userland patch levels, especially across an update awaiting reboot. freebsd-version reports these separately. After ejecting the media compare them with the mounted ZFS root and the enabled rc services to establish the installation baseline.",
          ["freebsd-version -kru", "mount -p", "BSD rc"],
          "Capture the three version observations and identify the mounted root dataset after a cold boot.",
          "freebsd-version -kru\nmount -p\nservice -e",
        ),
      ),
      stage(
        "Maintain FreeBSD base, packages and ports",
        "Determine where a utility came from and choose a consistent repository and update policy.",
        capstone(
          "freebsd-base-system-inventory",
          "Base system inventory",
          "Trace one FreeBSD base command and one third-party executable to their update sources. Explain the effect of the chosen base installation method and pkg repository branch.",
          ["pkg", "Ports Collection", "base updates"],
          ["Identify the base format", "Trace the application origin", "Document the repository ABI and branch"],
        ),
        lesson(
          "base-and-packages",
          "Separate base provenance from applications",
          "FreeBSD develops its kernel and base userland together while the Ports Collection supplies third-party software. On a traditional distribution-set install a base executable can legitimately have no pkg owner. On a pkgbase install base components also have package records, so establish the base format before interpreting a failed query.",
          ["distribution sets", "pkg which", "/usr/local"],
          "Compare the ownership results for a base command and an installed third-party executable and explain both outcomes.",
          "freebsd-version -u\npkg which /bin/sh\npkg info",
        ),
        lesson(
          "pkg-repo",
          "Read the effective pkg repository",
          "FreeBSD binary packages are built for an ABI and a repository branch such as quarterly or latest. Those branches can carry different versions despite identical RELEASE installations. Inspect the effective repository URLs and ABI with pkg before mixing a local ports build with precompiled dependencies.",
          ["pkg -vv", "quarterly", "latest"],
          "Record the ABI and repository URL and explain how they constrain candidate packages on this guest.",
          "pkg -vv",
        ),
        lesson(
          "ports-options",
          "Decide when a port needs a local build",
          "A port describes how to fetch, patch, configure and stage upstream software. Binary packages are produced from ports using a selected set of options. Compare the port’s options and branch with the available binary before choosing a local build whose dependency options may differ from repository defaults.",
          ["ports origin", "make showconfig", "package options"],
          "Inspect an installed package’s origin and compare its build options with the matching port on the same branch.",
          "pkg query '%n %v %o' | head",
        ),
        lesson(
          "pkg-audit",
          "Check the installed set against VuXML",
          "FreeBSD pkg audit compares package versions with published vulnerability records. Its answer depends on the freshness of the local advisory database and the installed versions. Match an applicable advisory to its affected range and package origin before selecting a maintenance window or recording a clean baseline.",
          ["pkg audit -F", "VuXML", "affected version ranges"],
          "Refresh the advisory data on a connected guest and document the checked package set and result, including a clean report.",
          "pkg audit",
        ),
        lesson(
          "freebsd-updates",
          "Choose the update tool for the base",
          "For supported RELEASE installations using traditional sets the Handbook documents freebsd-update for binary base updates. A package-based installation follows its configured base package repository instead. A running kernel can remain older than its installed replacement until reboot, so verify the three version observations after maintenance.",
          ["freebsd-update", "pkgbase repository", "kernel patch level"],
          "Write a base update procedure for the installed method and identify when a reboot and separate application update are required.",
        ),
      ),
      stage(
        "Run a local service in a FreeBSD jail",
        "Connect rc configuration, jail identity and service visibility to a tested local endpoint.",
        capstone(
          "freebsd-jailed-status-page",
          "Jailed status page",
          "Serve a local status document from a FreeBSD jail and verify it from the host. Record the jail identity, rc settings and mount boundaries that explain which state the host still controls.",
          ["jail.conf", "rc.conf", "jexec"],
          ["Prepare the jail root", "Enable a local service inside it", "Probe the response and inspect processes"],
        ),
        lesson(
          "startup-and-isolation",
          "Enable services through rc.conf",
          "FreeBSD’s rc framework reads service definitions and combines defaults with administrator settings from rc.conf. sysrc provides a way to inspect or change persistent variables while service controls an instance now. A successful onestart bypasses the usual enablement check and alone cannot prove that the service returns after boot.",
          ["sysrc", "service onestart", "/etc/rc.conf"],
          "Choose an installed rc service and show its enable variable, current state and the setting that controls the next boot.",
          "sysrc -a\nservice -e",
        ),
        lesson(
          "jail-root",
          "Prepare a matching jail userland",
          "A jail runs its own userland and filesystem view while sharing the host FreeBSD kernel. The Handbook’s thick jail procedure installs a suitable release userland into a dedicated root. Match the supported host and jail versions and choose an isolated dataset so the jail’s files can be managed independently.",
          ["thick jail", "host kernel ABI", "jail root dataset"],
          "Prepare a test jail root for the host’s release and identify one component shared with the host and one supplied by the jail.",
        ),
        lesson(
          "jail-definition",
          "Read the jail.conf boundary",
          "A jail definition gives the instance a path, hostname, network arrangement and startup commands. An inherited network configuration and a VNET jail expose different interfaces. Use the Handbook’s documented local setup and record mount permissions before assuming a jailed service can see host files or bind any host address.",
          ["jail.conf", "ip4.addr", "VNET"],
          "Diagram a local-only jail’s address and filesystem view and match the declared name to the live jail ID.",
          "jls",
        ),
        lesson(
          "jail-process",
          "Compare host and jail process views",
          "The host can enumerate running jails and enter a selected one with jexec. Inside, process and filesystem views are restricted by the jail boundary while kernel identity remains shared. Run a small local responder inside the jail and compare its socket and process identity from both perspectives.",
          ["jls", "jexec", "sockstat"],
          "Identify your responder in the jail, then show its jail ID and listening address from the host.",
          "jls -v\nsockstat -4 -l",
        ),
        lesson(
          "jail-persistence",
          "Separate service startup from jail startup",
          "A service enabled in a jail starts only when that jail’s userland startup sequence runs. The host must also be configured to start the jail itself. Test both layers after a host reboot and retain the status document outside volatile paths so a successful probe establishes meaningful persistence.",
          ["jail_enable", "jail rc.conf", "host reboot"],
          "Cold boot the test host and independently verify the jail identity, service enablement and contents of the local response.",
        ),
      ),
      stage(
        "Rehearse ZFS boot-environment recovery",
        "Use bectl and dataset evidence to predict which state returns when a FreeBSD boot environment changes.",
        capstone(
          "freebsd-boot-environment-drill",
          "Boot environment drill",
          "Create and boot a second FreeBSD ZFS boot environment on a clone. Verify the base-system marker and a separate application dataset across a return to the original environment.",
          ["bectl", "ZFS datasets", "bootfs"],
          ["Map mounted datasets", "Boot the alternate environment", "Check both markers after recovery"],
        ),
        lesson(
          "zfs-boot-environments",
          "Identify the active boot environment",
          "bectl lists boot environments and identifies the environment active now and the one selected for reboot. These can differ after activation. Compare the markers with the mounted root dataset and pool bootfs property before editing a configuration or predicting which environment the firmware path will reach.",
          ["bectl list", "active now and on reboot", "zpool bootfs"],
          "Record both activation markers and match the running root dataset to the corresponding boot environment.",
          "bectl list\nzfs list -o name,mountpoint\nzpool get bootfs",
        ),
        lesson(
          "be-clones",
          "Create a bootable clone before maintenance",
          "A boot environment uses ZFS snapshot and clone mechanisms to retain an alternative root without immediately copying every block. Changed blocks consume additional space over time. Check free pool capacity and give the environment a meaningful name before a base update that might require returning to the earlier root.",
          ["bectl create", "copy-on-write", "zpool capacity"],
          "Create a named pre-update boot environment on the guest and compare referenced and used space before making a change.",
        ),
        lesson(
          "be-boundary",
          "Find datasets outside the boot environment",
          "FreeBSD’s guided ZFS layout may place home directories, logs, jail roots or application data on separate datasets. Switching the root boot environment will not automatically restore these datasets to an earlier point. Inspect actual mountpoints and snapshot policy before treating a root rollback as an application database restore.",
          ["zfs list", "mountpoint property", "separate jail datasets"],
          "Place two markers on distinct disposable datasets and predict which will follow the boot environment and which will persist.",
          "zfs list -o name,used,refer,mountpoint",
        ),
        lesson(
          "temporary-be",
          "Test a one-boot activation",
          "bectl supports temporary activation for the next boot on supported setups. This lets a clone test an alternate environment while retaining a normal default for later starts. Save the selection state before reboot and verify the running kernel, userland and dataset after boot instead of trusting the menu label alone.",
          ["bectl activate -t", "one-boot selection", "freebsd-version"],
          "Boot a named test environment once and record the active and next-boot markers after two consecutive restarts.",
        ),
        lesson(
          "be-handoff",
          "Recover with independent application evidence",
          "After a boot-environment switch, the selected root may contain older service binaries reading newer data from a shared dataset. A clean boot and correct kernel version cannot establish application compatibility. Compare a read-only fixture, its expected checksum and the service output before promoting the recovered environment.",
          ["dataset compatibility", "service fixture", "independent backup"],
          "Return to the original environment and verify both a base marker and a jailed service response from its separate dataset.",
          "# After each boot on the FreeBSD test host:\nbectl list\nfreebsd-version -kru\njls\nzfs list -o name,mounted,mountpoint",
        ),
      ),
    ),
    cheatsheet: [
      {
        task: "System version",
        command: "freebsd-version"
      },
      {
        task: "Packages known to pkg",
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
      { task: "Compare installed kernel, running kernel and userland", command: "freebsd-version -kru" },
      { task: "List package origins", command: "pkg query '%n %v %o'" },
      { task: "Inspect the active jail inventory", command: "jls -v" },
      { task: "Find IPv4 listeners on the host", command: "sockstat -4 -l" },
      { task: "Identify bootable pool roots", command: "zpool get bootfs" },
      { task: "Map ZFS datasets to mountpoints", command: "zfs list -o name,refer,mountpoint" }
    ]
  }
]

