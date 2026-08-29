import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        reply: "✨ Whisora AI: To enable live responses on your deployed Vercel app, please add GEMINI_API_KEY under Vercel Settings -> Environment Variables.",
        isPreview: true,
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    let text = "";
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(
        `You are Whisora AI, an intelligent, friendly AI assistant inside the Whisora social app. Keep responses concise, modern, and engaging. User query: ${prompt}`
      );
      text = result.response.text();
    } catch (modelErr) {
      const fallbackModel = genAI.getGenerativeModel({ model: "gemini-pro" });
      const result = await fallbackModel.generateContent(
        `You are Whisora AI. User query: ${prompt}`
      );
      text = result.response.text();
    }

    return NextResponse.json({ reply: text });
  } catch (error: any) {
    console.error("AI Route Error:", error);
    return NextResponse.json(
      { reply: `Whisora AI Error: ${error.message || "Please verify your GEMINI_API_KEY in Vercel Settings."}` },
      { status: 200 }
    );
  }
}
