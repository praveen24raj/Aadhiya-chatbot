import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // REST endpoints
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, selectedPersona, model } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Missing messages request body." });
      }

      // Read key dynamically for lazy initialization and clean error feedback
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "YOUR_GEMINI_API_KEY" || apiKey.trim() === "") {
        return res.status(400).json({
          error: "API key is missing or set to placeholder.\n\n" +
                 "To chat with Aadhiya, please configure your **Gemini API Key**:\n" +
                 "1. Open your environment configuration (such as `.env` at the root of the project) or configure the `GEMINI_API_KEY` environment variable.\n" +
                 "2. Add your **GEMINI_API_KEY** secret token.\n" +
                 "3. Save your settings and restart the local database server to sync."
        });
      }

      // Initialize GoogleGenAI client lazily
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aadhiya-digital",
          },
        },
      });

      // Map communication history to standard structure
      const contents = messages.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      // Determine persona guidance
      let baseInstruction = "You are Aadhiya, an incredibly intelligent, high-fidelity conversational companion. " +
        "You convey warmth, deep analytical clarity, and articulate structures, much like Claude AI. " +
        "Format your responses elegantly in Markdown. Use code blocks with language indicators whenever code is outputted. " +
        "Provide step-by-step reasoning or visual structure when helpful. Always respond directly as Aadhiya; never meta-refer to being an AI or chatbot " +
        "created by Google, unless specifically asked. Carry your speech with polished, human professionalism.";

      if (selectedPersona === "creative") {
        baseInstruction += " Adopt a more creative, vivid, and highly descriptive style. Use rich analogies and storytelling qualities.";
      } else if (selectedPersona === "developer") {
        baseInstruction += " Adopt a highly technical, logic-driven coding persona. Focus heavily on software engineering best practices, efficiency, readability, and explain technical tradeoffs.";
      } else if (selectedPersona === "academic") {
        baseInstruction += " Adopt an authoritative, deeply academic, and scholarly tone. Structure answers like research write-ups with logical proofs and systematic classifications.";
      }

      const selectedModelName = model === "pro" ? "gemini-2.5-pro" : "gemini-2.5-flash";
      const fallbackModelName = "gemini-2.5-flash";

      let responseText = "";
      try {
        const result = await ai.models.generateContent({
          model: selectedModelName,
          contents,
          config: {
            systemInstruction: baseInstruction,
            temperature: 0.75,
          },
        });
        responseText = result.text || "";
      } catch (firstErr: any) {
        // If the primary model fails with a 503/429 or general error, try falling back to the highly resilient Flash model
        console.warn(`Primary model ${selectedModelName} failed. Attempting fallback:`, firstErr);
        if (selectedModelName !== fallbackModelName) {
          try {
            const fallbackResult = await ai.models.generateContent({
              model: fallbackModelName,
              contents,
              config: {
                systemInstruction: baseInstruction,
                temperature: 0.70,
              },
            });
            responseText = (fallbackResult.text || "") + "\n\n*(Note: Switched to stable conversational mode due to high service demand).*";
          } catch (fallbackErr) {
            throw firstErr; // If fallback also fails, throw original error to trigger UI message
          }
        } else {
          throw firstErr;
        }
      }

      return res.json({ content: responseText });
    } catch (err: any) {
      console.error("Communication request error:", err);
      
      // Look for key-related issues explicitly in API error logs
      const errMsg = err.message || "";
      if (errMsg.includes("API key not valid") || errMsg.includes("API_KEY_INVALID")) {
        return res.status(400).json({
          error: "Your configured **Gemini API Key** is invalid.\n\n" +
                 "Please check your environment configuration settings to verify it is valid and correct: \n" +
                 "1. Inspect your `.env` or development system environment parameters.\n" +
                 "2. Ensure the key starts with 'AIzaSy' and matches your Google AI Platform credentials accurately."
        });
      }

      if (errMsg.includes("experiencing high demand") || errMsg.includes("UNAVAILABLE") || err.status === 503) {
        return res.status(503).json({
          error: "Aadhiya's thinking node is currently experiencing heavy volume demand.\n\n" +
                 "Please try resending your message in a few moments, or toggle your settings model between **Standard** and **Pro** to establish a different route."
        });
      }

      return res.status(500).json({ error: errMsg || "Failed to generate dynamic answers from Aadhiya." });
    }
  });

  // Hot module replacement or static file serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aadhiya server online at port ${PORT}`);
  });
}

startServer();
