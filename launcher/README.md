# TuuuxVisuals Launcher

Standalone Windows launcher for **Minecraft Java 1.21.1 + Fabric** and the TuuuxVisuals client.

## Requirements

- Windows 10/11 x64
- Node.js 20+ (development/build only)
- A Microsoft account that owns Minecraft: Java Edition
- Internet access for the first installation and game downloads

## Development

```powershell
cd launcher
npm install
npm start
```

## Build Windows installer

```powershell
npm run dist
```

The installer is written to `launcher/dist/`.

## What it does

- Microsoft OAuth login through the EML Lib Electron integration.
- Downloads Minecraft 1.21.1 and the latest Fabric loader compatible with it.
- Installs the required Java runtime automatically.
- Launches a separate Minecraft instance in `.TuuuxVisuals`.
- Lets the player select allocated RAM (2–12 GB).

The launcher does not ask for or store a Microsoft password. Authentication is handled by the Microsoft login window. The account token currently lives only in the launcher's memory and the user may need to sign in again after closing the launcher.

## Important

This is an independent community launcher, not an official Minecraft product. Minecraft Java Edition must be owned by the player. Never share Microsoft credentials or tokens.
