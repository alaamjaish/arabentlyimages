import { create } from "zustand";
import type { GeneratorSettings, GenerationTask, TextGenerationTask } from "@/types/generator";
import type { LocalImage } from "@/types/image";

// Discriminated union for queued tasks
export interface QueuedWordTask extends GenerationTask {
  type: "word";
  settings: GeneratorSettings;
}

export interface QueuedTextTask extends TextGenerationTask {
  type: "text";
  settings: GeneratorSettings;
}

export type QueuedTask = QueuedWordTask | QueuedTextTask;

export interface GeneratorState {
  // Input
  wordsInput: string;
  setWordsInput: (input: string) => void;
  textsInput: string;
  setTextsInput: (input: string) => void;
  activeInputTab: "words" | "texts";
  setActiveInputTab: (tab: "words" | "texts") => void;

  // Settings
  settings: GeneratorSettings;
  updateSettings: (partial: Partial<GeneratorSettings>) => void;
  resetSettings: () => void;
  loadPreset: (preset: GeneratorSettings) => void;

  // Reference image actions
  setReferenceImage: (base64: string) => void;
  clearReferenceImage: () => void;

  // Selection mode
  selectionMode: "single" | "multi";
  setSelectionMode: (mode: "single" | "multi") => void;

  // Generation state
  isGenerating: boolean;
  pendingCount: number;
  generatedImages: LocalImage[];
  setIsGenerating: (value: boolean) => void;
  setPendingCount: (count: number) => void;
  incrementPendingCount: () => void;
  decrementPendingCount: () => void;
  addGeneratedImage: (image: LocalImage) => void;
  clearGeneratedImages: () => void;

  // Task queue for sequential batch processing
  taskQueue: QueuedTask[];
  addToQueue: (tasks: QueuedTask[]) => void;
  shiftFromQueue: () => QueuedTask | undefined;
  clearQueue: () => void;
}

const defaultSettings: GeneratorSettings = {
  styles: ["cartoon-2d"],
  outlineStyle: "not-mentioned",
  visualMood: "bright-cheerful",
  useBrandColors: false,
  background: "clean",
  composition: "centered",
  aspectRatio: "1:1",
  textContent: "no-text",
  resolution: "2K",
  variationsPerWord: 1,
  llmAssistedPrompting: true,
  additionalPrompt: "",
  referenceImageBase64: undefined,
};

export const useGeneratorStore = create<GeneratorState>((set) => ({
  // Input
  wordsInput: "",
  setWordsInput: (input) => set({ wordsInput: input }),
  textsInput: "",
  setTextsInput: (input) => set({ textsInput: input }),
  activeInputTab: "words",
  setActiveInputTab: (tab) => set({ activeInputTab: tab }),

  // Settings
  settings: defaultSettings,
  updateSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),
  resetSettings: () => set({ settings: defaultSettings }),
  loadPreset: (preset) => set({ settings: preset }),

  // Reference image actions
  setReferenceImage: (base64) =>
    set((state) => ({
      settings: { ...state.settings, referenceImageBase64: base64 },
    })),
  clearReferenceImage: () =>
    set((state) => ({
      settings: { ...state.settings, referenceImageBase64: undefined },
    })),

  // Selection mode
  selectionMode: "single",
  setSelectionMode: (mode) => set({ selectionMode: mode }),

  // Generation state
  isGenerating: false,
  pendingCount: 0,
  generatedImages: [],
  setIsGenerating: (value) => set({ isGenerating: value }),
  setPendingCount: (count) => set({ pendingCount: count }),
  incrementPendingCount: () =>
    set((state) => ({ pendingCount: state.pendingCount + 1 })),
  decrementPendingCount: () =>
    set((state) => ({ pendingCount: Math.max(0, state.pendingCount - 1) })),
  addGeneratedImage: (image) =>
    set((state) => ({
      generatedImages: [image, ...state.generatedImages],
    })),
  clearGeneratedImages: () => set({ generatedImages: [] }),

  // Task queue
  taskQueue: [],
  addToQueue: (tasks) =>
    set((state) => ({
      taskQueue: [...state.taskQueue, ...tasks],
      pendingCount: state.pendingCount + tasks.length,
    })),
  shiftFromQueue: () => {
    let task: QueuedTask | undefined;
    set((state) => {
      task = state.taskQueue[0];
      return { taskQueue: state.taskQueue.slice(1) };
    });
    return task;
  },
  clearQueue: () => set({ taskQueue: [], pendingCount: 0 }),
}));
