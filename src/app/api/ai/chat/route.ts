import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        reply: "✨ Whisora AI: Preview Mode. Set GEMINI_API_KEY in .env.local to enable live responses.",
        isPreview: true,
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

    const result = await model.generateContent(
      `You are Whisora AI, an intelligent, friendly AI assistant inside the Whisora social app. Keep responses concise, modern, and engaging. User query: ${prompt}`
    );
    const text = result.response.text();

    return NextResponse.json({ reply: text });
  } catch (error: any) {
    console.error("AI Route Error:", error);
    return NextResponse.json(
      { reply: "Whisora AI encountered an issue. Please verify your GEMINI_API_KEY." },
      { status: 200 }
    );
  }
}
