export const sampleEvidence = JSON.stringify(
  [
    {
      _time: "2026-01-15T18:12:44Z",
      index: "synthetic",
      sourcetype: "example:process",
      host: "lab-workstation-1",
      user: "LAB\\demo.user",
      process_name: "cmd.exe",
      parent_process: "example-parent.exe",
      CommandLine: "cmd.exe /c whoami"
    },
    {
      _time: "2026-01-15T18:14:03Z",
      index: "synthetic",
      sourcetype: "example:auth",
      host: "lab-workstation-1",
      EventCode: 4625,
      user: "demo.admin",
      src: "192.0.2.44",
      dest: "lab-workstation-1",
      _raw: "Synthetic failed authentication event. Failure Audit. bad password."
    }
  ],
  null,
  2
);
