import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        reply: "✨ Whisora AI: I'm currently running in Preview Mode! To enable live intelligence powered by Google Gemini, get a free key from https://aistudio.google.com and set GEMINI_API_KEY in .env.local.",
        isPreview: true,
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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
