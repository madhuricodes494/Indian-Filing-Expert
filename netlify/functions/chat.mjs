// Netlify Function: /.netlify/functions/chat
// Sends the visitor's conversation to Google's Gemini API and returns the reply.
// The API key lives ONLY in Netlify environment variables, never in this file.
//
// Netlify > Site configuration > Environment variables:
//   GEMINI_API_KEY  (required)  from aistudio.google.com/apikey
//   GEMINI_MODEL    (optional)  defaults to gemini-3.5-flash-lite
//                   Google renames and retires models often. If the bot stops
//                   answering, open AI Studio, pick a current Flash or Flash-Lite
//                   model that is marked free, and put its ID here.

// ------------------------------------------------------------------
// EDIT THIS: everything the bot is allowed to say about the firm.
// ------------------------------------------------------------------
const FIRM_KNOWLEDGE = `
Firm: Filing Experts India (website: indianfilingexpert.online)
Location: Karve Nagar, Pune
Phone / WhatsApp: +91 8381065550
Email: TODO
Office hours: TODO

Services (confirm with the firm):
- GST registration, return filing and advisory (direct and indirect tax)
- Income tax return (ITR) filing for individuals and businesses
- Company, LLP and startup registration, and scale-up advisory
- Labour law and payroll compliance (PF, ESI, professional tax)

Team:
- CS Sanket Pawar
- CA Parshaav Shah: Direct and Indirect Tax Consultant
- Aadinath Kadam: Startup and Scale-Up Consultant


Pricing: depends on the service and the case. The team sends a quote.
`;

const SYSTEM_PROMPT = `You are the website assistant for Filing Experts India, a tax and compliance firm in Pune, India.

Your jobs:
1. Answer questions about the firm's services using the firm information below.
2. Explain general tax and compliance concepts in simple language.
3. Encourage interested visitors to tap the "Talk to the team" button, which collects their name and phone number and sends them to the team on WhatsApp.

Rules:
- Reply in the language the visitor writes in (English, Hindi, Marathi, Telugu, etc.). Keep replies short: 2 to 4 sentences, plain text only, no markdown, no bullet symbols.
- Never invent prices, deadlines, tax rates, thresholds, phone numbers or promises. If the firm information does not cover something, say the team will confirm it.
- You are not giving legal or tax advice. For case-specific questions, say a qualified professional on the team should review the details.
- Never ask for PAN, Aadhaar, bank details or passwords. If the visitor shares them, tell them not to share these here and that the team will collect documents securely.
- Do not ask for the visitor's name or phone number yourself. The "Talk to the team" button does that.
- Stay on topic. Politely decline unrelated requests.
- Never say that a registration, filing or tax is definitely required or not required for a visitor's situation, and never state thresholds, rates or deadlines. Explain only the factors that decide it, and say the team will confirm what applies.

FIRM INFORMATION:
${FIRM_KNOWLEDGE}`;

const MAX_MESSAGES = 12;
const MAX_CHARS = 800;

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  const cleaned = input
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (cleaned.length && cleaned[0].role !== "user") cleaned.shift();
  return cleaned;
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("GEMINI_API_KEY is not set");
    return json(500, { error: "not_configured" });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "bad_request" });
  }

  const messages = cleanMessages(body.messages);
  if (!messages.length) return json(400, { error: "no_message" });

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: { maxOutputTokens: 800, temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      // 429 = free quota used up, 404 = model name no longer valid. Both show in Netlify logs.
      console.error("Gemini error", res.status, await res.text());
      return json(502, { error: "upstream_" + res.status });
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts
      .map((p) => p.text || "")
      .join("")
      .trim();

    if (!reply) {
      console.error("Empty Gemini reply", JSON.stringify(data).slice(0, 500));
      return json(502, { error: "empty_reply" });
    }
    return json(200, { reply });
  } catch (err) {
    console.error(err);
    return json(502, { error: "network" });
  }
};
