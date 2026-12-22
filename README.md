<div align="center">
<img src="src/icon.png" alt="" width="80">
<h1>Focus Bell</h1>
<p>Set a focus timer with adjustable breaks, sound and desktop reminders.</p>
<p>Version 1.0.0 · <a href="https://www.bytegeekery.com/">byteGeekery</a> · <a href="https://www.bytegeekery.com/tools.html">More tools</a></p>
<p><a href="https://github.com/bytegeekery/FocusBell/releases/download/v1.0.0/FocusBell-Windows-x64.zip">Windows</a> · <a href="https://github.com/bytegeekery/FocusBell/releases/download/v1.0.0/FocusBell-macOS-universal.zip">macOS</a> · <a href="https://github.com/bytegeekery/FocusBell/releases/download/v1.0.0/FocusBell-Linux-x86_64.zip">Linux</a> · <a href="https://github.com/bytegeekery/FocusBell/releases/download/v1.0.0/FocusBell.html">Offline HTML</a> · <a href="https://github.com/bytegeekery/FocusBell/releases/download/v1.0.0/SHA256.txt">Checksums</a></p>
<img src="docs/working.png" width="900" alt="Focus Bell in use">
</div>

## How to use Focus Bell

Choose your focus and break lengths or select a preset. Press Start focus. Pause to take a moment, or use the next button to end the interval early. Only completed focus sessions count toward today’s total.

A bell signals the end of each interval. Use Test to check the volume. Automatic breaks start after focus ends. The next focus session starts when you are ready. Enable desktop reminders if your system supports them.

Keep this window open. The timer uses the device clock. Sleep, clock changes and background browser restrictions can affect the bell. Settings and completed totals stay on this device when storage is available. Closing the app stops an unfinished interval.

## Privacy

Processing happens on your device. No account is required. Preferences are stored locally where supported. Following a link to byteGeekery opens the website.

## Choose your edition

- Windows x64 ZIP requires WebView2. Extract the folder and open FocusBell.exe. This desktop preview is unsigned.
- macOS 12+ universal ZIP includes Intel and Apple silicon. Extract it and open FocusBell.app. It is ad hoc signed and has no Apple notarization.
- Linux x86-64 ZIP requires GTK 3 and WebKitGTK 4.1 or 4.0. Extract it, allow the AppImage to run in file properties and open it.
- Save FocusBell.html and open it in a current browser for offline use without installing the desktop app. If your system blocks a desktop build, keep its security settings and use this edition.

Automated checks covered the browser edition in Chromium and Firefox and the Linux backend in browser mode with simulated file dialogs where applicable. Native Windows and macOS launches, desktop dialogs and system notifications need on-device verification.

## Build from source

Use Node.js 22 or newer and npm from the repository root.

```sh
npm ci
npm run build
```

The standalone edition is in `release/`. To embed the UI in Neutralinojs, run `bash scripts/desktop.sh` with curl, shasum and unzip installed. The script downloads and verifies the Neutralinojs runtime when needed.

- Windows ZIP — Run `python3 scripts/package.py windows` after the desktop build.
- Linux ZIP — On x86-64 Linux, run `bash scripts/linux.sh` followed by `python3 scripts/package.py linux`. To use local tools, set APPIMAGETOOL and APPIMAGE_RUNTIME to absolute paths.
- macOS ZIP — With Pillow installed, run `python3 scripts/mac.py` on macOS or set RCODESIGN to an apple-codesign executable on Linux. Then run `python3 scripts/package.py mac`.

Third-party notices are in `licenses/` and the Help dialog. For support, email [contact@bytegeekery.com](mailto:contact@bytegeekery.com).
