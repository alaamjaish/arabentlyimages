# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build/Dev Commands

```bash
npm run dev      # Start Next.js development server
npm run build    # Build for production
npm run start    # Run production server
npm run lint     # Run ESLint
```

## Architecture Overview

### Two-Stage AI Generation Pipeline

1. **Concept Generation** (`/api/gemini/concept`) - Generates visual concept description from word using `gemini-3-flash-preview`
2. **Image Generation** (`/api/gemini/image`) - Creates image from concept + style parameters using `gemini-3-pro-image-preview`

### State Management

- **Zustand** for global state
- `src/store/generator-store.ts` - Generator settings, generation state, pending tasks
- `src/store/gallery-store.ts` - Gallery images, filters, active tab

### Storage Architecture (Local-First with Optional Cloud)

- **IndexedDB** (`src/lib/db/indexeddb.ts`) - Primary local storage for images and metadata
- **Supabase** (`src/lib/db/supabase.ts`) - Optional cloud sync, tracks `syncedToCloud` flag

**Supabase Tables Required:**
- `images` - For cloud image sync
- `presets` - For storing user presets (with `is_default` flag support)

### Next.js App Router Structure

```
src/app/
├── api/gemini/          # API routes (concept, image, test)
├── gallery/page.tsx     # Gallery view
├── settings/page.tsx    # API key management
├── layout.tsx           # Root layout with Header
└── page.tsx             # Home/Generator page
```

## Key Patterns

### API Routes

- Located in `src/app/api/gemini/`
- Each route exports async `POST` function
- Accepts API key in request body (not env var) for user-provided keys

### Constants Organization

All generation options in `src/lib/constants/`:
- `styles.ts` - 25 art styles with descriptions and categories
- `moods.ts` - 4 mood options
- `backgrounds.ts` - 6 background styles
- `compositions.ts` - 5 composition types
- `aspect-ratios.ts` - 10 aspect ratio options
- `text-options.ts` - Text modes (no-text, english-label, arabic-label)
- `color-options.ts` - Color schemes
- `variations.ts` - Variation count options (1-4)
- `cultural-contexts.ts` - 5 cultural context options (neutral, western, middle-eastern, asian, multicultural)
- `outline-styles.ts` - Outline style options
- `subject-treatments.ts` - Subject treatment options
- `resolutions.ts` - Resolution options

### Presets System

Cloud-based preset management for saving/loading generator configurations:

**Hooks:**
- `src/lib/hooks/use-presets.ts` - CRUD operations for presets stored in Supabase

**Components:**
- `src/components/generator/preset-selector.tsx` - Preset selection dropdown
- `src/components/generator/preset-manager.tsx` - Full preset management UI
- `src/components/generator/save-preset-dialog.tsx` - Dialog for saving new presets
- `src/components/generator/default-preset-loader.tsx` - Auto-loads default preset on mount

Presets are stored in the Supabase `presets` table and support marking one preset as default (`is_default` flag).

### Type Definitions

Located in `src/types/`:
- `image.ts` - `LocalImage`, `CloudImage`, `ImageMetadata`
- `generator.ts` - `GeneratorSettings`, `GenerationTask`, `GenerationResult`
- `preset.ts` - Preset configurations

### Generation Workflow

```
Words Input → Parse (comma/dash/newline) → Build Task Queue
    → Process with concurrency limit (3)
    → For each: Concept → Image → Blob → IndexedDB → Store
```

## Important Files

### Core Logic
- `src/lib/hooks/use-generation.ts` - Main generation logic, task queue processing
- `src/lib/hooks/use-api-key.ts` - API key management (localStorage)
- `src/lib/hooks/use-presets.ts` - Preset management (Supabase CRUD)
- `src/lib/hooks/use-cloud-images.ts` - Cloud image sync
- `src/lib/utils/word-parser.ts` - Parse words from various separators

### Components
- `src/components/generator/generator-panel.tsx` - Main generator form
- `src/components/generator/results-panel.tsx` - Display generated images
- `src/components/generator/preset-selector.tsx` - Preset selection
- `src/components/gallery/gallery-grid.tsx` - Image grid display
- `src/components/shared/image-card.tsx` - Reusable image card

### UI Components
- `src/components/ui/` - Radix UI + Tailwind components (button, dialog, tabs, etc.)

## Environment Variables

```bash
# Google Gemini API (can also be set via Settings page)
NEXT_PUBLIC_GEMINI_API_KEY=<api-key>

# Supabase (optional, for cloud sync)
NEXT_PUBLIC_SUPABASE_URL=<project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

## Key Dependencies

- **Next.js 16** with App Router
- **React 19**
- **Zustand** for state management
- **IDB** for IndexedDB wrapper
- **@supabase/supabase-js** for cloud storage
- **@google/generative-ai** for Gemini SDK
- **Radix UI** components with Tailwind CSS

## Path Alias

`@/*` maps to `./src/*` (configured in tsconfig.json)
