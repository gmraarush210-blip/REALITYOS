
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
    if (typeof context !== "string" || !context.trim() || context.length > 12000) {
      return res.status(400).json({ error: "Scan an object first to provide context." });
    }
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
            { role: "system", content: "You are REALITYOS Guide. Answer clearly and accurately using the provided object scan. If the scan does not contain enough evidence, say so. Do not invent specifications." },
            { role: "user", content: `Object scan context:\n${context}\n\nQuestion: ${question}` }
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
