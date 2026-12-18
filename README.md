# CaseBridge

Десктопное приложение на Electron + React + TypeScript (electron-vite).

## Требования

- Node.js 24+
- npm 11+

## Разработка

```bash
npm install
npm run dev
```

## Проверки

```bash
npm run typecheck
npm run lint
npm run format
```

## Сборка

```bash
npm run build         # сборка в out/
npm run build:linux   # AppImage + deb в dist/
npm run build:win     # установщик NSIS
npm run build:mac     # dmg
```
