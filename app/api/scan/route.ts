import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { text, type, lang } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ verdict: "ERROR", reason: "No text provided.", tips: [] }, { status: 400 });
    }

    const isHindi = lang === "Hindi";
    const isTnC = type === "T&C / Policy";

    const prompt = isTnC
      ? `You are TrustScan AI — an expert at analyzing Terms & Conditions and Privacy Policies for Indian users.

Analyze the following Terms & Conditions text. Respond ONLY in this exact JSON format with no extra text:
{
  "verdict": "SCAM" | "SUSPICIOUS" | "LEGIT",
  "reason": "${isHindi ? "2-3 lines in simple Hindi (Devanagari script)" : "2-3 lines in simple English"}",
  "points": [
    {
      "clause": "${isHindi ? "Clause topic in Hindi" : "Clause topic in English"}",
      "explanation": "${isHindi ? "Simple Hindi explanation of what this clause means for the user" : "Simple English explanation of what this clause means for the user"}",
      "flag": "safe" | "warning" | "danger"
    }
  ],
  "tips": ["${isHindi ? "Hindi tip 1" : "tip 1"}", "${isHindi ? "Hindi tip 2" : "tip 2"}", "${isHindi ? "Hindi tip 3" : "tip 3"}"]
}

Flag rules:
- "safe" = clause is normal and fine for the user
- "warning" = user should be aware, could affect them
- "danger" = hidden trap, auto-renewal, data selling, or unfair clause

Extract 4-6 most important clauses. Keep explanations short and practical.
${isHindi ? "Write ALL text fields in Hindi (Devanagari script) except JSON keys." : ""}

T&C Text:
"""
${text}
"""`
      : `You are TrustScan AI — a scam and fraud detection agent for Indian users.

Analyze the following ${type || "message"} and respond ONLY in this exact JSON format with no extra text:
{
  "verdict": "SCAM" | "SUSPICIOUS" | "LEGIT",
  "reason": "${isHindi ? "2-3 lines in simple Hindi (Devanagari script)" : "2-3 lines in simple English"}",
  "tips": ["${isHindi ? "Hindi tip" : "tip"} 1", "${isHindi ? "Hindi tip" : "tip"} 2", "${isHindi ? "Hindi tip" : "tip"} 3"]
}

Rules:
- SCAM: clear fraud, fake job, phishing, money asked, too good to be true
- SUSPICIOUS: unclear, missing info, odd patterns, unverified claims
- LEGIT: genuine, professional, no red flags
- Tips should be practical advice for Indian users
${isHindi ? "- Write reason and tips in Hindi (Devanagari script)" : ""}

Text to analyze:
"""
${text}
"""`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 1000,
    });

    const raw = completion.choices[0]?.message?.content || "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ verdict: "ERROR", reason: "Could not analyze. Try again.", tips: [] });
    }

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);

  } catch (err) {
    console.error(err);
    return NextResponse.json({ verdict: "ERROR", reason: "Something went wrong. Try again.", tips: [] }, { status: 500 });
  }
}