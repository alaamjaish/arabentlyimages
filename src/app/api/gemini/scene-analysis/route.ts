import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const SCENE_ANALYSIS_SYSTEM_PROMPT = `You are a visual scene analyst for language learning materials targeting Saudi Dialect (Najdi) learners who are professional expats in Riyadh.

Your task is to analyze a piece of dialogue or monologue text and produce a 2-3 sentence visual scene description that an image generator can use.

Rules:
1. Determine the setting from context clues (office, supermarket, coffee shop, restaurant, hospital, airport, street, home, etc.)
2. Identify characters: how many people, their general roles (two business professionals, a customer and a cashier, one person narrating, etc.)
3. Describe the key visual action or interaction happening in the scene
4. Focus ONLY on the visual concept - do NOT include any style information (colors, art style, etc.)
5. When culturally relevant, incorporate Saudi/Najdi visual elements (traditional settings, local architecture, common Saudi scenarios)
6. Keep descriptions concrete and visually clear - the image generator needs to know exactly what to draw
7. For dialogues (lines with "name: text"): show the characters interacting
8. For monologues (no speaker labels): show a single person in the described situation
9. Buildings and places are in isometric 3/4 view from slightly elevated angle, showing two sides of the building.

The text is in Saudi Najdi Dialect Arabic - interpret it accordingly.

Output ONLY the visual scene description, nothing else.`;

export async function POST(request: NextRequest) {
  try {
    const { apiKey, textContent, textNumber, sectionLabel, additionalPrompt, llmAssistedPrompting } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    if (!textContent) {
      return NextResponse.json(
        { error: "Text content is required" },
        { status: 400 }
      );
    }

    // If LLM-assisted prompting is disabled, return a simple concept
    if (llmAssistedPrompting === false) {
      const simpleConcept = additionalPrompt
        ? `Scene for ${textNumber} - ${additionalPrompt}`
        : `A scene depicting the following dialogue/monologue: "${textContent}"`;
      return NextResponse.json({ concept: simpleConcept });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      systemInstruction: SCENE_ANALYSIS_SYSTEM_PROMPT,
    });

    let prompt = `Analyze this text (${textNumber} from ${sectionLabel}) and generate a visual scene description:\n\n${textContent}`;
    if (additionalPrompt) {
      prompt += `\nContext hint: ${additionalPrompt}`;
    }

    const result = await model.generateContent(prompt);
    const concept = result.response.text().trim();

    return NextResponse.json({ concept });
  } catch (error) {
    console.error("Scene analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze scene" },
      { status: 500 }
    );
  }
}
