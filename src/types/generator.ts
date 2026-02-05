export interface GeneratorSettings {
  styles: string[];
  outlineStyle: "bold" | "thin" | "none" | "not-mentioned";
  visualMood: string;
  useBrandColors: boolean;
  background: string;
  composition: string;
  aspectRatio: string;
  textContent: string;
  resolution: "1K" | "2K" | "4K";
  variationsPerWord: number;
  llmAssistedPrompting: boolean;
  additionalPrompt?: string;
  referenceImageBase64?: string;
}

export interface GenerationTask {
  word: string;
  style: string;
  variationIndex: number;
}

export interface TextGenerationTask {
  textNumber: string;
  sectionLabel: string;
  textContent: string;
  style: string;
  variationIndex: number;
}

export interface GenerationResult {
  task: GenerationTask;
  success: boolean;
  imageId?: string;
  error?: string;
}
