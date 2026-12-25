export type OsCategory = 'Ubuntu & Linux' | 'Ethical Hacking' | 'Privacy & Forensics' | 'Virtual Machines';

export interface OsDownloadEntry {
  id: string;
  name: string;
  shortTag: string;
  category: OsCategory;
  version: string;
  architecture: string;
  fileSize: string;
  ramRequirement: string;
  storageRequirement: string;
  summarySo: string;
  summaryEn: string;
  highlights: string[];
  officialDownloadUrl: string;
  vmImageUrl?: string;
  shaNote: string;
  accentBg: string;
  accentText: string;
  recommendedForBeginners?: boolean;
  terminalSimEnv?: 'ubuntu' | 'kali' | 'debian';
  videoTutorial?: {
    youtubeId: string;
    title: string;
    subtitle: string;
    duration: string;
    imageUrl: string;
    coverAccent: 'royal' | 'amber' | 'sky' | 'emerald';
  };
}

export const OS_DOWNLOADS: OsDownloadEntry[] = [
  {
    id: 'os-ubuntu',
    name: 'Ubuntu Desktop 24.04.1 LTS',
    shortTag: 'Linux Ubuntu',
    category: 'Ubuntu & Linux',
    version: '24.04.1 LTS (Noble Numbat)',
    architecture: '64-bit (x86_64) ISO',
    fileSize: '5.8 GB',
    ramRequirement: '4 GB RAM min (8 GB ideal)',
    storageRequirement: '25 GB Free Disk',
    summarySo:
      'Nidaamka Linux ee ugu caansan uguna fudud bilowga: ku baro terminal-ka, bash scripting, server hardening, iyo dejinta lab-ka amniga.',
    summaryEn:
      'The most popular beginner-friendly Linux OS for learning terminal commands, Python/Bash scripting, networking, and server security.',
    highlights: [
      'Official Canonical LTS (5 years security updates)',
      'Ku shub VirtualBox, VMware, ama Dual Boot',
      'Ku habboon barashada Linux commands & Docker labs',
    ],
    officialDownloadUrl: 'https://ubuntu.com/download/desktop',
    shaNote: 'Verify ISO integrity cleanly using sha256sum before booting.',
    accentBg: 'bg-[#FFF7ED]',
    accentText: 'text-[#EA580C]',
    recommendedForBeginners: true,
    terminalSimEnv: 'ubuntu',
    videoTutorial: {
      youtubeId: 'rBF-FmcRkU4',
      title: 'Sida Loo Soo Dejiyo Loona Rakibo Linux Ubuntu',
      subtitle: 'Hagaha dhammaystiran ee soo dejinta Ubuntu Desktop iyo ku shubidda kombiyuutarka.',
      duration: 'Muuqaalka Ubuntu',
      imageUrl: '/src/assets/images/course_linux_security_1794945375555.jpg',
      coverAccent: 'amber',
    },
  },
  {
    id: 'os-kali',
    name: 'Kali Linux (Penetration Testing OS)',
    shortTag: 'Ethical Hacking #1',
    category: 'Ethical Hacking',
    version: '2025/2026 Rolling Release',
    architecture: '64-bit ISO · VMware / VirtualBox OVA',
    fileSize: '4.1 GB (Installer) / 3.4 GB (Pre-built VM)',
    ramRequirement: '2 GB RAM min (4 GB ideal)',
    storageRequirement: '20 GB Free Disk',
    summarySo:
      'OS-ka koowaad ee ay adeegsadaan Ethical Hackers iyo Penetration Testers. Waxaa ku diyaarsan in ka badan 600 oo qalab sida Nmap, Wireshark, Burp Suite, iyo John the Ripper.',
    summaryEn:
      'Industry-standard penetration testing distribution maintained by OffSec with 600+ pre-installed security tools including Nmap, Wireshark, Burp Suite, and Metasploit.',
    highlights: [
      'Pre-built VM images for VirtualBox & VMware (Zero install hassle)',
      '600+ Security Tools: Nmap, Burp Suite, Wireshark, John, SQLMap',
      'Supports Installer ISO, Live Boot USB, and ARM64',
    ],
    officialDownloadUrl: 'https://www.kali.org/get-kali/#kali-installer-images',
    vmImageUrl: 'https://www.kali.org/get-kali/#kali-virtual-machines',
    shaNote: 'Always download only from kali.org and verify GPG/SHA256 checksums.',
    accentBg: 'bg-[#EFF4FD]',
    accentText: 'text-[#0B5FFF]',
    recommendedForBeginners: true,
    terminalSimEnv: 'kali',
    videoTutorial: {
      youtubeId: 'Gkkd6tBeBB8',
      title: 'Sida Loo Soo Dejiyo Loona Install Gareeyo Kali Linux',
      subtitle: 'Baro tallaabo-tallaabo sida loo soo dejiyo loona install gareeyo Kali Linux.',
      duration: 'Muuqaalka Kali Linux',
      imageUrl: '/src/assets/images/thumb_linux_vm_termux_1798050306068.jpg',
      coverAccent: 'royal',
    },
  },
  {
    id: 'os-parrot',
    name: 'Parrot OS Security Edition',
    shortTag: 'Ethical Hacking & Privacy',
    category: 'Ethical Hacking',
    version: '6.x Security Edition',
    architecture: '64-bit ISO · VirtualBox OVA',
    fileSize: '5.2 GB',
    ramRequirement: '2 GB RAM min (4 GB ideal)',
    storageRequirement: '20 GB Free Disk',
    summarySo:
      'OS fudud oo dhakhso badan oo Debian ku salaysan, loogu talagalay Ethical Hacking, Red Teaming, Digital Forensics, iyo ilaalinta xogta gaarka ah.',
    summaryEn:
      'Lightweight Debian-based security OS built for penetration testing, red teaming, digital forensics, and cryptography with AnonSurf privacy mode.',
    highlights: [
      'Very fast even on lower-spec laptops & VMs',
      'Includes Pentest Toolkit, AnonSurf Tor routing, and Sandboxing',
      'Clean MATE desktop tailored for developers & pentesters',
    ],
    officialDownloadUrl: 'https://www.parrotsec.org/download/',
    vmImageUrl: 'https://www.parrotsec.org/download/?type=virtual',
    shaNote: 'Verify SHA-256 hash listed on parrotsec.org after download.',
    accentBg: 'bg-[#E0F2FE]',
    accentText: 'text-[#0284C7]',
    terminalSimEnv: 'debian',
  },
  {
    id: 'os-blackarch',
    name: 'BlackArch Linux',
    shortTag: 'Arch Pentest Suite',
    category: 'Ethical Hacking',
    version: 'Rolling ISO (2,800+ Tools)',
    architecture: '64-bit Full / Netinstall ISO',
    fileSize: '22 GB (Full) / 1.1 GB (Netinstall)',
    ramRequirement: '4 GB RAM min',
    storageRequirement: '40 GB Free Disk (Full)',
    summarySo:
      'Nidaam ku dhisan Arch Linux oo leh kaydka qalabka amniga ee ugu ballaaran dunida (in ka badan 2,800 qalab oo baaris ah). Waxaa ku habboon kuwa leh khibrad Linux.',
    summaryEn:
      'Arch Linux-based penetration testing distribution packing 2,800+ specialized security tools for advanced red teams and security researchers.',
    highlights: [
      'Largest security tool repository (2,800+ packages)',
      'Lightweight Netinstall option (~1.1 GB) to pick only tools you need',
      'Also installable as a repo layer on top of Arch Linux',
    ],
    officialDownloadUrl: 'https://blackarch.org/downloads.html',
    shaNote: 'Use the Netinstall ISO if downloading on slower connections.',
    accentBg: 'bg-[#F1F5F9]',
    accentText: 'text-[#0F172A]',
  },
  {
    id: 'os-tails',
    name: 'Tails OS (Privacy & Anonymity)',
    shortTag: 'OSINT & Privacy Live OS',
    category: 'Privacy & Forensics',
    version: '6.x Live USB / ISO',
    architecture: '64-bit USB / ISO',
    fileSize: '1.5 GB',
    ramRequirement: '2 GB RAM min',
    storageRequirement: '8 GB USB Flash Drive',
    summarySo:
      'OS ka shaqeeya USB oo aan wax raad ah ku reebin kombiyuutarka, dhammaan taraafikada internet-kana mariya shabakadda qarsoodiga ah ee Tor.',
    summaryEn:
      'Portable amnesic OS that boots from USB, leaves zero trace on the host machine, and routes all internet connections strictly through Tor.',
    highlights: [
      'Runs straight from USB without modifying Windows/Mac hard drive',
      'Built-in Tor Browser, KeePassXC, and encrypted persistent storage',
      'Ideal for safe OSINT investigations and privacy protection',
    ],
    officialDownloadUrl: 'https://tails.net/install/',
    shaNote: 'Tails verifies its own signature automatically during installation.',
    accentBg: 'bg-[#ECFDF5]',
    accentText: 'text-[#0E9F6E]',
  },
  {
    id: 'os-csilinux',
    name: 'CSI Linux & CAINE (Digital Forensics)',
    shortTag: 'DFIR & Investigation',
    category: 'Privacy & Forensics',
    version: '2025/2026 Appliance',
    architecture: '64-bit VM Appliance (OVA) / ISO',
    fileSize: '6.4 GB',
    ramRequirement: '4 GB RAM min (8 GB ideal)',
    storageRequirement: '40 GB Free Disk',
    summarySo:
      'OS gaar u ah baaritaanka dembiyada internet-ka (Digital Forensics), raadinta caddeymaha (Incident Response), iyo falanqaynta malware-ka.',
    summaryEn:
      'Purpose-built Linux environment for Digital Forensics & Incident Response (DFIR), memory analysis, and evidence timeline reconstruction.',
    highlights: [
      'Pre-loaded with Autopsy, Volatility 3, Wireshark & OSINT tools',
      'Read-only evidence mounting to protect forensic chain of custody',
      'Ready-to-import VirtualBox / VMware OVA image',
    ],
    officialDownloadUrl: 'https://www.csilinux.com/download/',
    shaNote: 'Import directly into VirtualBox or VMware Workstation.',
    accentBg: 'bg-[#FEF3C7]',
    accentText: 'text-[#D97706]',
  },
  {
    id: 'vm-virtualbox',
    name: 'Oracle VirtualBox & VMware Workstation',
    shortTag: 'VM Software',
    category: 'Virtual Machines',
    version: 'VirtualBox 7.1 / VMware Pro (Free Personal)',
    architecture: 'Windows · macOS · Linux Host',
    fileSize: '120 MB – 450 MB',
    ramRequirement: '8 GB Host RAM recommended',
    storageRequirement: '30+ GB for Guest VMs',
    summarySo:
      'Barnaamijyada lagu sameeyo Virtual Machine (VM) si aad Windows-kaaga ama Mac-gaaga dhexdiisa si ammaan ah ugu shubato Ubuntu iyo Kali Linux.',
    summaryEn:
      'Free desktop hypervisors to safely run Ubuntu, Kali Linux, and Parrot OS inside isolated Virtual Machines on Windows or macOS without formatting your PC.',
    highlights: [
      'Run Kali & Ubuntu safely alongside Windows without dual-boot risks',
      'Take Snapshots so you can instantly restore broken lab VMs',
      'Create isolated Host-Only & NAT lab networks (10.10.10.0/24)',
    ],
    officialDownloadUrl: 'https://www.virtualbox.org/wiki/Downloads',
    vmImageUrl: 'https://support.broadcom.com/group/ecx/free-downloads',
    shaNote: 'Enable Hardware Virtualization (VT-x / AMD-V) in your BIOS settings.',
    accentBg: 'bg-[#EFF4FD]',
    accentText: 'text-[#0B5FFF]',
    recommendedForBeginners: true,
  },
];
