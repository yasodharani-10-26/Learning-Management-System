import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Parse json requests
app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// REST API: Generate Quiz based on Lesson content
app.post("/api/generate-quiz", async (req: Request, res: Response): Promise<void> => {
  try {
    const { lessonTitle, lessonContent } = req.body;

    if (!lessonTitle || !lessonContent) {
      res.status(400).json({ error: "Missing lessonTitle or lessonContent parameters." });
      return;
    }

    const prompt = `Based on the following online lesson, generate a challenging and educational 3-question multiple choice quiz with exactly 4 options per question.

Lesson Title: ${lessonTitle}
Lesson Content:
${lessonContent}

Ensure the questions are strictly factual and covered directly in the content provided above.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional educational curriculum designer. Create clear, accurate multiple-choice quiz questions with clean distractors.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quiz: {
              type: Type.ARRAY,
              description: "A list of custom multiple choice questions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The text of the question." },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 options."
                  },
                  correctIndex: { type: Type.INTEGER, description: "The 0-based index of the correct answer option (0 to 3)." }
                },
                required: ["question", "options", "correctIndex"]
              }
            }
          },
          required: ["quiz"]
        }
      }
    });

    const text = response.text ? response.text.trim() : "{}";
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Error generating quiz via Gemini:", error);
    res.status(500).json({ error: error?.message || "Failed to generate quiz." });
  }
});

// REST API: Ask Lesson Doubt Tutor
app.post("/api/ask-doubt", async (req: Request, res: Response): Promise<void> => {
  try {
    const { lessonTitle, lessonContent, question, chatHistory = [] } = req.body;

    if (!lessonTitle || !lessonContent || !question) {
      res.status(400).json({ error: "Missing lessonTitle, lessonContent, or question." });
      return;
    }

    // Adapt user chat history format for system prompt or contents.
    // We construct a simple structured text prompt that lists the context first
    const cleanHistory = chatHistory
      .slice(-6) // Include up to last 6 messages
      .map((msg: any) => `${msg.role === "user" ? "Student" : "Tutor"}: ${msg.text}`)
      .join("\n");

    const prompt = `You are a patient, engaging, and expert online academic tutor.
You are helping a student study the current lesson described below.

--- LESSON CONTEXT ---
Lesson Title: ${lessonTitle}
Lesson Content:
${lessonContent}

--- CHAT CONVERSATION HISTORY ---
${cleanHistory}

--- STUDENT QUESTION ---
Student: ${question}

Provide a comprehensive, engaging response that answers the student's question directly.
Use clear formatting, neat paragraphs, list items, and bold keywords where helpful.
If the student's question is entirely irrelevant to academic learning, politely bring them back to the topic of the current lesson.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the LMS Doubt Tutor. Give direct, empathetic, and academically precise answers based on the provided lesson text.",
      }
    });

    res.json({ answer: response.text || "I was unable to formulate an answer. Could you please rephrase your question?" });
  } catch (error: any) {
    console.error("Error answering doubt:", error);
    res.status(500).json({ error: error?.message || "Internal assistant error." });
  }
});

// Setup Vite Dev Middleware or Serve static assets
async function bootstrapServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LMS SERVER] Full Stack running on http://0.0.0.0:${PORT}`);
  });
}

bootstrapServer();
