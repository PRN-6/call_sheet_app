# CallSheet

CallSheet is a focused film production call sheet manager built for preparing, previewing, printing, and sharing daily shoot call sheets without unnecessary SaaS clutter or backend setup.

## Features Implemented

- **Call Sheet Editor (`/`)**
  - **Shoot Information:** Production name, shoot date, shooting location, general crew call time, and optional production notes with inline field validation.
  - **Scene Schedule:** Add, edit, and delete scenes (scene number, short description, shooting time) with automatic chronological sorting and natural scene-number tie-breaking (`2` before `10`, `12` before `12A`).
  - **Cast Management:** Add, edit, and delete cast members (actor name, character name, individual call time) automatically sorted by individual call time.
  - **Undo & Reset:** Non-intrusive undo banner after deleting scenes or cast rows, plus a confirmation dialog to clear the draft to a blank call sheet (or reload the sample shoot).
- **Final Call Sheet Document (`/preview`)**
  - Editorial production document layout emphasizing the **Production Name**, **Shoot Date**, **General Crew Call**, **Shooting Location**, **Scene Schedule**, **Cast Calls**, and optional **Production Notes**.
  - Designed for quick scanning on both desktop and mobile screens.
- **Dedicated Print Output**
  - Clean `@media print` stylesheet via `window.print()` that hides navigation/editor chrome, normalizes paper margins, preserves high-contrast callout styling, and avoids splitting table rows across page breaks.
- **Read-Only URL Hash Sharing (`/#s=...`)**
  - Encodes the call sheet JSON payload safely into the URL hash using UTF-8 `TextEncoder` and URL-safe Base64url encoding.
  - Opening a share link displays a strictly **read-only** view with Copy Link and Print actions, with zero editing controls exposed.
  - Validates decoded payloads strictly and displays clear recovery errors for truncated, malformed, or invalid links.
- **Reliable LocalStorage Persistence**
  - Automatically persists edits under a versioned storage key (`callsheet.draft.v1`) and restores drafts across page refreshes.
  - Safely handles corrupt JSON or restricted/unavailable browser storage without crashing.

## Technology Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **shadcn/ui** component patterns built on **Radix UI** (`Dialog`, `AlertDialog`, `Label`, `Slot`) + `class-variance-authority`
- **Lucide React** for icons
- **Motion (`motion/react`)** for restrained dialog, toast, and document fade transitions
- **React Router (`react-router-dom`)**
- **Vitest** + `jsdom` for automated unit tests

## Project Structure

```text
src/
  components/
    callsheet/
      CallSheetDocument.tsx   # Final production call sheet layout (Preview + Shared + Print)
      ShareDialog.tsx         # Read-only URL hash share modal
    cast/
      CastFormDialog.tsx      # Add/edit cast modal with validation
      CastSection.tsx         # Sorted cast table + responsive mobile list
    forms/
      ShootDetailsForm.tsx    # Production header, date, location, general call, notes
    layout/
      AppHeader.tsx           # Minimal navigation, project title, save status, actions
    scenes/
      SceneFormDialog.tsx     # Add/edit scene modal with validation
      SceneScheduleSection.tsx# Chronological scene table + responsive mobile list
    ui/                       # Reusable Tailwind + Radix UI primitives
  hooks/
    useCallSheetDraft.ts      # LocalStorage-backed state & mutations
  lib/
    __tests__/                # Vitest unit tests (sorting, sharing, storage, validation)
    formatting.ts             # Date/time formatting & ID helpers
    sampleData.ts             # Starter sample & blank call sheet factories
    sharing.ts                # UTF-8 Base64url encode/decode & URL hash helpers
    sorting.ts                # Chronological scene & cast sorting
    storage.ts                # Versioned LocalStorage helpers with fallbacks
    utils.ts                  # Classname merge helper
    validation.ts             # Form & schema validation
  pages/
    EditorPage.tsx
    PreviewPage.tsx
    SharedCallSheetPage.tsx
  types/
    callsheet.ts              # ShootDetails, Scene, CastMember, CallSheet interfaces
  App.tsx
  index.css                   # Theme tokens & @media print stylesheet
  main.tsx
```

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Typecheck & lint
npm run typecheck
npm run lint

# Build production bundle
npm run build
```

## Known Limitations

- **Local-only persistence:** Drafts are saved in your browser's `localStorage` under `callsheet.draft.v1`. Edits are not synchronized across devices or browsers.
- **Snapshot share links:** Share links embed the full call sheet JSON in the URL hash (`#s=...`). They work without a backend or user accounts, but edits made after sharing will not update previously generated links. Very large call sheets produce longer URLs.

## Deployment (Vercel)

This repository includes `vercel.json` with an SPA fallback rewrite so direct refreshes on `/preview` resolve cleanly.

1. Push the repository to GitHub/GitLab/Bitbucket (or run `npx vercel` directly from the project root).
2. Import the project in Vercel using the **Vite** framework preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy. No environment variables or backend services are required.
