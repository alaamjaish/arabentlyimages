"use client";

import { useCallback, useRef } from "react";
import { useApiKey } from "./use-api-key";
import { useGeneratorStore, type QueuedTask, type QueuedWordTask, type QueuedTextTask } from "@/store/generator-store";
import { parseWords } from "@/lib/utils/word-parser";
import { parseTexts } from "@/lib/utils/text-parser";
import { generateFilename } from "@/lib/utils/filename-generator";
import { saveImage } from "@/lib/db/indexeddb";
import type { GeneratorSettings, GenerationTask } from "@/types/generator";
import type { LocalImage } from "@/types/image";

// Helper to extract GeneratorSettings from a LocalImage
function extractSettingsFromImage(
  image: LocalImage,
  additionalPrompt?: string
): GeneratorSettings {
  return {
    styles: [image.style],
    outlineStyle: image.outlineStyle as GeneratorSettings["outlineStyle"],
    visualMood: image.visualMood,
    useBrandColors: image.useBrandColors,
    background: image.background,
    composition: image.composition,
    aspectRatio: image.aspectRatio,
    textContent: image.textContent,
    resolution: image.resolution as GeneratorSettings["resolution"],
    variationsPerWord: 1,
    llmAssistedPrompting: image.llmAssistedPrompting,
    additionalPrompt: additionalPrompt ?? image.additionalPrompt,
  };
}

export function useGeneration() {
  const { apiKey } = useApiKey();
  const {
    setIsGenerating,
    decrementPendingCount,
    addGeneratedImage,
    addToQueue,
    shiftFromQueue,
  } = useGeneratorStore();

  // Helper to get current queue length directly from state
  const getQueueLength = () => useGeneratorStore.getState().taskQueue.length;

  // Track if we're currently processing the queue
  const isProcessingRef = useRef(false);

  // Process a single task
  const processTask = useCallback(
    async (task: QueuedTask, currentApiKey: string) => {
      const { settings } = task;
      try {
        let concept: string;
        let displayWord: string;
        let isTextTask = false;

        if (task.type === "text") {
          // Stage 1 for text: Scene analysis
          isTextTask = true;
          displayWord = task.textNumber;
          const sceneResponse = await fetch("/api/gemini/scene-analysis", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              apiKey: currentApiKey,
              textContent: task.textContent,
              textNumber: task.textNumber,
              sectionLabel: task.sectionLabel,
              additionalPrompt: settings.additionalPrompt,
              llmAssistedPrompting: settings.llmAssistedPrompting,
            }),
          });

          if (!sceneResponse.ok) {
            throw new Error("Scene analysis failed");
          }

          const sceneData = await sceneResponse.json();
          concept = sceneData.concept;
        } else {
          // Stage 1 for word: Concept generation
          displayWord = task.word;
          const conceptResponse = await fetch("/api/gemini/concept", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              apiKey: currentApiKey,
              word: task.word,
              additionalPrompt: settings.additionalPrompt,
              llmAssistedPrompting: settings.llmAssistedPrompting,
            }),
          });

          if (!conceptResponse.ok) {
            throw new Error("Concept generation failed");
          }

          const conceptData = await conceptResponse.json();
          concept = conceptData.concept;
        }

        // Stage 2: Generate image (identical for both)
        const imageResponse = await fetch("/api/gemini/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey: currentApiKey,
            concept,
            word: displayWord,
            style: task.style,
            outlineStyle: settings.outlineStyle,
            visualMood: settings.visualMood,
            useBrandColors: settings.useBrandColors,
            background: settings.background,
            composition: settings.composition,
            textContent: settings.textContent,
            aspectRatio: settings.aspectRatio,
            resolution: settings.resolution,
            referenceImageBase64: settings.referenceImageBase64,
          }),
        });

        if (!imageResponse.ok) {
          throw new Error("Image generation failed");
        }

        const { imageBase64, prompt } = await imageResponse.json();

        // Convert to blob
        const imageBlob = base64ToBlob(imageBase64, "image/png");

        // Create local image record with all new metadata
        const localImage: LocalImage = {
          id: crypto.randomUUID(),
          filename: generateFilename(
            isTextTask && task.type === "text" && task.sectionLabel
              ? `${task.sectionLabel}_${displayWord}`
              : displayWord,
            task.variationIndex,
            task.style
          ),
          word: displayWord,
          prompt,
          style: task.style,
          visualMood: settings.visualMood,
          background: settings.background,
          composition: settings.composition,
          aspectRatio: settings.aspectRatio,
          variationIndex: task.variationIndex,
          textContent: settings.textContent,
          useBrandColors: settings.useBrandColors,
          outlineStyle: settings.outlineStyle,
          resolution: settings.resolution,
          llmAssistedPrompting: settings.llmAssistedPrompting,
          additionalPrompt: settings.additionalPrompt,
          imageBlob,
          createdAt: new Date().toISOString(),
          syncedToCloud: false,
          ...(isTextTask && task.type === "text" ? {
            sourceType: "text" as const,
            textNumber: task.textNumber,
            sectionLabel: task.sectionLabel,
            originalTextContent: task.textContent,
          } : {}),
        };

        // Save to IndexedDB immediately (auto-save)
        await saveImage(localImage);

        // Add to generated images in store
        addGeneratedImage(localImage);

        decrementPendingCount();
      } catch (error) {
        console.error("Generation failed for task:", task, error);
        decrementPendingCount();
      }
    },
    [addGeneratedImage, decrementPendingCount]
  );

  // Process the queue with concurrency limit
  const processQueue = useCallback(
    async (currentApiKey: string) => {
      if (isProcessingRef.current) {
        return; // Already processing
      }

      isProcessingRef.current = true;
      setIsGenerating(true);

      const concurrencyLimit = 6;
      const activePromises: Promise<void>[] = [];

      const processNext = async (): Promise<void> => {
        const task = shiftFromQueue();
        if (!task) return;

        await processTask(task, currentApiKey);

        // Check if there are more tasks
        if (getQueueLength() > 0) {
          await processNext();
        }
      };

      // Start concurrent workers
      const initialQueueLength = getQueueLength();
      const workerCount = Math.min(concurrencyLimit, initialQueueLength);
      for (let i = 0; i < workerCount; i++) {
        activePromises.push(processNext());
      }

      await Promise.all(activePromises);

      isProcessingRef.current = false;
      setIsGenerating(false);
    },
    [shiftFromQueue, processTask, setIsGenerating]
  );

  // Main entry point for words
  const generateImages = useCallback(
    async (wordsInput: string, settings: GeneratorSettings) => {
      if (!apiKey) {
        console.error("API key not configured");
        return;
      }

      const words = parseWords(wordsInput);
      if (words.length === 0) {
        console.error("No words provided");
        return;
      }

      // Build tasks
      const tasks: QueuedWordTask[] = [];
      for (const word of words) {
        for (const style of settings.styles) {
          for (let v = 1; v <= settings.variationsPerWord; v++) {
            tasks.push({ type: "word", word, style, variationIndex: v, settings });
          }
        }
      }

      // Add to queue (this also increments pendingCount)
      addToQueue(tasks);

      // Start processing if not already running
      if (!isProcessingRef.current) {
        processQueue(apiKey);
      }
    },
    [apiKey, addToQueue, processQueue]
  );

  // Main entry point for texts
  const generateFromTexts = useCallback(
    async (textsInput: string, settings: GeneratorSettings) => {
      if (!apiKey) {
        console.error("API key not configured");
        return;
      }

      const texts = parseTexts(textsInput);
      if (texts.length === 0) {
        console.error("No texts provided");
        return;
      }

      // Build tasks
      const tasks: QueuedTextTask[] = [];
      for (const text of texts) {
        for (const style of settings.styles) {
          for (let v = 1; v <= settings.variationsPerWord; v++) {
            tasks.push({
              type: "text",
              textNumber: text.textNumber,
              sectionLabel: text.sectionLabel,
              textContent: text.content,
              style,
              variationIndex: v,
              settings,
            });
          }
        }
      }

      // Add to queue (this also increments pendingCount)
      addToQueue(tasks);

      // Start processing if not already running
      if (!isProcessingRef.current) {
        processQueue(apiKey);
      }
    },
    [apiKey, addToQueue, processQueue]
  );

  // Regenerate a single image using the EXACT SAME stored prompt
  const regenerateImage = useCallback(
    async (image: LocalImage) => {
      if (!apiKey) {
        console.error("API key not configured");
        return;
      }

      if (!image.prompt) {
        console.error("No stored prompt found for image");
        return;
      }

      setIsGenerating(true);
      useGeneratorStore.getState().incrementPendingCount();

      try {
        // Call image API directly with the STORED prompt (skip concept generation)
        const imageResponse = await fetch("/api/gemini/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey,
            prebuiltPrompt: image.prompt, // Use stored prompt directly
            aspectRatio: image.aspectRatio,
            resolution: image.resolution,
          }),
        });

        if (!imageResponse.ok) {
          throw new Error("Image regeneration failed");
        }

        const { imageBase64, prompt } = await imageResponse.json();

        // Convert to blob
        const imageBlob = base64ToBlob(imageBase64, "image/png");

        // Create new image record with same metadata
        const localImage: LocalImage = {
          id: crypto.randomUUID(),
          filename: generateFilename(image.word, 1, image.style),
          word: image.word,
          prompt, // Same prompt as original
          style: image.style,
          visualMood: image.visualMood,
          background: image.background,
          composition: image.composition,
          aspectRatio: image.aspectRatio,
          variationIndex: 1,
          textContent: image.textContent,
          useBrandColors: image.useBrandColors,
          outlineStyle: image.outlineStyle,
          resolution: image.resolution,
          llmAssistedPrompting: image.llmAssistedPrompting,
          additionalPrompt: image.additionalPrompt,
          imageBlob,
          createdAt: new Date().toISOString(),
          syncedToCloud: false,
        };

        // Save to IndexedDB
        await saveImage(localImage);

        // Add to generated images in store
        addGeneratedImage(localImage);
      } catch (error) {
        console.error("Regeneration failed:", error);
      } finally {
        decrementPendingCount();
        setIsGenerating(false);
      }
    },
    [apiKey, addGeneratedImage, decrementPendingCount, setIsGenerating]
  );

  // Edit an image by sending it back to the AI with an edit instruction
  const editImage = useCallback(
    async (image: LocalImage, editPrompt: string) => {
      if (!apiKey) {
        console.error("API key not configured");
        return;
      }

      if (!image.imageBlob) {
        console.error("No image blob found");
        return;
      }

      setIsGenerating(true);
      useGeneratorStore.getState().incrementPendingCount();

      try {
        // Convert blob to base64
        const imageBase64 = await blobToBase64(image.imageBlob);

        // Call edit API
        const response = await fetch("/api/gemini/edit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey,
            imageBase64,
            editPrompt,
            aspectRatio: image.aspectRatio,
            resolution: image.resolution,
          }),
        });

        if (!response.ok) {
          throw new Error("Image editing failed");
        }

        const { imageBase64: editedImageBase64 } = await response.json();

        // Convert to blob
        const editedBlob = base64ToBlob(editedImageBase64, "image/png");

        // Create edited image record
        const editedImage: LocalImage = {
          id: crypto.randomUUID(),
          filename: generateFilename(image.word, 1, image.style),
          word: image.word,
          prompt: `${image.prompt} [Edited: ${editPrompt}]`, // Append edit instruction to prompt
          style: image.style,
          visualMood: image.visualMood,
          background: image.background,
          composition: image.composition,
          aspectRatio: image.aspectRatio,
          variationIndex: 1,
          textContent: image.textContent,
          useBrandColors: image.useBrandColors,
          outlineStyle: image.outlineStyle,
          resolution: image.resolution,
          llmAssistedPrompting: image.llmAssistedPrompting,
          additionalPrompt: editPrompt, // Store the edit instruction
          editedFromId: image.id, // Track original image
          imageBlob: editedBlob,
          createdAt: new Date().toISOString(),
          syncedToCloud: false,
        };

        // Save to IndexedDB
        await saveImage(editedImage);

        // Add to generated images in store
        addGeneratedImage(editedImage);
      } catch (error) {
        console.error("Image editing failed:", error);
      } finally {
        decrementPendingCount();
        setIsGenerating(false);
      }
    },
    [apiKey, addGeneratedImage, decrementPendingCount, setIsGenerating]
  );

  return { generateImages, generateFromTexts, regenerateImage, editImage };
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
