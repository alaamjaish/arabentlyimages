-- Supabase Schema for Vocabulary Image Generator
-- Run this SQL in your Supabase SQL Editor to create both tables

-- ============================================
-- PRESETS TABLE
-- Stores user preset configurations
-- ============================================

DROP TABLE IF EXISTS presets;

CREATE TABLE IF NOT EXISTS presets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  styles TEXT[] NOT NULL,
  selection_mode TEXT NOT NULL DEFAULT 'single',
  outline_style TEXT NOT NULL,
  visual_mood TEXT NOT NULL,
  use_brand_colors BOOLEAN DEFAULT false,
  background TEXT NOT NULL,
  composition TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL,
  text_content TEXT NOT NULL,
  resolution TEXT NOT NULL,
  variations_per_word INTEGER DEFAULT 1,
  llm_assisted_prompting BOOLEAN DEFAULT true,
  additional_prompt TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Only one preset can be default at a time
CREATE UNIQUE INDEX IF NOT EXISTS unique_default_preset ON presets (is_default) WHERE is_default = true;

-- Enable Row Level Security (RLS) - allowing public access for shared presets
ALTER TABLE presets ENABLE ROW LEVEL SECURITY;

-- Policies for presets table
CREATE POLICY "Allow public read access" ON presets
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access" ON presets
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access" ON presets
  FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access" ON presets
  FOR DELETE
  USING (true);


-- ============================================
-- IMAGES TABLE
-- Stores metadata for cloud-synced images
-- ============================================

DROP TABLE IF EXISTS images;

CREATE TABLE IF NOT EXISTS images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  word TEXT NOT NULL,
  prompt TEXT NOT NULL,
  style TEXT NOT NULL,
  visual_mood TEXT NOT NULL,
  background TEXT NOT NULL,
  composition TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL,
  variation_index INTEGER DEFAULT 0,
  text_content TEXT NOT NULL,
  use_brand_colors BOOLEAN DEFAULT false,
  outline_style TEXT NOT NULL,
  resolution TEXT NOT NULL,
  llm_assisted_prompting BOOLEAN DEFAULT true,
  additional_prompt TEXT,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster word lookups
CREATE INDEX IF NOT EXISTS idx_images_word ON images (word);

-- Index for faster style filtering
CREATE INDEX IF NOT EXISTS idx_images_style ON images (style);

-- Index for sorting by creation date
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images (created_at DESC);

-- Enable Row Level Security (RLS) - allowing public access
ALTER TABLE images ENABLE ROW LEVEL SECURITY;

-- Policies for images table
CREATE POLICY "Allow public read access" ON images
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access" ON images
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access" ON images
  FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access" ON images
  FOR DELETE
  USING (true);
