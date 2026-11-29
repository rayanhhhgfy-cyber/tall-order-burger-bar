# Tall Order — Burger Bar

A burger bar on one screen: tap a layer and it drops onto the stack, the
receipt adds it up, and the top bun crowns the order. English and Arabic
(RTL) included — use the **عربي / EN** switch in the header.

## Every button works

- **Menu / Our grill / Order** in the nav scroll to that part of the page and
  flash it so you can see where you landed. **Visit** opens the visit panel.
- **Find a table** opens a booking form (name, date, time, guests) and
  confirms with a booking reference, saved in the browser.
- **Tall Order** logo scrolls back to the top.
- Tray tiles add layers, tapping the stack or the receipt `−` removes them,
  **Crown it** drops the top bun and shows the order card, **Start over**
  clears the stack, **Build another** starts a fresh order.

## Run it

```bash
bun install
bun run dev
```

No database is needed. The app only touches Postgres through
`/api/health`, which reports `{ ok: true, db: false }` when `DATABASE_URL`
is not set. Set `DATABASE_URL` to make the health check ping a real
database.

## Deploy

Push to GitHub and import the repo in Vercel — no environment variables
required. Layer photos are served from the SmartDuke Studio demo origin.

## Change the menu

Everything you are likely to change lives in `src/config.ts` — brand,
prices, layers, sides and the starting stack. Arabic names and notes sit
next to the English ones; UI strings live in `src/i18n.ts`.
