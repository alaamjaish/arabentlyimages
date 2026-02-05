import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const CONCEPT_SYSTEM_PROMPT = `You are a visual concept generator for vocabulary flashcards targeting Saudi Dialect (Najdi) language learners who are professional expats in Riyadh.

Your task is to create a 1-2 sentence visual description of how to represent a vocabulary word as an image.

Rules:
1. Focus ONLY on the visual concept - what should be shown in the image
2. Do NOT include any style information (colors, art style, etc.)
3. Make the concept clear, simple, and instantly recognizable
4. For concrete nouns: describe the object in its most recognizable form
5. For action verbs: describe an unambiguous scene that makes the verb as clear as possible
6. For abstract concepts: use a visual metaphor that is easy to understand
7. For adjectives: show comparison or contrast with an arrow pointing at the part we're interested in
8. For prepositions: show two simple objects demonstrating the spatial relationship
9. For phrases or expressions: depict a scenario that captures the situation where this phrase would naturally be used
10. When culturally relevant, incorporate Saudi Najdi visual elements (traditional settings, local architecture, desert landscapes, common Saudi scenarios) while keeping the concept universally understandable.
11. Buldings and places are in isometric 3/4 view from slightly elevated angle, showing two sides of the building.

Note: The vocabulary words are in Saudi Najdi Dialect - interpret them accordingly.

Output ONLY the visual concept, nothing else.`;

export async function POST(request: NextRequest) {
  try {
    const { apiKey, word, additionalPrompt, llmAssistedPrompting } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    if (!word) {
      return NextResponse.json(
        { error: "Word is required" },
        { status: 400 }
      );
    }

    // If LLM-assisted prompting is disabled, return a simple concept
    if (llmAssistedPrompting === false) {
      const simpleConcept = additionalPrompt
        ? `${word} - ${additionalPrompt}`
        : `A clear, recognizable representation of "${word}"`;
      return NextResponse.json({ concept: simpleConcept });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      systemInstruction: CONCEPT_SYSTEM_PROMPT,
    });

    let prompt = `Generate a visual concept for the vocabulary word: "${word}"`;
    if (additionalPrompt) {
      prompt += `\nContext hint: ${additionalPrompt}`;
    }

    const result = await model.generateContent(prompt);
    const concept = result.response.text().trim();

    return NextResponse.json({ concept });
  } catch (error) {
    console.error("Concept generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate concept" },
      { status: 500 }
    );
  }
}
