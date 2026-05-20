# ScreenCraft — App Store Screenshot Editor

Browser-based App Store & Google Play screenshot editor with a Freemium monetization model.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/screenshot-editor run dev` — run the React frontend (port 21706, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `SESSION_SECRET`, `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind v4 + shadcn/ui
- API: Express 5 (port 8080)
- Routing: wouter
- State: @tanstack/react-query + custom useProject hook (localStorage + server sync)
- Canvas: html-to-image, react-rnd, @dnd-kit
- AI: OpenAI via Replit AI Integrations proxy
- Build: Vite (frontend), esbuild (API CJS bundle)

## Where things live

```
artifacts/screenshot-editor/src/
  lib/
    plan.ts         ← Freemium plan context (FREE_THEME_IDS, FREE_DEVICE_IDS, usePlan)
    constants.ts    ← THEMES, DEVICES, COMBINATIONS, FONT_OPTIONS
    types.ts        ← All TypeScript types
    storage.ts      ← useProject hook (localStorage + server sync)
  components/
    upgrade-modal.tsx        ← Upgrade paywall modal + ProBadge
    editor/
      toolbar.tsx            ← Bottom pill toolbar (gated themes, devices, AI suggest)
      screenshot-editor.tsx  ← Main editor orchestrator
      sidebar.tsx            ← Slide list panel
      slide-canvas.tsx       ← The canvas/preview area
  pages/
    home.tsx        ← Landing page with pricing section
    editor.tsx      ← Editor page (wraps ScreenshotEditor)
artifacts/api-server/src/
  routes/
    projects.ts     ← GET/PUT /api/projects/:id
    upload.ts       ← POST /api/upload
    suggest.ts      ← POST /api/suggest (AI headlines, Pro feature)
```

## Architecture decisions

- **Plan context at App root**: `PlanContext.Provider` wraps the entire app in `App.tsx`. Upgrade modal state is lifted here so any component can trigger it with `showUpgrade(featureName)`.
- **localStorage plan persistence**: Plan status saved to `screencraft:plan:v1`. Demo unlock via promo codes (`SCREENCRAFT-PRO`, `PRO-DEMO`, `LAUNCH2024`).
- **Freemium gates**: Free tier → 2 themes (clean-light, dark-bold) + 2 devices (iphone, android). Pro → all 10 themes, all 6 devices, AI suggestions.
- **Gate pattern in toolbar**: Theme swatches get a 🔒 overlay + dimmed bg; clicking shows UpgradeModal. Device select intercepts `onValueChange` before passing to `setDevice`. AI suggest replaced with a locked CTA button.
- **Stripe payment**: "Upgrade Now" button opens a Stripe Payment Link URL (currently placeholder at `https://buy.stripe.com/screencraft-pro`). Update this URL with a real Stripe Payment Link when ready.

## Product

**Free tier:**
- 2 themes: Clean Light + Dark Bold
- 2 devices: iPhone, Android Phone
- All 7 slide layouts
- Unlimited slides per device
- Export PNG zip at all required resolutions
- Undo/redo, drag-and-drop screenshots

**Pro tier ($12/month or $99/year):**
- All 10 themes (8 premium)
- All 6 devices (+ iPad, Android 7", Android 10", Feature Graphic)
- AI headline suggestions (OpenAI)
- Multi-locale auto-translate
- Everything else in Free

## User preferences

- Port 8080 for API, port 21706 for frontend — both proxied at root
- No watermarks on free tier exports (UX decision)
- Demo promo codes for testing Pro: `SCREENCRAFT-PRO`, `PRO-DEMO`, `LAUNCH2024`

## Gotchas

- **Stripe URL placeholder**: `upgrade-modal.tsx` has `https://buy.stripe.com/screencraft-pro` — replace with a real Stripe Payment Link.
- The editor uses a project stored in `artifacts/api-server/data/` — wipe this file to reset.
- AI suggestions require `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` to be set (already configured via Replit AI Integrations).
- Always run `pnpm --filter @workspace/api-server run dev` (via workflow) before the frontend or API calls will 404.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
