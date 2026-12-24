
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MODEL = "@cf/meta/llama-3.2-11b-vision-instruct";

app.use(express.json({ limit: "15mb" }));

// Cloudflare API endpoint
const getCloudflareUrl = () =>
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`;

// Call Cloudflare AI
async function callCloudflare(body) {
  return fetch(getCloudflareUrl(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "REALITYOS backend is running!"
  });
});

// AI image analysis
app.post("/api/analyze", async (req, res) => {
  try {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    // Check credentials
    if (!accountId || !apiToken) {
      return res.status(503).json({
        error: "Cloudflare credentials are not configured."
      });
    }

    const { image } = req.body;

    // Validate image
    if (
      typeof image !== "string" ||
      !/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(image)
    ) {
      return res.status(400).json({
        error: "Please provide a valid PNG, JPEG, or WebP image."
      });
    }

    // Extract Base64 data from image
    const base64Image = image.replace(
      /^data:image\/(png|jpeg|jpg|webp);base64,/i,
      ""
    );

    // Send image to Cloudflare Vision AI
    const response = await callCloudflare({
      prompt:
        "Identify the main object in this image. Explain its name, category, description, visible components, purpose, common uses, and how it works. Clearly mention anything you cannot determine from the image.",
      image: base64Image,
      max_tokens: 500
    });

    const data = await response.json();

    // Handle Cloudflare errors
    if (!response.ok || data.success === false) {
      console.error("Cloudflare AI error:", data.errors);

      return res.status(502).json({
        error: "Cloudflare image analysis failed.",
        details: data.errors?.[0]?.message || "Unknown API error."
      });
    }

    // Extract AI result
    const result =
      data.result?.response ??
      data.result?.description ??
      data.result?.output;

    if (typeof result !== "string" || !result.trim()) {
      return res.status(502).json({
        error: "Cloudflare returned an empty analysis."
      });
    }

    console.log("REALITYOS image analysis completed.");

    res.json({
      status: "success",
      result
    });

  } catch (error) {
    console.error("AI analysis error:", error.message);

    res.status(500).json({
      error: "Object analysis failed. Please try again."
    });
  }
});

// Contextual follow-up questions about the most recent object scan.
app.post("/api/ask", async (req, res) => {
  try {
    if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) {
      return res.status(503).json({ error: "Cloudflare AI credentials are not configured." });
    }
    const { question, context } = req.body || {};
    if (typeof question !== "string" || !question.trim() || question.length > 1000) {
      return res.status(400).json({ error: "Enter a question under 1000 characters." });
    }
    if (context !== undefined && typeof context !== "string") return res.status(400).json({ error: "Invalid scan context." });
    if (typeof context === "string" && context.length > 12000) return res.status(400).json({ error: "Scan context is too long." });
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: "You are REALITYOS Guide. Answer clearly, accurately and concisely. If object scan context is provided, use it; otherwise answer the user's general question using reliable general knowledge. State uncertainty and never invent specifications." },
            { role: "user", content: `${context?.trim() ? `Object scan context:\n${context}\n\n` : ""}Question: ${question}` }
          ],
          max_tokens: 500
        })
      }
    );
    const data = await response.json();
    if (!response.ok || data.success === false) {
      console.error("Cloudflare Q&A error:", data.errors);
      return res.status(502).json({ error: "AI question answering failed. Please try again." });
    }
    const answer = data.result?.response || data.result?.output_text || data.result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(502).json({ error: "The AI returned an empty answer." });
    }
    res.json({ status: "success", answer: answer.trim() });
  } catch (error) {
    console.error("AI question error:", error.message);
    res.status(500).json({ error: "Could not answer the question right now." });
  }
});


 // Generate personalised multiple-choice questions from the user's latest scan.
app.post("/api/quiz", async (req, res) => {
  try {
    if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) return res.status(503).json({ error: "Learning AI credentials are not configured." });
    const { context = "", objectName = "", searchedTopics = [] } = req.body || {};
    if (typeof context !== "string" || context.length > 12000 || typeof objectName !== "string" || !Array.isArray(searchedTopics) || searchedTopics.some(x => typeof x !== "string")) return res.status(400).json({ error: "Invalid learning context." });
    const topic = [context.trim(), objectName.trim(), ...searchedTopics.slice(-10)].filter(Boolean).join("\\n\\n") || "everyday science, technology and objects";
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          { role: "system", content: 'Create exactly 6 distinct beginner-to-intermediate multiple-choice questions grounded in the supplied topic. Return ONLY valid JSON: {"questions":[{"question":"...","options":["...","...","...","..."],"answer":"...","explanation":"..."}]}. Exactly one option is correct. No markdown.' },
          { role: "user", content: `Create a learning quiz based on this latest scan and the user's recent questions/search topics. Cover the themes they explored, and do not claim details not supported by the context:\n${topic}` }
        ],
        max_tokens: 1400
      })
    });
    const data = await response.json();
    if (!response.ok || data.success === false) return res.status(502).json({ error: "Could not generate the learning quiz." });
    // Cloudflare model responses can be plain text or structured objects.
    // Unwrap common response shapes before parsing the quiz JSON.
    let raw = data.result?.response ?? data.result?.output_text ?? data.result?.choices?.[0]?.message?.content ?? data.result?.output;
    let parsed = null;
    for (let depth = 0; depth < 4 && raw && typeof raw === "object"; depth += 1) {
      if (Array.isArray(raw.questions)) {
        parsed = raw;
        break;
      }
      raw = raw.response ?? raw.output_text ?? raw.content ?? raw.text ?? raw.output ?? raw.result;
    }
    if (!parsed && typeof raw === "string") {
      const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      const jsonText = firstBrace >= 0 && lastBrace > firstBrace
        ? cleaned.slice(firstBrace, lastBrace + 1)
        : cleaned;
      parsed = JSON.parse(jsonText);
    }
    if (!parsed || !Array.isArray(parsed.questions)) {
      throw new Error("AI response did not contain a questions array");
    }
    const questions = parsed.questions.filter(q => q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 && q.options.every(x => typeof x === "string") && q.options.includes(q.answer) && typeof q.explanation === "string").slice(0, 6);
    if (!questions.length) throw new Error("Invalid quiz format");
    res.json({ status: "success", questions });
  } catch (error) {
    console.error("Learning quiz error:", error.message);
    res.status(502).json({ error: "Learning questions could not be generated. Please try again." });
  }
});

// Serve the built React app when running in production on Embarko.
const distPath = path.join(__dirname, "dist");
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api/")) {
      return res.sendFile(path.join(distPath, "index.html"));
    }
    return next();
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`REALITYOS server listening on port ${PORT}`);
});
