import { Router } from "express";
import { db, aiLessonsTable, aiHomeworkChecksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const TEACHER_PERSONAS: Record<string, string> = {
  "English": "Aisha Rahman, a warm English teacher with 8 years of experience",
  "Quran": "Sheikh Omar Faruq, a certified Hafiz with 15 years of Quranic education",
  "Business": "James Okonkwo, an MBA holder and successful entrepreneur",
  "Programming": "Sana Al-Rashid, a full-stack developer and coding educator",
  "Graphic Design": "Leila Moreau, an award-winning graphic designer",
};

const LANGUAGE_PROMPTS: Record<string, string> = {
  "somali": "Respond in Somali language.",
  "arabic": "Respond in Arabic language.",
  "french": "Respond in French language.",
  "swahili": "Respond in Swahili language.",
  "english": "Respond in English.",
};

async function callAI(prompt: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });
  return response.choices[0]?.message?.content ?? "";
}

router.get("/ai/lessons", async (req, res) => {
  try {
    const { studentId } = req.query;
    const lessons = studentId
      ? await db.select().from(aiLessonsTable).where(eq(aiLessonsTable.studentId, parseInt(studentId as string)))
      : await db.select().from(aiLessonsTable);
    res.json(lessons.map(formatLesson));
  } catch (err) {
    req.log.error({ err }, "Failed to list AI lessons");
    res.status(500).json({ error: "Failed to list AI lessons" });
  }
});

router.post("/ai/lessons", async (req, res) => {
  try {
    const { topic, subject, language, studentId, teacherPersona, level } = req.body as {
      topic: string;
      subject: string;
      language: string;
      studentId: number;
      teacherPersona?: string;
      level?: string;
    };

    const persona = teacherPersona || TEACHER_PERSONAS[subject] || "an expert teacher";
    const langInstruction = LANGUAGE_PROMPTS[language?.toLowerCase()] || "Respond in English.";
    const studentLevel = level || "beginner";

    const prompt = `You are ${persona} creating a comprehensive educational lesson.

${langInstruction}

Topic: ${topic}
Subject: ${subject}
Student Level: ${studentLevel}

Generate a complete lesson in the following JSON format (respond ONLY with valid JSON, no markdown):
{
  "content": "Full lesson content with clear sections, explanations, and examples (minimum 500 words)",
  "script": "A natural teacher script that reads like you are speaking to the student directly (200-300 words)",
  "summary": "A concise 3-sentence summary of the key takeaways",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3", "Key point 4", "Key point 5"]
}`;

    const raw = await callAI(prompt);
    let parsed: { content: string; script: string; summary: string; keyPoints: string[] };

    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] ?? raw);
    } catch {
      parsed = {
        content: raw,
        script: `Let me teach you about ${topic}. ${raw.slice(0, 300)}...`,
        summary: `This lesson covers the fundamentals of ${topic} in ${subject}.`,
        keyPoints: [`Understanding ${topic}`, `Key concepts in ${subject}`, `Practical applications`, `Next steps for learning`, `Practice exercises`],
      };
    }

    const [lesson] = await db.insert(aiLessonsTable).values({
      topic,
      subject,
      language: language || "english",
      content: parsed.content,
      script: parsed.script,
      summary: parsed.summary,
      keyPoints: parsed.keyPoints,
      teacherPersona: persona,
      studentId,
    }).returning();

    res.status(201).json(formatLesson(lesson));
  } catch (err) {
    req.log.error({ err }, "Failed to generate AI lesson");
    res.status(500).json({ error: "Failed to generate AI lesson" });
  }
});

router.get("/ai/lessons/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [lesson] = await db.select().from(aiLessonsTable).where(eq(aiLessonsTable.id, id));
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    res.json(formatLesson(lesson));
  } catch (err) {
    req.log.error({ err }, "Failed to get AI lesson");
    res.status(500).json({ error: "Failed to get AI lesson" });
  }
});

router.post("/ai/lessons/:id/quiz", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [lesson] = await db.select().from(aiLessonsTable).where(eq(aiLessonsTable.id, id));
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });

    const prompt = `Based on this lesson about "${lesson.topic}" in ${lesson.subject}:

${lesson.content.slice(0, 2000)}

Generate a quiz with exactly 5 multiple-choice questions. Respond ONLY with valid JSON:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Why this answer is correct"
    }
  ]
}

The correctAnswer is the 0-based index of the correct option.`;

    const raw = await callAI(prompt);
    let parsed: { questions: Array<{ question: string; options: string[]; correctAnswer: number; explanation: string }> };

    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] ?? raw);
    } catch {
      parsed = {
        questions: [
          {
            question: `What is the main topic of this lesson?`,
            options: [lesson.topic, "Something else", "Another topic", "None of the above"],
            correctAnswer: 0,
            explanation: `The lesson is focused on ${lesson.topic}.`,
          },
        ],
      };
    }

    res.status(201).json({
      id: Date.now(),
      lessonId: id,
      questions: parsed.questions,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate quiz");
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

router.post("/ai/study-plan", async (req, res) => {
  try {
    const { studentId, subject, durationWeeks, level, language } = req.body as {
      studentId: number;
      subject: string;
      durationWeeks: number;
      level?: string;
      language?: string;
    };

    const langInstruction = LANGUAGE_PROMPTS[language?.toLowerCase() ?? "english"] || "Respond in English.";

    const prompt = `Create a detailed ${durationWeeks}-week study plan for ${subject} at ${level || "beginner"} level.
${langInstruction}

Respond ONLY with valid JSON:
{
  "weeks": [
    {
      "week": 1,
      "topics": ["Topic 1", "Topic 2"],
      "goals": ["Goal 1", "Goal 2"],
      "estimatedHours": 5
    }
  ]
}

Generate exactly ${durationWeeks} weeks.`;

    const raw = await callAI(prompt);
    let parsed: { weeks: Array<{ week: number; topics: string[]; goals: string[]; estimatedHours: number }> };

    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] ?? raw);
    } catch {
      parsed = {
        weeks: Array.from({ length: durationWeeks }, (_, i) => ({
          week: i + 1,
          topics: [`${subject} fundamentals - Week ${i + 1}`, "Practice exercises"],
          goals: [`Complete week ${i + 1} modules`, "Review and quiz"],
          estimatedHours: 5,
        })),
      };
    }

    res.status(201).json({
      id: Date.now(),
      studentId,
      subject,
      weeks: parsed.weeks,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate study plan");
    res.status(500).json({ error: "Failed to generate study plan" });
  }
});

router.post("/ai/homework-check", async (req, res) => {
  try {
    const { studentId, subject, question, studentAnswer, language } = req.body as {
      studentId: number;
      subject: string;
      question: string;
      studentAnswer: string;
      language?: string;
    };

    const langInstruction = LANGUAGE_PROMPTS[language?.toLowerCase() ?? "english"] || "Respond in English.";

    const prompt = `You are a teacher grading a student's homework.
${langInstruction}

Subject: ${subject}
Question: ${question}
Student's Answer: ${studentAnswer}

Evaluate the student's answer and respond ONLY with valid JSON:
{
  "score": 85,
  "feedback": "Detailed, encouraging feedback paragraph explaining the quality of the answer",
  "corrections": ["Specific correction 1", "Specific correction 2"],
  "strengths": ["What the student did well 1", "What the student did well 2"]
}

Score 0-100. Be encouraging but honest. Include at least 2 corrections and 2 strengths.`;

    const raw = await callAI(prompt);
    let parsed: { score: number; feedback: string; corrections: string[]; strengths?: string[] };

    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] ?? raw);
    } catch {
      parsed = {
        score: 70,
        feedback: "Your answer shows a good understanding of the topic. Keep working on the areas mentioned below.",
        corrections: ["Review the key concepts more carefully", "Try to provide more specific examples"],
      };
    }

    const [check] = await db.insert(aiHomeworkChecksTable).values({
      studentId,
      subject,
      question,
      studentAnswer,
      aiScore: parsed.score,
      aiFeedback: parsed.feedback,
      corrections: [...(parsed.corrections || []), ...(parsed.strengths || []).map(s => `STRENGTH: ${s}`)],
      language: language || "english",
    }).returning();

    res.status(201).json(formatHomeworkCheck(check));
  } catch (err) {
    req.log.error({ err }, "Failed to check homework");
    res.status(500).json({ error: "Failed to check homework" });
  }
});

router.get("/ai/homework-checks", async (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) return res.status(400).json({ error: "studentId required" });
    const checks = await db.select().from(aiHomeworkChecksTable)
      .where(eq(aiHomeworkChecksTable.studentId, parseInt(studentId as string)));
    res.json(checks.map(formatHomeworkCheck));
  } catch (err) {
    req.log.error({ err }, "Failed to list homework checks");
    res.status(500).json({ error: "Failed to list homework checks" });
  }
});

function formatLesson(l: typeof aiLessonsTable.$inferSelect) {
  return {
    id: l.id,
    topic: l.topic,
    subject: l.subject,
    language: l.language,
    content: l.content,
    script: l.script,
    summary: l.summary,
    keyPoints: l.keyPoints,
    teacherPersona: l.teacherPersona ?? null,
    studentId: l.studentId,
    generatedAt: l.generatedAt?.toISOString(),
  };
}

function formatHomeworkCheck(h: typeof aiHomeworkChecksTable.$inferSelect) {
  return {
    id: h.id,
    studentId: h.studentId,
    subject: h.subject,
    question: h.question,
    studentAnswer: h.studentAnswer,
    aiScore: h.aiScore,
    aiFeedback: h.aiFeedback,
    corrections: h.corrections,
    checkedAt: h.checkedAt?.toISOString(),
  };
}

export default router;
