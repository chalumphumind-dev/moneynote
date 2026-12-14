# MoneyNote

A personal income/expense tracker with wallets (pockets) and debts, as a PWA (installs to the phone's home screen and works offline).

**Stack:** Vite · React 19 · TypeScript · Zustand (persisted to localStorage) · vite-plugin-pwa (Workbox)

## Features
- **Wallets (กระเป๋า):** split money into wallets (cash, bank, savings…), set an opening balance and an optional savings goal, top up, move money between wallets, archive old wallets
- **Income / expense:** every entry belongs to a wallet; transfers between wallets are not counted as income/expense
- **Debts:** "I owe" / "owed to me", due dates, partial payments, overdue alerts; a payment can be recorded as an expense/income from a chosen wallet
- **Summary:** by category per month + 6-month income vs. expense trend
- Custom categories, JSON backup/restore, dark mode

All data stays on the device. Data from v1 (the plain-HTML version) is migrated automatically on first launch.

## Scripts
```bash
npm install
npm run dev        # dev server (also reachable from a phone on the same Wi-Fi)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

## Project structure
```
src/
  types.ts              data model
  store/data.ts         persisted app data + all mutations (zustand)
  store/migrate.ts      v1 → v2 migration / backup import validation
  store/ui.ts           UI state: tab, month, open sheet, toast
  lib/                  formatting, dates, balance calculations, hooks
  components/           shared UI (bottom nav, sheet host, pickers…)
  features/             transactions · wallets · debts
  screens/              home · summary · settings
```

## Deploy
Every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`):
https://chalumphumind-dev.github.io/moneynote/

The build uses relative paths, so `dist/` also works on any other static HTTPS host.
Then on the phone: **iPhone** Safari → Share → Add to Home Screen · **Android** Chrome → ⋮ → Install app.
