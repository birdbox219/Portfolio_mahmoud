# How I investigated the NIKKE launcher compromise on my PC

On November 3, 2026, the NIKKE launcher downloaded and ran a remote-control agent on my Windows PC. I found the download in one launcher log and the agent’s startup message in another, less than a second apart. Once I knew it had run, my next question was what had left my machine. Windows recorded how many bytes the launcher’s browser sent, but nothing I found identified a file or credential in that traffic.

I worked from the live machine, its logs, and a Windows shadow copy. Times below are local to my PC unless marked otherwise. I’ve removed my computer name, account name, and agent ID.

## From exposure to execution

| Time                     | Local observation                                                                                                                                                                                               | What it establishes                                                                                                                              |
| :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| Nov 1, 09:27:24          | Four JavaScript code-cache entries had this creation time. All four matched reported loader cache filenames and contained `insightjs`. I found them in a C: volume shadow copy taken at 09:38:37 that day.      | The loader URLs were in this launcher’s cache by Nov 1. These entries alone do not establish that the remote-control agent ran that day.         |
| Nov 3, 17:21:09.190      | The launcher’s `tinyget` log recorded a successful download of `insight.bundle` from `analytics[.]insightjs[.]com`: result `0`, **205,135 bytes**. The retained response header included ETag `6ae9f628-3214f`. | The transfer completed. The size and ETag matched a reported build; I did not recover the payload and verify its hash.                           |
| Nov 3, 17:21:09.253–.346 | `Launcher\intl_service\debug.log` recorded `k2f_chan registered`, then `adopted [redacted]`, then `agent started as [redacted]`.                                                                                | The downloaded agent ran and registered its channel. This is the strongest endpoint evidence of compromise.                                      |
| Nov 3, 18:18             | A Windows network-usage record attributed **398,721 bytes sent** and **1,883,961 bytes received** to the launcher’s `tbs_browser.exe`.                                                                          | The relevant process sent data in the accounting period associated with the launch. The timestamp is for the record, not an individual transfer. |

The shadow copy mattered because the live launcher cache was empty when examined. It preserved evidence of earlier exposure without requiring me to reopen the launcher. I found no readable agent-state marker in that snapshot; I could not use that absence to date the first execution.

## What happened at 18:07?

My incident notes contained an 18:07 timestamp for the game, but a program-activity timestamp alone does not say whether the game started or stopped then. I went back to the Windows **System** log and found a load/unload pair that still survived. I compared it with earlier dates on the same PC before assigning it any significance.

| November 3 local time         | Log and record ID                                            | Observation                                                                                                                                                                                                                                      |
| :---------------------------- | :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 17:21:24.511 and 17:21:24.608 | System / FilterManager, records `193741`, `193747` (event 6) | Two file-system filters, `ACE-CORE102797` and `ACE-CORE202797`, registered about 15 seconds after the launcher logged the agent start. The second record’s XML timestamp is `15:21:24.608Z`, confirming the two-hour offset for this comparison. |
| 17:22:13.799                  | Application / Edge, record `169890` (event 256)              | Edge reported completion of extension garbage collection. The message describes maintenance; it does not record an extension install or a browser credential read.                                                                               |
| 18:07:21.684 and 18:07:22.013 | System / FilterManager, records `193761`, `193762` (event 1) | Both filters unloaded, in reverse order, seconds after the 18:07:20 game timestamp captured in November.                                                                                                                                         |

The same two filters had loaded and unloaded on **October 16** (System records `187189`, `187196`, `187209`, `187210`) and **November 1** (`192147`, `192153`, `192180`, `192181`). This repeatable pattern is better evidence of a pre-existing component lifecycle than of a pair of drivers newly introduced by the agent. It also corrects my earlier interpretation: **18:07 marks a filter unload, not a demonstrated game launch or a proven end to attacker access.** The System events do not name the process that requested the filters or measure the launcher session.

Between 17:15 and 18:20, the Defender Operational log contained four events: client health reports at 17:18 and 18:18 (IDs 1150 and 1151). They told me Defender was running; they did not tell me whether it had inspected the payload. The classic PowerShell log later rolled over, and the launcher log and network export were no longer at their original paths. For those records, I relied on the timestamps and values I recorded during the investigation.

To reproduce the filter check on an endpoint that still retains the events, the read-only query I used can be reduced to:

```powershell
$window = @{
    LogName      = 'System'
    ProviderName = 'Microsoft-Windows-FilterManager'
    Id           = 1, 6
    StartTime    = [datetime]'2026-11-03 17:15'
    EndTime      = [datetime]'2026-11-03 18:20'
}
Get-WinEvent -FilterHashtable $window |
    Where-Object { $_.Message -match 'ACE-CORE(1|2)02797' } |
    Sort-Object TimeCreated |
    Select-Object TimeCreated, RecordId, Id, Message

```

## Was the outbound traffic evidence of theft?

I used NetworkUsageView to examine Windows’ System Resource Usage Monitor (SRUM) records. I compared the launcher’s **embedded browser** with its own earlier records rather than adding traffic from the game, launcher service, or desktop browsers. The public analysis identified the embedded browser as the process carrying the agent’s network traffic.

The 398,721-byte record was the largest observed for that executable in the report. The next largest was 221,504 bytes. That made the incident period worth investigating, but subtracting the two numbers would **not** estimate how much was stolen: legitimate launcher traffic varied, and SRUM supplied neither destination nor content. I could confirm outbound traffic, not an upload of passwords, screenshots, or documents.

I checked file metadata to prioritize response without reading secrets. Codex, Gemini, and OpenCode authentication files existed before the confirmed execution. Chrome and Brave profiles contained login and cookie databases, and the launcher had a saved-login file. These were **potentially exposed**. I did not find a record identifying any of them as read or transmitted.

## A suspicious command with a better explanation

At **17:21:59**, about 50 seconds after the agent started, the Windows PowerShell log recorded a request to run `task.bat` in a hidden window. The relative filename made the command ambiguous. Its timing made it a lead, not an attribution.

I searched earlier PowerShell events and found the same invocation at **14:21:59** that day and as far back as **October 21**. An Intel task definition on disk supplied three corroborating details: the same command, a three-hour repetition interval, and a working directory containing the batch file. That file invoked `task.exe`, whose signature validated against Intel Corporation. The recurring Intel task was a substantially better explanation than attacker execution. The PowerShell event did not record a parent process, so I did not claim a definitive process chain.

## What I checked and how I blocked the launcher

I checked the reported per-user COM registry key and browser locations for `platform_experience_helper.dll`. Neither the key nor the matching DLL was found during inspection. Two similarly named scheduled tasks pointed instead to a Google-signed **executable** in Chrome’s application directory. I left those tasks intact. The missing DLL answered a narrow question about one persistence method; it did not establish that the DLL had never existed, that no other access remained, or that credentials were safe.

I stopped the remaining launcher service, blocked outbound traffic from the launcher components and traffic to the two reported attacker IPs, and added hosts-file entries for the three reported domains. I then removed the game. Those blocks limited further contact through the known route; they could not undo anything already sent.

One limitation shaped the outcome: the install folder was deleted after initial triage, and the network-usage HTML export was later unavailable at its original path. No packet capture or file-level audit event identifying an upload was available in the evidence examined. If repeating the investigation, I would preserve and hash copies of the launcher logs, cache, and network export **before uninstalling**, and document collection times and time zones alongside them.

The earliest evidence I found on my PC was the loader cache from November 1. I could confirm the agent ran on November 3. I never found the reported Chrome persistence DLL, and I could not determine what the launcher’s browser sent or who received it.

## More information

I contributed to [MotherSphere’s public report on the NIKKE PC launcher compromise](https://gist.github.com/MotherSphere/d6c049a09ba8ac3085c51ee9df24a4e5). It covers the modified CDN files, the agent’s capabilities, and findings from other affected machines.