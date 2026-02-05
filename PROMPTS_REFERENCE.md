# Prompts Reference

This document lists all files containing prompt content for the AI image generation pipeline. Use this as a quick reference for manually editing prompts.

---

## 1. Concept Generation System Prompt

**File:** `src/app/api/gemini/concept/route.ts`
**Lines:** 4-22
**Purpose:** System instruction that guides the AI to generate visual concept descriptions from vocabulary words. Defines rules for handling different word types (nouns, verbs, adjectives, prepositions, phrases) and cultural context considerations.

---

## 2. Concept User Prompt Builder

**File:** `src/app/api/gemini/concept/route.ts`
**Lines:** 56-59
**Purpose:** Runtime prompt construction that combines the vocabulary word with optional context hints. This is the dynamic part sent to the model alongside the system prompt.

---

## 3. Image Generation Prompt Builder

**File:** `src/app/api/gemini/image/route.ts`
**Lines:** 9-69
**Purpose:** The `buildPrompt()` function that assembles the final image generation prompt from all style parameters (style, outline, mood, composition, background, text options). Controls the order and formatting of prompt components.

---

## 4. Style Descriptions

**File:** `src/lib/constants/styles.ts`
**Lines:** 8-79
**Purpose:** Art style definitions with prompt descriptions. Each style (Cartoon 2D, Pixar 3D, Flat Illustration, etc.) has a `description` field that becomes part of the image prompt.

**Styles included:**
- cartoon-2d, pseudo-3d, pixar-3d
- flat-illustration, vector-svg, doodle-art
- storybook, isometric-icon, soft-flat, corporate-flat

---

## 5. Mood Descriptions

**File:** `src/lib/constants/moods.ts`
**Lines:** 7-36
**Purpose:** Color/mood palette definitions. Each mood option has a `description` field that guides the AI's color choices.

**Moods included:**
- bright-cheerful, soft-calm, bold-vibrant, neutral-professional, ai-choice

---

## 6. Background Descriptions

**File:** `src/lib/constants/backgrounds.ts`
**Lines:** 7-26
**Purpose:** Background style definitions that control how the subject is placed in the scene.

**Backgrounds included:**
- clean (isolated subject)
- minimal (subtle environmental hints)
- full-scene (contextual environment)

---

## 7. Composition Descriptions

**File:** `src/lib/constants/compositions.ts`
**Lines:** 7-25
**Purpose:** Layout and framing instructions for subject placement.

**Compositions included:**
- centered, breathing-room, full-bleed

---

## 8. Outline Style Descriptions

**File:** `src/lib/constants/outline-styles.ts`
**Lines:** 7-28
**Purpose:** Line/outline style definitions that affect the visual treatment of shapes.

**Outline styles included:**
- bold, thin, none, not-mentioned (AI's choice)

---

## 9. Text Option Descriptions

**File:** `src/lib/constants/text-options.ts`
**Lines:** 7-38
**Purpose:** Instructions for text inclusion/exclusion in generated images. Critical for controlling whether text appears in the image.

**Text options included:**
- no-text, arabic-only, english-only
- allow-arabic-clues, allow-english-clues

---

## 10. API Test Prompt

**File:** `src/app/api/gemini/test/route.ts`
**Line:** 19
**Purpose:** Simple validation prompt used to test if the API key is working.

---

## Quick Edit Reference

| Component | File | Lines |
|-----------|------|-------|
| System Prompt | `src/app/api/gemini/concept/route.ts` | 4-22 |
| User Prompt | `src/app/api/gemini/concept/route.ts` | 56-59 |
| Prompt Builder | `src/app/api/gemini/image/route.ts` | 9-69 |
| Styles | `src/lib/constants/styles.ts` | 8-79 |
| Moods | `src/lib/constants/moods.ts` | 7-36 |
| Backgrounds | `src/lib/constants/backgrounds.ts` | 7-26 |
| Compositions | `src/lib/constants/compositions.ts` | 7-25 |
| Outlines | `src/lib/constants/outline-styles.ts` | 7-28 |
| Text Options | `src/lib/constants/text-options.ts` | 7-38 |
| API Test | `src/app/api/gemini/test/route.ts` | 19 |
