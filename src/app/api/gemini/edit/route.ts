import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const {
      apiKey,
      imageBase64,
      editPrompt,
      aspectRatio,
      resolution,
    } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    if (!imageBase64 || !editPrompt) {
      return NextResponse.json(
        { error: "Image and edit prompt are required" },
        { status: 400 }
      );
    }

    // Use Gemini image model for editing
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: editPrompt },
              {
                inlineData: {
                  mimeType: "image/png",
                  data: imageBase64,
                },
              },
            ],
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
      console.error("Gemini Edit API error:", errorData);
      return NextResponse.json(
        { error: errorData.error?.message || "Image editing failed" },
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
            editPrompt,
          });
        }
      }
    }

    // If no image in response, return error with details
    console.error("No image in edit response:", JSON.stringify(data, null, 2));
    return NextResponse.json(
      { error: "No image generated in response", details: data },
      { status: 500 }
    );
  } catch (error) {
    console.error("Image editing error:", error);
    return NextResponse.json(
      { error: "Failed to edit image", details: String(error) },
      { status: 500 }
    );
  }
}
