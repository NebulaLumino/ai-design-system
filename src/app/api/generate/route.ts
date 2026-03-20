import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { brand, industry, vibe } = await req.json();
    if (!brand?.trim()) {
      return NextResponse.json({ error: "Brand name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "You are an expert design systems consultant. Generate complete, production-ready design tokens for a brand. Output valid JSON.",
        },
        {
          role: "user",
          content: `Generate a complete design system for:

**Brand:** ${brand}
**Industry:** ${industry || "Technology"}
**Vibe:** ${vibe || "Modern, clean, trustworthy"}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation outside the JSON):

{
  "brand": "${brand}",
  "industry": "${industry}",
  "vibe": "${vibe}",
  "colorPalette": {
    "primary": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "secondary": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "accent": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "background": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "surface": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "text": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "muted": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "success": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "warning": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" },
    "error": { "name": "Color Name", "hex": "#XXXXXX", "usage": "Where to use" }
  },
  "typography": {
    "headingFont": "Font Family Name",
    "bodyFont": "Font Family Name",
    "monoFont": "Font Family Name",
    "headingWeights": [700, 600],
    "bodyWeights": [400, 500],
    "headingScale": { "h1": "48px", "h2": "36px", "h3": "24px", "h4": "18px" },
    "bodySize": "16px",
    "lineHeight": "1.6",
    "letterSpacing": "0px or -0.01em"
  },
  "spacing": {
    "scale": [4, 8, 12, 16, 24, 32, 48, 64, 96],
    "base": 4,
    "unit": "px"
  },
  "borderRadius": {
    "sm": "4px",
    "md": "8px",
    "lg": "16px",
    "xl": "24px",
    "full": "9999px"
  },
  "shadows": {
    "sm": "0 1px 2px rgba(0,0,0,0.05)",
    "md": "0 4px 6px rgba(0,0,0,0.1)",
    "lg": "0 10px 15px rgba(0,0,0,0.15)",
    "xl": "0 20px 25px rgba(0,0,0,0.2)"
  },
  "componentTokens": {
    "button": {
      "bg": "hex color",
      "text": "hex color",
      "borderRadius": "md",
      "padding": "12px 24px",
      "fontSize": "14px",
      "fontWeight": "600"
    },
    "card": {
      "bg": "hex color",
      "borderRadius": "lg",
      "padding": "24px",
      "shadow": "md"
    },
    "input": {
      "bg": "hex color",
      "borderColor": "hex color",
      "borderRadius": "md",
      "padding": "12px 16px",
      "fontSize": "16px"
    }
  },
  "tailwindConfig": "A valid Tailwind CSS config excerpt with your color palette and font families as JS objects. Include: colors, fontFamily, borderRadius, boxShadow.",
  "cssVariables": "CSS custom properties string with all color and spacing tokens. Format: --primary: #XXXXXX; etc.",
  "description": "Brief design rationale paragraph (2-3 sentences) explaining why these choices fit the brand."
}`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content || "";
    // Try to extract JSON
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      // Try to find JSON in the response
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try { result = JSON.parse(jsonMatch[0]); } catch { result = raw; }
      } else {
        result = raw;
      }
    }
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate design system." }, { status: 500 });
  }
}
