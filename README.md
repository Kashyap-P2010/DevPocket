# DevPocket

Offline developer utilities for Android (APK) and Node.js CLI.

## Description

DevPocket puts everyday developer tools in one place so you do not have to paste tokens or JSON into random websites. It includes an HS256 JWT decoder/signer, 5/6-field cron expression parser with upcoming UTC runs, regex tester with capture highlighting, recursive JSON diff viewer, Unix timestamp and Base64URL converter, IPv4 CIDR calculator, and SHA-256/CRC-32 hashing. Everything runs locally on your phone (packaged with Capacitor as an Android APK) or on your desktop browser/terminal with no internet access or accounts required.

## Getting Started

### Dependencies

* Android 7.0+ phone or emulator (for the `.apk`)
* Node.js 18 or higher (for running tests, the CLI demo, or the local browser preview)
* Android SDK / JDK 17 (only needed if compiling the `.apk` yourself instead of downloading from Releases)

### Installing

* Android APK: download `DevPocket-android.apk` from the Releases page and sideload/install it on your device.
* Desktop / source:

```bash
git clone https://github.com/Kashyap-P2010/DevPocket.git
cd DevPocket
```

### Executing program

* Run the unit tests and CLI demo:

```bash
npm test
node example.js
```

* Bundle the static files and launch the local browser UI preview:

```bash
npm run build:web
npm run preview
```

Then open `http://127.0.0.1:4173/` in your browser.

* If you want to build the debug APK locally:

```bash
npm install
npm run build:web
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

## Help

* On Android, enable **Install unknown apps** for your browser/file manager if sideloading `DevPocket-android.apk` for the first time.
* If `npm run preview` fails with `EADDRINUSE`, close anything already listening on port `4173`.
* To list all headless CLI subcommands:

```bash
node -e "import('./src/core/cli.js').then((m) => console.log(m.runCliCommand(['--help']).output))"
```
