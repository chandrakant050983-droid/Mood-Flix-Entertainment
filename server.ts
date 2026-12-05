import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface CatalogSummaryItem {
  id: string;
  title: string;
  year: number;
  language: string;
  genres: string[];
  rating: "U" | "UA 7+" | "UA 13+" | "UA 16+";
  platform: string;
  duration: string;
  moods: string[];
  imdb: number;
  advisory: string;
}

interface RecommendRequestBody {
  query?: string;
  mood?: string;
  group?: string;
  duration?: string;
  maxRating?: "U" | "UA 7+" | "UA 13+" | "UA 16+";
  restrictedGenres?: string[];
  blockedTitles?: string[];
  subscribedPlatforms?: string[];
  catalog?: CatalogSummaryItem[];
}

const RATING_ORDER: Record<string, number> = {
  "U": 0,
  "UA 7+": 1,
  "UA 13+": 2,
  "UA 16+": 3,
};

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "chitra-api" });
  });

  app.post("/api/chitra/recommend", async (req, res) => {
    const body = (req.body || {}) as RecommendRequestBody;
    const query = typeof body.query === "string" ? body.query.trim() : "";
    const mood = typeof body.mood === "string" ? body.mood.trim() : "";
    const group = typeof body.group === "string" ? body.group.trim() : "Whole Family";
    const duration = typeof body.duration === "string" ? body.duration.trim() : "Any Duration";
    const maxRating = body.maxRating && body.maxRating in RATING_ORDER ? body.maxRating : "UA 13+";
    const restrictedGenres = Array.isArray(body.restrictedGenres) ? body.restrictedGenres : [];
    const blockedTitles = Array.isArray(body.blockedTitles) ? body.blockedTitles : [];
    const subscribedPlatforms = Array.isArray(body.subscribedPlatforms) ? body.subscribedPlatforms : [];
    const catalog = Array.isArray(body.catalog) ? body.catalog : [];

    if (!query && !mood) {
      res.status(400).json({ error: "Please provide a mood or search prompt." });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    // Deterministic parental & safety pre-filter before sending candidates to Gemini
    const maxOrder = RATING_ORDER[maxRating] ?? 2;
    const blockedLower = blockedTitles.map((t) => t.toLowerCase());
    const restrictedLower = restrictedGenres.map((g) => g.toLowerCase());

    const eligibleCatalog = catalog.filter((item) => {
      const itemOrder = RATING_ORDER[item.rating] ?? 2;
      if (itemOrder > maxOrder) return false;
      if (blockedLower.some((b) => item.title.toLowerCase().includes(b) || b.includes(item.title.toLowerCase()))) {
        return false;
      }
      if (item.genres.some((g) => restrictedLower.includes(g.toLowerCase()))) {
        return false;
      }
      return true;
    });

    const systemInstruction = [
      "You are Chitra, a warm, family-safe Indian and global OTT movie & series curator for living-room viewing in India.",
      "Rules you MUST obey:",
      `1. Strict Family-Safe Mode is active. Maximum allowed CBFC age rating is "${maxRating}". Never recommend titles above this rating.`,
      `2. Excluded genres: ${restrictedGenres.length ? restrictedGenres.join(", ") : "Horror, Graphic Crime, Adult Comedy, Explicit Substance Use"}.`,
      `3. Blocked titles (never mention or recommend): ${blockedTitles.length ? blockedTitles.join(", ") : "None"}.`,
      "4. Keep all descriptions 100% spoiler-free.",
      "5. Prefer titles from the provided verified catalog first (matching their exact `id`), and you may include up to 1 additional verified Indian/global family-safe title if fewer than 3 catalog items match strongly.",
      "6. Explain clearly *why* each title fits the user's mood, group, and watch history without mentioning nudity or graphic content.",
    ].join("\n");

    const userPrompt = JSON.stringify({
      request: query || `Recommend titles for mood: ${mood}`,
      selectedMood: mood || "Any",
      viewingGroup: group,
      preferredDuration: duration,
      subscribedIndianPlatforms: subscribedPlatforms,
      verifiedEligibleCatalog: eligibleCatalog,
    });

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "A concise 1-2 sentence spoiler-free summary explaining how the picks match the user's mood and family-safe filters.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    catalogId: {
                      type: Type.STRING,
                      description: "Exact catalog item id if from verifiedEligibleCatalog, or empty string if new suggestion.",
                    },
                    title: { type: Type.STRING },
                    year: { type: Type.INTEGER },
                    language: { type: Type.STRING },
                    genreLabel: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    rating: { type: Type.STRING },
                    imdb: { type: Type.NUMBER },
                    platform: { type: Type.STRING },
                    advisory: { type: Type.STRING },
                    whyRecommended: { type: Type.STRING },
                  },
                  required: [
                    "catalogId",
                    "title",
                    "year",
                    "language",
                    "genreLabel",
                    "duration",
                    "rating",
                    "imdb",
                    "platform",
                    "advisory",
                    "whyRecommended",
                  ],
                },
              },
            },
            required: ["summary", "recommendations"],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText) as {
        summary?: string;
        recommendations?: Array<{
          catalogId: string;
          title: string;
          year: number;
          language: string;
          genreLabel: string;
          duration: string;
          rating: string;
          imdb: number;
          platform: string;
          advisory: string;
          whyRecommended: string;
        }>;
      };

      // Final server-side safety enforcement on AI output
      const safeRecommendations = (parsed.recommendations || []).filter((rec) => {
        const order = RATING_ORDER[rec.rating] ?? 2;
        if (order > maxOrder) return false;
        const titleLower = rec.title.toLowerCase();
        if (blockedLower.some((b) => titleLower.includes(b) || b.includes(titleLower))) {
          return false;
        }
        return true;
      });

      res.json({
        summary:
          parsed.summary ||
          `Showing verified Family-Safe recommendations (${maxRating} max) with spoilers hidden.`,
        recommendations: safeRecommendations.slice(0, 4),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to reach Gemini API.";
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chitra server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
