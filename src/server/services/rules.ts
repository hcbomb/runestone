import { attackTechniques } from "../../shared/knowledge.js";
import type { Severity } from "../../shared/types.js";

export type MappingRule = {
  id: string;
  techniqueId: string;
  label: string;
  patterns: RegExp[];
  confidence: number;
  severity: Severity;
  rationale: string;
  detectionIdeas: string[];
  splunkSearches: string[];
};

const splunkIndexHint = "index=synthetic OR index=*";

export const mappingRules: MappingRule[] = [
  {
    id: "powershell-encoded",
    techniqueId: "T1059.001",
    label: "Encoded or suspicious PowerShell",
    patterns: [
      /powershell(?:\.exe)?.*(-enc(?:odedcommand)?\b|encodedcommand|frombase64string|invoke-expression|\biex\b)/i,
      /(-enc(?:odedcommand)?\b|encodedcommand|frombase64string|invoke-expression|\biex\b).*powershell(?:\.exe)?/i
    ],
    confidence: 0.9,
    severity: "high",
    rationale: "PowerShell with encoded or in-memory execution patterns often indicates script-based execution and defense evasion.",
    detectionIdeas: [
      "Alert on PowerShell encoded command usage, especially with network or child process activity.",
      "Correlate PowerShell Script Block Logging with process parent and user context."
    ],
    splunkSearches: [
      `${splunkIndexHint} (process_name=powershell.exe OR process=powershell*) ("-enc" OR "EncodedCommand" OR "FromBase64String" OR "Invoke-Expression")`
    ]
  },
  {
    id: "generic-shell",
    techniqueId: "T1059",
    label: "Command interpreter activity",
    patterns: [/\b(cmd|bash|sh|zsh|python|perl|ruby)(?:\.exe)?\b/i, /\bwhoami\b|\bipconfig\b|\bsysteminfo\b/i],
    confidence: 0.58,
    severity: "medium",
    rationale: "Command interpreter activity with host discovery commands is a useful execution and investigation pivot.",
    detectionIdeas: [
      "Cluster command interpreter executions by parent process, user, and destination host.",
      "Promote findings when shell execution occurs after a web, office, or service process."
    ],
    splunkSearches: [`${splunkIndexHint} (process_name=cmd.exe OR process_name=bash OR process_name=python*) (whoami OR ipconfig OR systeminfo)`]
  },
  {
    id: "scheduled-task",
    techniqueId: "T1053.005",
    label: "Scheduled task creation or execution",
    patterns: [/\bschtasks(?:\.exe)?\b/i, /taskschd|scheduled task|event id[=: ]?4698/i, /\bat\b\s+\d{1,2}:\d{2}/i],
    confidence: 0.84,
    severity: "high",
    rationale: "Scheduled task creation is frequently used for execution, persistence, and privilege escalation.",
    detectionIdeas: [
      "Alert on scheduled tasks created from unusual parents, writable paths, or remote sources.",
      "Correlate task XML path, command, author, and destination host."
    ],
    splunkSearches: [`${splunkIndexHint} (schtasks OR "EventCode=4698" OR "Task Scheduler")`]
  },
  {
    id: "credential-dump",
    techniqueId: "T1003.001",
    label: "LSASS or credential dumping signal",
    patterns: [/mimikatz|sekurlsa/i, /procdump(?:\.exe)?.*lsass(?:\.exe)?/i, /lsass(?:\.exe)?.*(dump|dmp|MiniDump)/i, /comsvcs\.dll/i],
    confidence: 0.92,
    severity: "critical",
    rationale: "References to LSASS dumping tools or APIs are strong credential access indicators.",
    detectionIdeas: [
      "Alert on unexpected handles, dumps, or command lines touching lsass.exe.",
      "Correlate credential dump indicators with new outbound sessions and account usage."
    ],
    splunkSearches: [`${splunkIndexHint} (mimikatz OR sekurlsa OR procdump OR lsass OR comsvcs.dll OR MiniDump)`]
  },
  {
    id: "brute-force",
    techniqueId: "T1110",
    label: "Repeated authentication failure",
    patterns: [/failed password|failure audit|invalid password|bad password/i, /\b4625\b|\b4771\b|\b4776\b/i, /brute.?force/i],
    confidence: 0.76,
    severity: "medium",
    rationale: "Repeated failed authentication or explicit brute-force labels can indicate credential guessing.",
    detectionIdeas: [
      "Threshold failures by account, source, and destination over rolling windows.",
      "Escalate when failure bursts are followed by successful authentication."
    ],
    splunkSearches: [`${splunkIndexHint} (EventCode=4625 OR EventCode=4771 OR "failed password" OR "bad password") | stats count by src user dest`]
  },
  {
    id: "local-account-create",
    techniqueId: "T1136.001",
    label: "Local account creation",
    patterns: [/net\s+user\s+\S+\s+\S+\s+\/add/i, /EventCode[=: ]?4720/i, /local account.*created/i],
    confidence: 0.82,
    severity: "high",
    rationale: "Unexpected local account creation may indicate persistence.",
    detectionIdeas: [
      "Alert on local account creation outside approved admin tooling.",
      "Correlate new local accounts with group membership changes and remote logons."
    ],
    splunkSearches: [`${splunkIndexHint} (EventCode=4720 OR "net user" OR "local account")`]
  },
  {
    id: "admin-share",
    techniqueId: "T1021.002",
    label: "Admin share or SMB lateral movement",
    patterns: [/\\\\[^\\\s]+\\(?:admin\$|c\$|ipc\$)/i, /psexec|svcctl|smbexec/i, /\b445\b.*(connect|session|allowed)/i],
    confidence: 0.78,
    severity: "high",
    rationale: "Admin share access and service-control tooling are common lateral movement paths.",
    detectionIdeas: [
      "Model admin share usage by source host and account to identify new lateral movement paths.",
      "Correlate SMB sessions with service creation and remote process execution."
    ],
    splunkSearches: [`${splunkIndexHint} ("ADMIN$" OR "C$" OR "IPC$" OR psexec OR smbexec OR dest_port=445)`]
  },
  {
    id: "wmi-exec",
    techniqueId: "T1047",
    label: "WMI execution",
    patterns: [/wmic(?:\.exe)?/i, /winmgmt|wmi-activity|wmiprvse/i, /Win32_Process.*Create/i],
    confidence: 0.8,
    severity: "high",
    rationale: "WMI process creation can support remote execution and stealthy administration abuse.",
    detectionIdeas: [
      "Alert on WMI process creation with command shell or scripting children.",
      "Correlate WMI activity with remote logons and unusual source hosts."
    ],
    splunkSearches: [`${splunkIndexHint} (wmic OR wmiprvse OR "Win32_Process" OR "WMI-Activity")`]
  },
  {
    id: "rundll32-proxy",
    techniqueId: "T1218.011",
    label: "Rundll32 proxy execution",
    patterns: [/rundll32(?:\.exe)?/i, /\.dll,\w+/i, /javascript:|url\.dll|shell32\.dll/i],
    confidence: 0.77,
    severity: "medium",
    rationale: "Rundll32 execution with suspicious arguments can proxy execution through a trusted binary.",
    detectionIdeas: [
      "Alert on rundll32 loading DLLs from user-writable or network paths.",
      "Correlate rundll32 parent process, loaded module path, and command-line export."
    ],
    splunkSearches: [`${splunkIndexHint} process_name=rundll32.exe | table _time host user parent_process process`]
  },
  {
    id: "tool-transfer",
    techniqueId: "T1105",
    label: "Tool or payload transfer",
    patterns: [
      /certutil(?:\.exe)?.*(-urlcache|-split|-f)/i,
      /\b(bitsadmin|curl|wget|Invoke-WebRequest)\b.*https?:\/\//i,
      /https?:\/\/\S+\.(exe|dll|ps1|bat|vbs)(?:\s|$|["'])/i
    ],
    confidence: 0.8,
    severity: "high",
    rationale: "Download utilities and executable/script transfer indicate potential ingress tool transfer.",
    detectionIdeas: [
      "Alert on native download utilities writing executable content.",
      "Join proxy, DNS, EDR file creation, and command-line logs around download timestamps."
    ],
    splunkSearches: [`${splunkIndexHint} (certutil OR bitsadmin OR curl OR wget OR "Invoke-WebRequest") (".exe" OR ".dll" OR ".ps1")`]
  },
  {
    id: "dns-c2",
    techniqueId: "T1071.004",
    label: "Suspicious DNS command and control",
    patterns: [/query(?:_name)?[=: ]?[a-z0-9-]{20,}\./i, /dns.*(?:beacon|dga|fast.?flux|dynamic dns)/i, /(?:beacon|dga|fast.?flux|dynamic dns).*dns/i],
    confidence: 0.68,
    severity: "medium",
    rationale: "Long, repetitive, or DGA-like DNS lookups can suggest DNS-based command and control.",
    detectionIdeas: [
      "Score DNS names by entropy, length, NXDOMAIN rate, and per-host periodicity.",
      "Correlate DNS outliers with process and network session evidence."
    ],
    splunkSearches: [`${splunkIndexHint} sourcetype=*dns* | eval qlen=len(query) | where qlen > 45 | stats count by src query`]
  },
  {
    id: "clear-event-logs",
    techniqueId: "T1070.001",
    label: "Windows event log clearing",
    patterns: [/wevtutil(?:\.exe)?\s+cl/i, /clear-eventlog/i, /EventCode[=: ]?1102/i, /audit log.*cleared/i],
    confidence: 0.88,
    severity: "critical",
    rationale: "Event log clearing is a high-signal defense evasion behavior.",
    detectionIdeas: [
      "Alert immediately on Windows Security Event 1102 and wevtutil log clearing.",
      "Correlate with the previous 30 minutes of process, auth, and network activity."
    ],
    splunkSearches: [`${splunkIndexHint} (EventCode=1102 OR "wevtutil cl" OR "Clear-EventLog")`]
  },
  {
    id: "registry-run-key",
    techniqueId: "T1547.001",
    label: "Registry run key persistence",
    patterns: [/\\software\\microsoft\\windows\\currentversion\\run/i, /reg(?:\.exe)?\s+add/i, /startup folder|\\Start Menu\\Programs\\Startup/i],
    confidence: 0.78,
    severity: "high",
    rationale: "Run keys and startup folder writes are common persistence locations.",
    detectionIdeas: [
      "Alert on Run key modifications by unusual users, processes, or unsigned binaries.",
      "Correlate registry modifications with file creation and subsequent process launch."
    ],
    splunkSearches: [`${splunkIndexHint} ("CurrentVersion\\\\Run" OR "Startup" OR "reg add")`]
  },
  {
    id: "account-discovery",
    techniqueId: "T1087",
    label: "Account discovery",
    patterns: [/net\s+(user|group|localgroup|accounts)\b/i, /whoami\s+\/(?:all|groups|priv)/i, /dsquery|nltest|quser/i],
    confidence: 0.62,
    severity: "medium",
    rationale: "Account and group enumeration can represent discovery after execution.",
    detectionIdeas: [
      "Cluster account discovery commands near initial execution or lateral movement signals.",
      "Raise severity when discovery occurs from service, web, or newly-created accounts."
    ],
    splunkSearches: [`${splunkIndexHint} ("net user" OR "net group" OR "whoami /all" OR dsquery OR nltest)`]
  }
];

export function getRuleTechniqueIds(): string[] {
  const seeded = new Set(attackTechniques.map((technique) => technique.id));
  return mappingRules.map((rule) => rule.techniqueId).filter((id) => seeded.has(id));
}
