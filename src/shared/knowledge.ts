import type { AttackTactic, AttackTechnique, D3FendTechnique } from "./types.js";

export const attackTactics: AttackTactic[] = [
  {
    id: "TA0043",
    name: "Reconnaissance",
    shortName: "reconnaissance",
    order: 1,
    description: "Adversary activity to gather information before action."
  },
  {
    id: "TA0042",
    name: "Resource Development",
    shortName: "resource-development",
    order: 2,
    description: "Adversary activity to establish resources for operations."
  },
  {
    id: "TA0001",
    name: "Initial Access",
    shortName: "initial-access",
    order: 3,
    description: "Techniques used to gain an initial foothold."
  },
  {
    id: "TA0002",
    name: "Execution",
    shortName: "execution",
    order: 4,
    description: "Techniques that run attacker-controlled code."
  },
  {
    id: "TA0003",
    name: "Persistence",
    shortName: "persistence",
    order: 5,
    description: "Techniques that maintain access across restarts or credential changes."
  },
  {
    id: "TA0004",
    name: "Privilege Escalation",
    shortName: "privilege-escalation",
    order: 6,
    description: "Techniques that gain higher-level permissions."
  },
  {
    id: "TA0005",
    name: "Defense Evasion",
    shortName: "defense-evasion",
    order: 7,
    description: "Techniques used to avoid detection."
  },
  {
    id: "TA0006",
    name: "Credential Access",
    shortName: "credential-access",
    order: 8,
    description: "Techniques that steal account names, passwords, or tokens."
  },
  {
    id: "TA0007",
    name: "Discovery",
    shortName: "discovery",
    order: 9,
    description: "Techniques used to learn about the environment."
  },
  {
    id: "TA0008",
    name: "Lateral Movement",
    shortName: "lateral-movement",
    order: 10,
    description: "Techniques that move through a network."
  },
  {
    id: "TA0009",
    name: "Collection",
    shortName: "collection",
    order: 11,
    description: "Techniques used to gather data of interest."
  },
  {
    id: "TA0011",
    name: "Command and Control",
    shortName: "command-and-control",
    order: 12,
    description: "Techniques used to communicate with compromised systems."
  },
  {
    id: "TA0010",
    name: "Exfiltration",
    shortName: "exfiltration",
    order: 13,
    description: "Techniques used to steal data."
  },
  {
    id: "TA0040",
    name: "Impact",
    shortName: "impact",
    order: 14,
    description: "Techniques used to manipulate, interrupt, or destroy systems and data."
  }
];

export const d3fendTechniques: D3FendTechnique[] = [
  {
    id: "D3-PSA",
    name: "Process Spawn Analysis",
    category: "detect",
    description: "Analyze process spawn arguments and attributes for unauthorized activity.",
    url: "https://d3fend.mitre.org/technique/d3f:ProcessSpawnAnalysis/"
  },
  {
    id: "D3-PLA",
    name: "Process Lineage Analysis",
    category: "detect",
    description: "Analyze process ancestry, siblings, execution order, and duration.",
    url: "https://d3fend.mitre.org/technique/d3f:ProcessLineageAnalysis/"
  },
  {
    id: "D3-SEA",
    name: "Script Execution Analysis",
    category: "detect",
    description: "Analyze script execution content and metadata for suspicious behavior.",
    url: "https://d3fend.mitre.org/technique/d3f:ScriptExecutionAnalysis/"
  },
  {
    id: "D3-SJA",
    name: "Scheduled Job Analysis",
    category: "detect",
    description: "Analyze source files, processes, and destinations associated with scheduled jobs.",
    url: "https://d3fend.mitre.org/technique/d3f:ScheduledJobAnalysis/"
  },
  {
    id: "D3-ANET",
    name: "Authentication Event Thresholding",
    category: "detect",
    description: "Baseline authentication behavior and alert on threshold deviations.",
    url: "https://d3fend.mitre.org/technique/d3f:AuthenticationEventThresholding/"
  },
  {
    id: "D3-CH",
    name: "Credential Hardening",
    category: "harden",
    description: "Reduce credential misuse through stronger credential controls and rotation.",
    url: "https://d3fend.mitre.org/technique/d3f:CredentialHardening/"
  },
  {
    id: "D3-FA",
    name: "File Analysis",
    category: "detect",
    description: "Analyze files to determine malicious, benign, trusted, or unauthorized status.",
    url: "https://d3fend.mitre.org/technique/d3f:FileAnalysis/"
  },
  {
    id: "D3-FCA",
    name: "File Creation Analysis",
    category: "detect",
    description: "Analyze file creation events for suspicious locations, extensions, and patterns.",
    url: "https://d3fend.mitre.org/technique/d3f:FileCreationAnalysis/"
  },
  {
    id: "D3-EAL",
    name: "Executable Allowlisting",
    category: "harden",
    description: "Permit only known and approved executables to run.",
    url: "https://d3fend.mitre.org/technique/d3f:ExecutableAllowlisting/"
  },
  {
    id: "D3-NTA",
    name: "Network Traffic Analysis",
    category: "detect",
    description: "Analyze network traffic metadata, payload characteristics, and session patterns.",
    url: "https://d3fend.mitre.org/technique/d3f:NetworkTrafficAnalysis/"
  },
  {
    id: "D3-DNSTA",
    name: "DNS Traffic Analysis",
    category: "detect",
    description: "Analyze DNS metadata and records for suspicious or undesirable hosts.",
    url: "https://d3fend.mitre.org/technique/d3f:DNSTrafficAnalysis/"
  },
  {
    id: "D3-OSM",
    name: "Operating System Monitoring",
    category: "detect",
    description: "Monitor operating system behavior and events for suspicious activity.",
    url: "https://d3fend.mitre.org/technique/d3f:OperatingSystemMonitoring/"
  },
  {
    id: "D3-URA",
    name: "URL Reputation Analysis",
    category: "detect",
    description: "Analyze URL reputation and related metadata.",
    url: "https://d3fend.mitre.org/technique/d3f:URLReputationAnalysis/"
  }
];

export const attackTechniques: AttackTechnique[] = [
  {
    id: "T1059",
    name: "Command and Scripting Interpreter",
    tacticIds: ["TA0002"],
    description: "Abuse command and script interpreters to execute commands, scripts, or binaries.",
    dataSources: ["Command", "Process", "Script"],
    d3fendIds: ["D3-PSA", "D3-PLA", "D3-SEA"]
  },
  {
    id: "T1059.001",
    name: "PowerShell",
    tacticIds: ["TA0002"],
    description: "Abuse PowerShell commands and scripts for execution.",
    dataSources: ["Command", "Process", "Script", "Windows PowerShell"],
    d3fendIds: ["D3-SEA", "D3-PSA", "D3-PLA"]
  },
  {
    id: "T1053.005",
    name: "Scheduled Task",
    tacticIds: ["TA0002", "TA0003", "TA0004"],
    description: "Abuse Windows Task Scheduler for execution, persistence, or privilege escalation.",
    dataSources: ["Scheduled Job", "Process", "File"],
    d3fendIds: ["D3-SJA", "D3-PSA", "D3-FCA"]
  },
  {
    id: "T1003.001",
    name: "LSASS Memory",
    tacticIds: ["TA0006"],
    description: "Dump credentials from LSASS process memory.",
    dataSources: ["Process", "Command", "File"],
    d3fendIds: ["D3-PSA", "D3-PLA", "D3-CH", "D3-OSM"]
  },
  {
    id: "T1110",
    name: "Brute Force",
    tacticIds: ["TA0006"],
    description: "Use repetitive authentication attempts to gain credentials.",
    dataSources: ["Logon Session", "User Account", "Authentication logs"],
    d3fendIds: ["D3-ANET", "D3-CH"]
  },
  {
    id: "T1136.001",
    name: "Local Account",
    tacticIds: ["TA0003"],
    description: "Create a local account to maintain access.",
    dataSources: ["User Account", "Command", "Process"],
    d3fendIds: ["D3-ANET", "D3-OSM", "D3-PSA"]
  },
  {
    id: "T1021.002",
    name: "SMB/Windows Admin Shares",
    tacticIds: ["TA0008"],
    description: "Use SMB and Windows admin shares for lateral movement.",
    dataSources: ["Network Traffic", "Logon Session", "Process"],
    d3fendIds: ["D3-NTA", "D3-ANET", "D3-PSA"]
  },
  {
    id: "T1047",
    name: "Windows Management Instrumentation",
    tacticIds: ["TA0002"],
    description: "Abuse WMI to execute commands and payloads.",
    dataSources: ["Command", "Process", "WMI"],
    d3fendIds: ["D3-PSA", "D3-PLA", "D3-OSM"]
  },
  {
    id: "T1218.011",
    name: "Rundll32",
    tacticIds: ["TA0005"],
    description: "Proxy execution through rundll32.exe.",
    dataSources: ["Command", "Process", "Module"],
    d3fendIds: ["D3-PSA", "D3-PLA", "D3-EAL"]
  },
  {
    id: "T1105",
    name: "Ingress Tool Transfer",
    tacticIds: ["TA0011"],
    description: "Transfer tools or payloads into a compromised environment.",
    dataSources: ["Network Traffic", "File", "Command"],
    d3fendIds: ["D3-NTA", "D3-FA", "D3-FCA", "D3-URA"]
  },
  {
    id: "T1071.004",
    name: "DNS",
    tacticIds: ["TA0011"],
    description: "Use DNS as the command and control application layer protocol.",
    dataSources: ["Network Traffic", "DNS"],
    d3fendIds: ["D3-DNSTA", "D3-NTA"]
  },
  {
    id: "T1070.001",
    name: "Clear Windows Event Logs",
    tacticIds: ["TA0005"],
    description: "Clear Windows event logs to hide activity.",
    dataSources: ["Command", "Windows Registry", "Windows Event Logs"],
    d3fendIds: ["D3-OSM", "D3-PSA"]
  },
  {
    id: "T1547.001",
    name: "Registry Run Keys / Startup Folder",
    tacticIds: ["TA0003", "TA0004"],
    description: "Use registry run keys or startup folders for persistence.",
    dataSources: ["Windows Registry", "Process", "File"],
    d3fendIds: ["D3-OSM", "D3-FCA", "D3-FA"]
  },
  {
    id: "T1087",
    name: "Account Discovery",
    tacticIds: ["TA0007"],
    description: "Enumerate account and permission information.",
    dataSources: ["Command", "Process", "User Account"],
    d3fendIds: ["D3-PSA", "D3-ANET"]
  }
];

export const techniqueById = new Map(attackTechniques.map((technique) => [technique.id, technique]));
export const tacticById = new Map(attackTactics.map((tactic) => [tactic.id, tactic]));
export const d3fendById = new Map(d3fendTechniques.map((technique) => [technique.id, technique]));
