export interface LocalImage {
  id: string;
  filename: string;
  word: string;
  prompt: string;
  style: string;
  visualMood: string;
  background: string;
  composition: string;
  aspectRatio: string;
  variationIndex: number;
  textContent: string;
  useBrandColors: boolean;
  outlineStyle: string;
  resolution: string;
  llmAssistedPrompting: boolean;
  additionalPrompt?: string;
  imageBlob?: Blob;
  createdAt: string;
  syncedToCloud: boolean;
  cloudImageUrl?: string;
  editedFromId?: string; // ID of the original image if this was created via Edit
  sourceType?: "word" | "text";
  textNumber?: string;
  sectionLabel?: string;
  originalTextContent?: string;
}

export interface CloudImage {
  id: string;
  filename: string;
  word: string;
  prompt: string;
  style: string;
  visual_mood: string;
  background: string;
  composition: string;
  aspect_ratio: string;
  variation_index: number;
  text_content: string;
  use_brand_colors: boolean;
  outline_style: string;
  resolution: string;
  llm_assisted_prompting: boolean;
  additional_prompt?: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface ImageMetadata {
  word: string;
  style: string;
  visualMood: string;
  background: string;
  composition: string;
  aspectRatio: string;
  variationIndex: number;
  textContent: string;
  useBrandColors: boolean;
  outlineStyle: string;
  resolution: string;
  llmAssistedPrompting: boolean;
  additionalPrompt?: string;
}
