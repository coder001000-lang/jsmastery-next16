`
# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.
``

Project overview
- Framework: Next.js 16 (App Router, TypeScript, React 19)
- Styling: Tailwind CSS v4 via PostCSS; custom utilities and design tokens in app/globals.css
- Notable libs: mongoose (MongoDB), ogl (WebGL effect), lucide-react; PostHog client/server packages are installed
- Aliases: TypeScript path alias "@/*" -> project root (see tsconfig.json)

Commands
- Install deps (uses package-lock.json):
  - npm ci
- Dev server:
  - npm run dev  # http://localhost:3000
- Build:
  - npm run build
- Start (production):
  - npm start
- Lint:
  - npm run lint            # runs eslint
  - npx eslint --ext .ts,.tsx .  # lint the repo
- Typecheck:
  - npx tsc --noEmit
- Tests:
  - No test runner is configured in package.json

Architecture and key pieces
- Routing/UI (app/)
  - app/layout.tsx: Root layout; loads Google fonts, global styles, NavBar, and a LightRays visual overlay
  - app/page.tsx: Home page; renders a hero, Explore button, and a Featured Events list
- Components (components/)
  - NavBar.tsx: Fixed, translucent top navigation using next/link and next/image
  - EventCard.tsx: Event preview card linking to /events/[slug]
  - ExploreBtn.tsx: Client component linking to #events anchor
  - LightRays.tsx: Client component rendering a WebGL shader effect with ogl; uses IntersectionObserver and requestAnimationFrame; configurable via props (origin, color, speed, etc.)
- Styles
  - app/globals.css: Tailwind v4 setup (@tailwindcss/postcss), CSS variables for theme, utility classes (@utility) and component styles (@layer components)
- Server/data utilities (lib/)
  - lib/mongodb.ts: Mongoose connection helper with a dev-time global cache to avoid multiple connections during hot reloads; expects MONGODB_URI
  - lib/utils.ts: cn helper using clsx + tailwind-merge
- Public assets (public/): Icons and sample event images
- Config
  - next.config.ts: Rewrites PostHog ingest URLs and sets skipTrailingSlashRedirect=true (supports PostHog trailing-slash API)
  - postcss.config.mjs: Loads @tailwindcss/postcss plugin
  - tsconfig.json: Strict TS settings, JSX react-jsx, alias "@/*"

Environment
- Create .env.local and set:
  - MONGODB_URI=…  # required by lib/mongodb.ts when DB access is used

Notes and gotchas
- app/page.tsx imports from "@/constants" but no such module exists in the repo; add it with an exported events array (used to render Featured Events) or update the import
- Linting: package.json defines "lint": "eslint" without a project .eslintrc.*; run npx eslint --ext .ts,.tsx . or add an ESLint config (e.g., extends "next/core-web-vitals")
- PostHog: Dependencies and rewrites are present, but no client/server initialization is in code; add initialization if analytics is desired
