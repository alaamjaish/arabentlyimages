import { NextRequest, NextResponse } from "next/server";
import { STYLES } from "@/lib/constants/styles";
import { MOODS } from "@/lib/constants/moods";
import { BACKGROUNDS } from "@/lib/constants/backgrounds";
import { COMPOSITIONS } from "@/lib/constants/compositions";
import { OUTLINE_STYLES } from "@/lib/constants/outline-styles";
import { TEXT_OPTIONS } from "@/lib/constants/text-options";

function buildPrompt(
  concept: string,
  style: string,
  outlineStyle: string,
  visualMood: string,
  useBrandColors: boolean,
  background: string,
  composition: string,
  textContent: string
): string {
  const parts: string[] = [];

  // 1. Style description
  const styleDesc = STYLES[style]?.description;
  if (styleDesc) parts.push(styleDesc);

  // 2. Outline style (if specified)
  if (outlineStyle !== "not-mentioned") {
    const outlineDesc = OUTLINE_STYLES[outlineStyle]?.description;
    if (outlineDesc) parts.push(outlineDesc);
  }

  // 3. Subject/concept from AI or simple description
  parts.push(concept);

  // 4. Educational context
  parts.push("single-concept illustration for language learning");

  // 5. Mood/colors (only if not AI's choice)
  if (visualMood !== "ai-choice") {
    const moodDesc = MOODS[visualMood]?.description;
    if (moodDesc) parts.push(moodDesc);
  }

  // 6. Composition
  const compDesc = COMPOSITIONS[composition]?.description;
  if (compDesc) parts.push(compDesc);

  // 7. Background
  const bgDesc = BACKGROUNDS[background]?.description;
  if (bgDesc) parts.push(bgDesc);

  // 8. Brand colors override
  if (useBrandColors) {
    parts.push(
      "Use teal (#00ADB5) as primary color and orange (#FF7E36) as accent color."
    );
  }

  // 9. Text instruction (CRITICAL - last for emphasis)
  const textDesc = TEXT_OPTIONS[textContent]?.description;
  if (textDesc) {
    if (textContent === "no-text") {
      parts.push(`IMPORTANT: ${textDesc}`);
    } else {
      parts.push(textDesc);
    }
  }

  return parts.join(" ");
}

export async function POST(request: NextRequest) {
  try {
    const {
      apiKey,
      concept,
      word,
      style,
      outlineStyle,
      visualMood,
      useBrandColors,
      background,
      composition,
      textContent,
      aspectRatio,
      resolution,
      referenceImageBase64,
      prebuiltPrompt, // Optional: use this prompt directly instead of building one
    } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    // If prebuiltPrompt is provided, skip validation and use it directly
    if (!prebuiltPrompt && (!concept || !word)) {
      return NextResponse.json(
        { error: "Concept and word are required (or provide prebuiltPrompt)" },
        { status: 400 }
      );
    }

    // Use prebuiltPrompt if provided, otherwise build a new prompt
    const prompt = prebuiltPrompt || buildPrompt(
      concept,
      style,
      outlineStyle || "not-mentioned",
      visualMood || "bright-cheerful",
      useBrandColors || false,
      background || "clean",
      composition || "centered",
      textContent || "no-text"
    );

    // Use Nano Banana Pro (gemini-3-pro-image-preview)
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent";

    // Build the content parts - text prompt and optionally reference image
    const contentParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: prompt },
    ];

    // Add reference image if provided
    if (referenceImageBase64) {
      contentParts.push({
        inlineData: {
          mimeType: "image/png",
          data: referenceImageBase64,
        },
      });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: contentParts,
          },
        ],
        generationConfig: {
          imageConfig: {
            aspectRatio: aspectRatio || "1:1",
            imageSize: resolution || "2K",
          },
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Nano Banana Pro API error:", errorData);
      return NextResponse.json(
        { error: errorData.error?.message || "Image generation failed" },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Check if response contains an image
    if (data.candidates && data.candidates[0]?.content?.parts) {
      for (const part of data.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return NextResponse.json({
            imageBase64: part.inlineData.data,
            prompt,
          });
        }
      }
    }

    // If no image in response, return error with details
    console.error("No image in response:", JSON.stringify(data, null, 2));
    return NextResponse.json(
      { error: "No image generated in response", details: data },
      { status: 500 }
    );
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate image", details: String(error) },
      { status: 500 }
    );
  }
}
