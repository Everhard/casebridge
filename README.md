<div align="center">

<img src="resources/icon.png" alt="CaseBridge logo" width="112" />

# CaseBridge

**A registry of unlawfully detained and missing persons.**<br />
Keep every case, document and contact in one place, and see at a glance which cases need attention.

[![Latest release](https://img.shields.io/github/v/release/Everhard/casebridge?label=latest%20version&color=2f6bff)](https://github.com/Everhard/casebridge/releases/latest)
[![Windows · macOS · Linux](https://img.shields.io/badge/Windows%20·%20macOS%20·%20Linux-0b1426)](https://github.com/Everhard/casebridge/releases/latest)

### [⬇ Download the latest version](https://github.com/Everhard/casebridge/releases/latest)

</div>

<br />

![CaseBridge overview page](docs/images/overview.png)

## Features

- **Overview.** The home page shows how many people are held, missing, under review or
  released, which documents are on file and how fresh the data is.
- **Needs attention.** Open cases with missing documents, cases under review and cases
  that have not been updated for a long time are listed first, so nothing is forgotten.
- **Registry.** Search by name in any spelling (Ukrainian, Russian or Latin), by case
  code, settlement or place of detention. Filter by status and sort by any column.
- **Case card.** Personal details, circumstances of detention, place of detention,
  criminal proceedings, release, contact person and notes, all on one card.
  Cases can be edited and deleted.
- **Documents.** See which cases have a Coordination HQ extract and a data processing
  consent.
- **Two languages.** English and Ukrainian, switched at any time in **Settings**.
- **Your data stays with you.** The registry is stored on your computer. CaseBridge does
  not send it anywhere.
- **Automatic updates** on Windows and Linux.

## Download and install

Open the [latest release](https://github.com/Everhard/casebridge/releases/latest) and
download the file for your system from the **Download** table:

| System                          | File                                 |
| ------------------------------- | ------------------------------------ |
| Windows 10 and 11               | `CaseBridge-…-Windows-Setup.exe`     |
| macOS (Intel and Apple Silicon) | `CaseBridge-…-macOS.dmg`             |
| Linux (any distribution)        | `CaseBridge-…-Linux-x86_64.AppImage` |
| Ubuntu / Debian                 | `CaseBridge-…-Linux-amd64.deb`       |

<details>
<summary><b>Windows</b></summary>

Run the installer. It installs CaseBridge for your user and adds shortcuts to the Start
menu and the desktop.

The installer is not code-signed yet, so Windows may show a blue **Windows protected your
PC** window. Click **More info**, then **Run anyway**.

</details>

<details>
<summary><b>macOS</b></summary>

Open the `.dmg` file and drag **CaseBridge** to **Applications**.

The app is not signed by Apple yet, so macOS blocks it on first launch. Right-click
CaseBridge in **Applications** and choose **Open**, then **Open** again. If macOS says the
app is damaged, run this in Terminal once:

```bash
xattr -cr /Applications/CaseBridge.app
```

</details>

<details>
<summary><b>Linux</b></summary>

**AppImage** works on any distribution. Make the file executable and run it:

```bash
chmod +x CaseBridge-*-Linux-x86_64.AppImage
./CaseBridge-*-Linux-x86_64.AppImage
```

**Ubuntu / Debian:** install the `.deb` package:

```bash
sudo apt install ./CaseBridge-*-Linux-amd64.deb
```

</details>

## Updates

On **Windows** and **Linux** CaseBridge checks for a new version by itself and downloads it
in the background. When it is ready, a **Restart and update** button appears at the bottom
of the sidebar. If you do not press it, the update is installed the next time you close
the app.

On **macOS** updates are not automatic yet: download the new version from the
[latest release](https://github.com/Everhard/casebridge/releases/latest) and replace the
app in **Applications**. Your data is kept.

## Where your data is stored

All cases are kept in one file, `casebridge.db`:

| System  | Folder                                      |
| ------- | ------------------------------------------- |
| Windows | `%APPDATA%\CaseBridge\`                     |
| macOS   | `~/Library/Application Support/CaseBridge/` |
| Linux   | `~/.config/CaseBridge/`                     |

Before an update changes the format of this file, CaseBridge saves a backup copy in the
`backups` folder next to it (`backups/casebridge.backup-….db`, the 5 newest are kept). To
open the folder, press **Open folder** in **Settings**. To move the registry to another computer, copy
`casebridge.db` into the same folder there while CaseBridge is closed.

Deleting a case cannot be undone, so back up this file from time to time.

## Development

Building from source, tests, database migrations and releases are described in
[docs/development.md](docs/development.md).
