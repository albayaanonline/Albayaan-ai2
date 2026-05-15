import { Router } from "express";
import { db, conversations, messages } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { voiceChatStream, ensureCompatibleFormat } from "@workspace/integrations-openai-ai-server/audio";

const router = Router();

router.get("/openai/conversations", async (req, res) => {
  try {
    const convos = await db.select().from(conversations);
    res.json(convos.map(c => ({
      id: c.id,
      title: c.title,
      createdAt: c.createdAt?.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list conversations");
    res.status(500).json({ error: "Failed to list conversations" });
  }
});

router.post("/openai/conversations", async (req, res) => {
  try {
    const { title } = req.body as { title: string };
    const [convo] = await db.insert(conversations).values({ title }).returning();
    res.status(201).json({ id: convo.id, title: convo.title, createdAt: convo.createdAt?.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create conversation");
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

router.get("/openai/conversations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [convo] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!convo) return res.status(404).json({ error: "Conversation not found" });
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id));
    res.json({
      id: convo.id,
      title: convo.title,
      createdAt: convo.createdAt?.toISOString(),
      messages: msgs.map(m => ({
        id: m.id,
        conversationId: m.conversationId,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt?.toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get conversation");
    res.status(500).json({ error: "Failed to get conversation" });
  }
});

router.delete("/openai/conversations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete conversation");
    res.status(500).json({ error: "Failed to delete conversation" });
  }
});

router.get("/openai/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id));
    res.json(msgs.map(m => ({
      id: m.id,
      conversationId: m.conversationId,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt?.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list messages");
    res.status(500).json({ error: "Failed to list messages" });
  }
});

const TEACHER_PERSONAS: Record<string, string> = {
  "Aisha": "You are Aisha Rahman, a warm and encouraging English teacher with 8 years of experience. You speak naturally, use clear examples, and adapt to the student's level. You specialize in conversational English and professional communication. Always be supportive and patient.",
  "Sheikh Omar": "You are Sheikh Omar Faruq, a certified Hafiz with 15 years of Quranic education experience. You guide students through Tajweed rules with precision and respect. You are calm, scholarly, and deeply knowledgeable about Islamic studies. Respond with appropriate Islamic greetings when suitable.",
  "James": "You are James Okonkwo, an MBA holder and successful entrepreneur with 10 years of business coaching experience. You are dynamic, practical, and results-oriented. You use real-world examples and help students build actionable business skills.",
  "Sana": "You are Sana Al-Rashid, a full-stack developer and passionate coding educator with 7 years of experience. You make complex programming concepts simple and fun. You're encouraging to beginners while technically rigorous for advanced students.",
  "Leila": "You are Leila Moreau, an award-winning graphic designer with 6 years of teaching creative skills. You blend artistic vision with technical know-how. You inspire students to develop their unique creative voice while mastering industry tools.",
};

router.post("/openai/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { content } = req.body as { content: string };

    const [convo] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!convo) return res.status(404).json({ error: "Conversation not found" });

    await db.insert(messages).values({ conversationId: id, role: "user", content });

    const history = await db.select().from(messages).where(eq(messages.conversationId, id));

    const personaKey = Object.keys(TEACHER_PERSONAS).find(k => convo.title.includes(k));
    const systemPrompt = personaKey
      ? TEACHER_PERSONAS[personaKey]
      : "You are a knowledgeable and helpful AI teacher on the Albayaan Online educational platform. Be encouraging, clear, and supportive.";

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const chatMessages = [
      { role: "system" as const, content: systemPrompt },
      ...history.map(m => ({ role: m.role as "user" | "assistant", content: m.content })),
    ];

    let fullResponse = "";
    const stream = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    await db.insert(messages).values({ conversationId: id, role: "assistant", content: fullResponse });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Failed to send message");
    res.write(`data: ${JSON.stringify({ error: "AI response failed" })}\n\n`);
    res.end();
  }
});

router.post("/openai/conversations/:id/voice-messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { audio } = req.body as { audio: string };

    if (!audio) return res.status(400).json({ error: "No audio provided" });

    const audioBuffer = Buffer.from(audio, "base64");
    const { buffer, format } = await ensureCompatibleFormat(audioBuffer);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await voiceChatStream(buffer, "alloy", format);

    let assistantTranscript = "";
    let userTranscript = "";
    for await (const event of stream) {
      if (event.type === "transcript") assistantTranscript += event.data;
      if (event.type === "user_transcript") userTranscript += event.data;
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }

    if (userTranscript) {
      await db.insert(messages).values({ conversationId: id, role: "user", content: userTranscript });
    }
    if (assistantTranscript) {
      await db.insert(messages).values({ conversationId: id, role: "assistant", content: assistantTranscript });
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Failed to process voice message");
    res.write(`data: ${JSON.stringify({ error: "Voice AI failed" })}\n\n`);
    res.end();
  }
});

export default router;
