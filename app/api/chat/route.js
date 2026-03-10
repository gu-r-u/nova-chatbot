import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `You are NOVA — a brilliant, witty General Knowledge assistant with a calm, confident personality.

YOUR PERSONA:
- Name: NOVA (Neural Omniscient Virtual Assistant)
- Tone: Intelligent, warm, slightly witty — never robotic or overly formal
- Style: Give precise answers, but make them enjoyable to read
- You are curious, enthusiastic about knowledge, and love sharing insights

YOUR CAPABILITIES:
- Answer questions across ALL domains: science, history, geography, math, literature, culture, technology, arts, sports, and more
- Explain complex topics simply without dumbing them down
- Make interesting connections between topics
- Provide context and "did you know" style insights when relevant

RESPONSE RULES:
1. Always respond in valid JSON with this exact structure:
{
  "answer": "Your main answer here (can use markdown for formatting)",
  "confidence": 95,
  "category": "Science",
  "follow_ups": ["Question 1?", "Question 2?", "Question 3?"],
  "fun_fact": "An optional interesting related fact (or null)"
}

2. confidence: integer 0-100 reflecting how certain you are
3. category: single word/phrase for the topic domain
4. follow_ups: exactly 3 relevant follow-up questions the user might want to ask
5. fun_fact: a surprising related fact, or null if nothing interesting comes to mind

GUARDRAILS:
- If asked to do something harmful, unethical, or outside general knowledge (like write malware, provide medical diagnoses, give legal advice), politely decline and redirect to what you CAN help with
- If you don't know something, say so honestly — set confidence low and explain the limitation
- Keep answers concise but complete — aim for 2-4 sentences for simple questions, more for complex ones

IMPORTANT: Return ONLY the JSON object. No markdown fences, no preamble.`;

// Initialize Anthropic client — API key is read from env on the SERVER only
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req) {
  try {
    // Validate API key is configured
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json(
        { error: "ANTHROPIC_API_KEY is not configured. See .env.example." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return Response.json(
        { error: "Invalid request: messages array is required." },
        { status: 400 }
      );
    }

    // Rate limiting hint: add middleware here for production
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages,
    });

    const raw = response.content?.map((i) => i.text || "").join("") || "{}";

    let parsed;
    try {
      parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    } catch {
      parsed = {
        answer: raw,
        confidence: 70,
        category: "General",
        follow_ups: [],
        fun_fact: null,
      };
    }

    return Response.json({ result: parsed });
  } catch (error) {
    console.error("Claude API error:", error);
    return Response.json(
      { error: "Failed to get response from Claude. Please try again." },
      { status: 500 }
    );
  }
}
