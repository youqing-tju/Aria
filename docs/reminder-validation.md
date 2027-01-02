# At-start reminder verification

On 2027-01-01 UTC the V1.x component editor branch changed the reminder policy. The [earlier editor record](editor-validation.md) describes a failed trial with the former fullscreen suppression behavior. The current policy attempts a nonactivating reveal at the scheduled start even when a fullscreen application is in front. See the [delivery and recovery rules](architecture.md#civil-time-and-reminders) and [native checklist](candidate.md).

## Actual executable trials

Two isolated Wine 10 prefixes on Debian 13 ran the same AMD64 executables on separate Xvfb displays. In each, AriaCheck created a disposable profile, scheduled two open tasks through ariactl and tucked the widget. Both trials used the actual 23:45 UTC clock boundary without altering system time. The checker observed the temporary topmost state from a polling loop and looked up the banner through MSAA. A separate X11 capture of each desktop showed the rendered group. Each timing comes from one run, includes scheduling and observation delay, and does not measure time to first pixel.

| Trial | Desktop | Result |
| --- | --- | --- |
| `--fullscreen` | 1440 × 1024 at 96 DPI | A focused borderless test panel covered the display before the deadline and stayed in front through confirmation. Aria raised after 103 ms. Its grouped banner was visible at the moved location with logical top 254. |
| `--timed` | 1920 × 1200 at 120 DPI | A blank Notepad window stayed focused. Aria raised after 162 ms. The two starts shared one banner at the default position. |

In each trial, the observer saw stable Win32 foreground, keyboard focus and mouse capture handles at sampled points. Both reminders started pending, became confirmed and stayed quiet for two seconds after an independent restart. These are Wine observations. They do not establish physical input behavior, native focus semantics or an exclusive game's presentation.

A separate `--occluded` test covered a synthetic banner between its first and second visibility checks. It remained pending. Removing the cover allowed a visible retry and durable acknowledgement. The Wine host returns `E_NOTIMPL` for the cloak attribute. The compatibility path required six successful hit tests and six positive DC clip samples at both checks. Native DWM cloak reporting remains untested.

At both scales the quick, single-display and occlusion checks passed. Each desktop exposed one monitor, so cross-monitor movement was skipped. On the reminder build the editor check passed at 96 DPI but caught a fractional resize discrepancy at 120 DPI. The fixed left edge changed from 62.4000015259 to 62.3999938965 at the right canvas limit. The [fractional edge regression](editor-validation.md#fractional-canvas-edges) records its subsequent fix and retest. The 120 DPI docking diagnostic confirmed the floating corner region, then **failed** the AppBar work-area assertion. The dock began at x=1440 while the work area still extended to x=1920. Wine logged an unrecognized AppBar message. The Windows shell check remains open.

## Build and regression checks

- The Windows GUI was 1,543,168 bytes. Its SHA-256 was `29befc697e21a886f068f48c8d1e66ce6dfde61706f075186992ddf41bce21d1`. The file version and direct DLL set matched the eight-component baseline. PE inspection confirmed that the GUI imports neither `SetWinEventHook` nor `SHQueryUserNotificationState`.
- The [portable checks](editor-validation.md#reproduction) and their ASan and UBSan runs passed 87,732 core, 16,476 component and 42,092 editor assertions plus the recovery program and 165 CLI invocations each. The four extra wake-delay cases exercise an isolated retry, an earlier deadline, a nearer focus tick and a blocked retry. Cppcheck reported no diagnostics. All three optional pool helpers still reproduced the six reference scenes.
- Repeat the real executable checks from the complete extracted folder with `Diagnostics\AriaCheck.exe`. Use the [per-mode instructions](candidate.md#native-evidence-required) for each test. The attended game return trial requires an interactive PC.

A single 96 DPI host run used four synthetic unscheduled tasks, one second of settling and an 18-second sample per state. Linux recorded 32,064 KiB RSS idle, 32,068 KiB during focus, 32,320 KiB editing and after editing, and 30,200 KiB tucked. During focus, Aria.exe used 314 ms of process CPU time (1.74% of one logical core). The other four intervals had no measured increment. The Wine server and X server are outside these figures. Compare the variation in the [earlier runs](editor-validation.md#performance-sample) before interpreting a short sample.

## Remaining acceptance

Check Windows 10 and 11 with an actual open application, desktop lock and unlock, sleep, virtual desktops, display changes and a real DWM compositor. Verify focused input and visible text by eye in both borderless and exclusive games, including with an existing topmost surface. Repeat with an actual keyboard and mouse, check the dock and shell, and compare frame times with a controlled baseline. A successful Win32 hit test cannot prove that a game composited an overlay. No native game, GPU or frame-time result is claimed.
