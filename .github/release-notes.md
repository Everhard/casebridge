## What's new

<!-- Describe the changes in this version before publishing the release. -->

## Download

| System                          | File                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Windows                         | [CaseBridge-{{version}}-Windows-Setup.exe](https://github.com/Everhard/casebridge/releases/download/v{{version}}/CaseBridge-{{version}}-Windows-Setup.exe)         |
| macOS (Intel and Apple Silicon) | [CaseBridge-{{version}}-macOS.dmg](https://github.com/Everhard/casebridge/releases/download/v{{version}}/CaseBridge-{{version}}-macOS.dmg)                         |
| Linux (any distribution)        | [CaseBridge-{{version}}-Linux-x86_64.AppImage](https://github.com/Everhard/casebridge/releases/download/v{{version}}/CaseBridge-{{version}}-Linux-x86_64.AppImage) |
| Ubuntu / Debian                 | [CaseBridge-{{version}}-Linux-amd64.deb](https://github.com/Everhard/casebridge/releases/download/v{{version}}/CaseBridge-{{version}}-Linux-amd64.deb)             |

**Notes**

- **Windows:** the installer is not code-signed. If SmartScreen warns you, click **More info** → **Run anyway**.
- **macOS:** the app is not signed by Apple. On first launch, right-click the app and choose **Open**, or run `xattr -cr /Applications/CaseBridge.app` in Terminal. On macOS, download new versions from this page manually.
- **Linux AppImage:** make the file executable before running it: `chmod +x CaseBridge-{{version}}-Linux-x86_64.AppImage`.
- On Windows and Linux the installed app updates itself. The `latest*.yml` and `.blockmap` files are used for these updates; you do not need to download them.
