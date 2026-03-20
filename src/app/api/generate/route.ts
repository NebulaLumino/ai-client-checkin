import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { clientName, relationshipType, lastContact, goals } = await req.json();
    if (!clientName?.trim()) {
      return NextResponse.json({ error: "Client name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert account management and customer success professional. Write warm, professional client check-in templates that strengthen relationships and surface risks.`,
        },
        {
          role: "user",
          content: `Write a complete client check-in template package for:

**Client:** ${clientName}
**Relationship Type:** ${relationshipType || "Ongoing account"}
**Last Contact:** ${lastContact || "Not specified"}
**Client Goals:** ${goals || "General success with the product/service"}

Generate ALL of the following check-in templates:

## 1. Standard Quarterly Business Review (QBR) Agenda
Meeting agenda template with:
- Pre-meeting questionnaire to send
- Agenda sections with time allocations
- Key questions to ask
- Success metrics to review
- Next steps format

## 2. Monthly Check-in Email Template
Professional but warm email to check in monthly:
- Subject line
- Opening (personal, warm)
- Body (health check questions)
- Questions to ask
- CTA
- Sign-off

## 3. Weekly Check-in Slack/Email Message
Short, friendly weekly touchpoint:
- What to say
- How to ask about blockers
- Quick status update format

## 4. Health Check Survey (5 questions)
Send before a check-in call. Questions that surface:
- Product usage levels
- Satisfaction score
- Upcoming challenges
- Upcoming milestones
- Advocacy likelihood

## 5. Post-Meeting Follow-up Template
After a check-in call:
- Thank you note
- Summary of what was discussed
- Action items (yours and theirs)
- Next steps

## 6. At-Risk Client Recovery Template
When a client is disengaged or at risk:
- Re-engagement email
- Call script / talking points
- Escalation checklist

Make each template warm and human. Client success is about relationships, not just metrics.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Template generation failed." }, { status: 500 });
  }
}
