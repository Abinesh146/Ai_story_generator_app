import Groq from "groq-sdk";

type StoryLine = {
  text: string;
  prompt: string;
};

type SuccessResponse = {
  success: true;
  lines: StoryLine[];
};

type ErrorResponse = {
  success: false;
  error: string;
};

export async function POST(request: Request): Promise<Response> {
  const headers = { "Content-Type": "application/json" };
  console.log("API called");

  try {
    /* -------------------- Validate input -------------------- */
    const { seed } = (await request.json()) as { seed?: string };

    if (!seed || !seed.trim()) {
      return new Response(
        JSON.stringify({ success: false, error: "Seed is required" } as ErrorResponse),
        { status: 400, headers }
      );
    }

    /* -------------------- Validate API key -------------------- */
    const apiKey = process.env.GROQ_API_KEY;
    console.log("API KEY PRESENT:", Boolean(apiKey));

    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing GROQ API key" } as ErrorResponse),
        { status: 500, headers }
      );
    }

    /* -------------------- Initialize Groq -------------------- */
    const groq = new Groq({ apiKey });

    /* -------------------- Prompt -------------------- */
    const prompt = `
You are a creative story engine.

Given a seed sentence, produce a short story split into 6–10 concise lines.

Each line must include:
- A vivid, single-sentence narrative
- A detailed image generation prompt describing the scene visually

Return STRICT JSON only in the following format:

{
  "lines": [
    {
      "text": "story sentence here",
      "prompt": "detailed image prompt here"
    }
  ]
}

Rules:
- No markdown
- No explanation
- No extra text
- No comments
- JSON must be valid and parseable

Seed: ${seed}

Return only JSON.
`;

    /* -------------------- Generate content -------------------- */
    const completion = await groq.chat.completions.create({
     model: "llama-3.1-8b-instant", // ✅ FREE & FAST
      messages: [
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
    });

    const rawText = completion.choices?.[0]?.message?.content ?? "";

    if (!rawText) {
      throw new Error("No text returned from Groq");
    }

    /* -------------------- Parse JSON safely -------------------- */
    let lines: StoryLine[] = [];

    try {
      const parsed = JSON.parse(rawText);
      lines = Array.isArray(parsed.lines) ? parsed.lines : [];
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Invalid JSON returned from AI");

      const parsed = JSON.parse(match[0]);
      lines = Array.isArray(parsed.lines) ? parsed.lines : [];
    }

    if (!lines.length) {
      throw new Error("AI returned empty story");
    }

    /* -------------------- Success response -------------------- */
    return new Response(
      JSON.stringify({
        success: true,
        lines,
      } as SuccessResponse),
      { status: 200, headers }
    );

  } catch (error) {
    console.error("GROQ API error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: (error as Error).message,
      } as ErrorResponse),
      { status: 500, headers }
    );
  }
}
