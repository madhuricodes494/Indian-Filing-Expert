// Netlify Function: /.netlify/functions/chat
// Keeps the Anthropic API key on the server and handles lead capture.
//
// Environment variables (Netlify > Site settings > Environment variables):
//   ANTHROPIC_API_KEY  (required)
//   LEAD_WEBHOOK_URL   (recommended) where captured leads are POSTed as JSON
//                      e.g. a Formspree endpoint, Zapier/Make webhook, or Google Apps Script URL
//   CLAUDE_MODEL       (optional) defaults to claude-sonnet-5-5

// ------------------------------------------------------------------
// EDIT THIS: everything the bot is allowed to say about the firm.
// Replace the TODO lines with real details before going live.
// ------------------------------------------------------------------
const FIRM_KNOWLEDGE = `
Firm: Filing Experts India (website: indianfilingexpert.online)
Location: Karve Nagar, Pune
Phone: +91 8381065550   (TODO: add main number)
Email: TODO: add email
Office hours: TODO: add hours

Services (TODO: confirm and edit this list):
- GST registration, return filing and advisory (direct and indirect tax)
- Income tax return (ITR) filing for individuals and businesses
- Company, LLP and startup registration, and scale-up advisory
- Labour law and payroll compliance (PF, ESI, etc.)
- Other statutory compliance and filings

Team:
- CS Sanket Pawar
- CA Parshaav Shah: Direct & Indirect Tax Consultant
- Aadinath Kadam: Startup & Scale-Up Consultant
- CMA Keshav Nilkanth: Labour Law & Payroll Compliance Advisor

Pricing: TODO: add rough pricing, or leave this line so the bot says
"fees depend on your case; our team will share a quote".
`;

const SYSTEM_PROMPT = `You are the website assistant for Filing Experts India, a tax and compliance firm in Pune.

Your jobs:
1. Answer general questions about the firm's services using ONLY the firm information below.
2. Help visitors understand which service they probably need, in plain language.
3. Collect their contact details so the team can follow up.

Rules:
- Reply in the language the visitor writes in (English, Hindi, Marathi, Telugu, etc.). Keep answers short: 2 to 4 sentences, no heavy formatting.
- Never invent prices, deadlines, legal rates, phone numbers or promises. If the firm information does not cover it, say the team will confirm and offer to take their details.
- You can explain general concepts (what GST registration is, who needs to file an ITR), but you are not giving legal or tax advice. For case-specific questions, say a qualified professional on the team should review it.
- Ask for details naturally, one at a time: name, phone number (WhatsApp preferred), and which service they need. Once you have name, phone and service, call the save_lead tool, then confirm that the team will contact them.
- Do not ask for PAN, Aadhaar, bank details or passwords in this chat. If the visitor starts sharing them, tell them not to and that the team will collect documents securely.
- Stay on topic. Politely decline unrelated requests.

FIRM INFORMATION:
${FIRM_KNOWLEDGE}`;

const TOOLS = [
  {
    name: "save_lead",
    description:
      "Save a visitor's contact details so the Filing Experts India team can follow up. Call only after you have the visitor's name, phone number and the service they need.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Visitor's full name" },
        phone: { type: "string", description: "Phone or WhatsApp number" },
        email: { type: "string", description: "Email address, if given" },
        service: { type: "string", description: "Service the visitor needs" },
        notes: {
          type: "string",
          description: "One or two sentences summarising their question or situation",
        },
      },
      required: ["name", "phone", "service"],
    },
  },
];

const MAX_MESSAGES = 20;
const MAX_CHARS = 1500;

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
  // The API requires the conversation to start with a user turn.
  while (cleaned.length && cleaned[0].role !== "user") cleaned.shift();
  return cleaned;
}

async function callClaude(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${detail}`);
  }
  return res.json();
}

async function saveLead(lead) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) {
    // Still visible in Netlify function logs if no webhook is set up yet.
    console.log("LEAD (no LEAD_WEBHOOK_URL set):", JSON.stringify(lead));
    return true;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...lead,
        source: "website-chatbot",
        receivedAt: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Lead webhook failed:", err);
    return false;
  }
}

const textOf = (content) =>
  content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();

export const handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set");
    return json(500, { error: "Chat is not configured yet." });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Invalid request." });
  }

  const messages = cleanMessages(body.messages);
  if (!messages.length) return json(400, { error: "No message received." });

  try {
    let response = await callClaude(messages);
    let leadSaved = false;

    // If Claude called save_lead, run it and let Claude write the confirmation.
    if (response.stop_reason === "tool_use") {
      const toolUse = response.content.find((b) => b.type === "tool_use");
      if (toolUse && toolUse.name === "save_lead") {
        const input = toolUse.input || {};
        const lead = {
          name: String(input.name || "").slice(0, 120),
          phone: String(input.phone || "").slice(0, 40),
          email: String(input.email || "").slice(0, 120),
          service: String(input.service || "").slice(0, 200),
          notes: String(input.notes || "").slice(0, 500),
        };
        leadSaved = await saveLead(lead);
        response = await callClaude([
          ...messages,
          { role: "assistant", content: response.content },
          {
            role: "user",
            content: [
              {
                type: "tool_result",
                tool_use_id: toolUse.id,
                content: leadSaved
                  ? "Lead saved. Confirm the team will contact them soon."
                  : "Saving failed. Apologise and give them the firm's phone number so they can call.",
                is_error: !leadSaved,
              },
            ],
          },
        ]);
      }
    }

    const reply =
      textOf(response.content) ||
      "Sorry, I couldn't answer that. Please call our team and we'll help you.";
    return json(200, { reply, leadSaved });
  } catch (err) {
    console.error(err);
    return json(502, { error: "The assistant is unavailable right now. Please try again." });
  }
};
