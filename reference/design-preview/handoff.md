# MarkandTell preview handoff

[Open the homepage](dist/index.html) · [Read the creative brief](design-brief.html) · [Review the 12 references](references.md)

## Show the client

Open the homepage in a browser and press **Play sequence** beneath the silver identity study. In about six seconds, the three layers assemble, open and settle around the agency’s emblem. Scroll to **MarkandTell, by MarkandTell** and open **Read the concept** to show the same identity in a print application. Both pieces are proposed, self-initiated studies.

The service strip jumps to individual capability descriptions. **Let’s make a mark** opens a local project worksheet. Enter a brand and project objective to download a text brief. The worksheet keeps the entries in memory while the page is open.

## Open it again

Double-click `dist/index.html` in this folder. Keep the complete `dist` directory together when moving the preview. It contains its own images, script and styles and works offline.

The local preview server uses [127.0.0.1:4173](http://127.0.0.1:4173/). To restart it on this computer, run the following from the original MarkandTell project directory in PowerShell.

```powershell
& "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe" -m http.server 4173 --bind 127.0.0.1 --directory preview/dist
```

## Review images

- [Desktop first screen, 1440 × 1000](screenshots/desktop.png) and [full desktop homepage](screenshots/desktop-full.png)
- [Phone first screen, 390 × 844](screenshots/mobile.png) and [full phone homepage](screenshots/mobile-full.png)

## Client input

- Approve the kinetic identity treatment, print application, serif accent and adapted copy.
- Confirm the service scope and priority sectors. Supply any publishable cases with usage rights, project credits and verified outcomes.
- Provide the receiving email or CRM destination, public contact details, approved privacy and terms text, and finished articles for Insights.

## From preview to full website

Build the seven destinations in the brief around approved material. Extend Work with case pages, About with the MARKTELL method and Services with individual enquiry paths. Connect the production enquiry form to the chosen recipient, add server-side validation and confirm delivery before displaying a receipt. Complete editorial, accessibility and real-device review before release.

The preview uses plain HTML, CSS and JavaScript. The three transparent plates were rendered locally from the original emblem. `artwork.py` contains the editable rendering source and requires NumPy, Pillow and the Windows Arial font. The exported images already ship with the site.

## Verification

Chromium checks covered desktop playback, stop/replay, all three timed states, static reduced-motion steps, keyboard activation, dialogue dismissal and focus return, service and work navigation, and a downloaded brief containing the entered text. The phone check used touch emulation at 390 × 844. Layout checks spanned 320–1920 pixels. The standalone file and loopback version both opened successfully. Physical phones, Safari, Firefox and screen-reader output await testing. The preview was kept local.
