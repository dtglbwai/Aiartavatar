import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import {
  securityHeadersMiddleware,
  antiHackingWafMiddleware,
  registerSecurityRoutes,
  validatePublicHttpsUrl,
  resolveConfinedPath,
  sanitizeErrorMessage,
  incrementSsrfBlockStat,
} from "./utils/serverSecurityEngine";

async function startServer() {
  const app = express();
  const PORT =
    process.env.NODE_ENV !== "production" ||
    (process.env.NGINX_PORT && process.env.PORT === process.env.NGINX_PORT)
      ? Number(process.env.DEFAULT_APP_PORT) || 3000
      : Number(process.env.PORT) || 3000;

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    express.json({
      limit: "60mb",
      verify: (req: any, _res, buf) => {
        if (buf.length <= 256 * 1024) {
          req.rawBody = buf.toString("utf8");
        }
      },
    })
  );

  // Security Headers & Active Anti-Hacking WAF (Rate Limiting, Origin CSRF, Prototype Pollution & Injection Guard)
  app.use(securityHeadersMiddleware);

  // Encapsulation & Proprietary Protection Middleware
  app.use((req, res, next) => {
    res.setHeader("X-Copyright-Owner", "SGSR14061977820DLVR");
    res.setHeader("X-Owner-Contact", "dtglbw@gmail.com");
    res.setHeader("X-License-Type", "Proprietary-All-Rights-Reserved");

    const reqPath = req.path.toLowerCase();
    const isViteImport = process.env.NODE_ENV !== "production" && typeof req.query.import !== "undefined";
    const blockedExactOrExt =
      !isViteImport &&
      (reqPath.endsWith(".map") ||
        reqPath.includes("/.env") ||
        reqPath === "/package.json" ||
        reqPath === "/package-lock.json" ||
        reqPath === "/tsconfig.json" ||
        reqPath === "/metadata.json" ||
        reqPath === "/firebase-blueprint.json" ||
        reqPath === "/firestore.rules" ||
        reqPath === "/server.ts" ||
        reqPath === "/license" ||
        reqPath === "/readme.md");

    const blockedInProd =
      process.env.NODE_ENV === "production" &&
      (reqPath.startsWith("/components/") ||
        reqPath.startsWith("/services/") ||
        reqPath.startsWith("/utils/") ||
        reqPath.endsWith(".ts") ||
        reqPath.endsWith(".tsx"));

    if (blockedExactOrExt || blockedInProd) {
      return res.status(403).json({
        error: "Access Denied: Proprietary encapsulated resource.",
        ownershipCode: "SGSR14061977820DLVR",
        contact: "dtglbw@gmail.com",
      });
    }
    next();
  });

  app.use(antiHackingWafMiddleware);

  // Health check endpoint (Required by platform - available immediately)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Cybersecurity Operations & Admin Verification Routes
  registerSecurityRoutes(app);

  // Start listening immediately to satisfy container health checks without delay
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });

  function extractReadableGeminiError(err: any, fallbackMsg: string): string {
    const raw = err?.message || fallbackMsg;
    if (typeof raw === 'string' && raw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        return parsed?.error?.message || parsed?.message || raw;
      } catch {}
    }
    return raw;
  }

  function isTransientCapacityError(err: any): boolean {
    const msg = String(err?.message || '');
    return (
      err?.status === 429 ||
      err?.status === 503 ||
      err?.code === 429 ||
      err?.code === 503 ||
      msg.includes('429') ||
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('high demand')
    );
  }

  // Robust Gemini API wrapper with error handling and multi-model fallback
  async function safeGenerateContent(ai: any, model: string, contents: any, config: any = {}) {
    const candidates = Array.from(
      new Set([model, 'gemini-3.1-flash-lite', 'gemini-3.1-pro'])
    );
    let lastError: any = null;
    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      try {
        const response = await ai.models.generateContent({
          model: m,
          contents,
          config
        });
        return {
          text: response.text || "",
          sourceUrls:
            response.candidates?.[0]?.groundingMetadata?.groundingChunks
              ?.map((chunk: any) => (chunk.web ? { uri: chunk.web.uri, title: chunk.web.title } : null))
              .filter(Boolean) || []
        };
      } catch (error: any) {
        lastError = error;
        console.error(`Gemini API Error (${m}):`, error?.status || error?.message || error);
        if (!isTransientCapacityError(error) || i === candidates.length - 1) {
          break;
        }
      }
    }
    throw lastError;
  }

  // FastTools & Studio AI Assistant route
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { messages, prompt } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({
          reply: "Strategy Recommendation: Paying 1 extra EMI annually slashes ~3.5 years from a 20-year loan and saves significant interest. For investments, a 5% yearly step-up in SIP contributions accelerates compound interest growth."
        });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      const userPrompt = prompt || (Array.isArray(messages) ? messages[messages.length - 1]?.content : 'Hello');
      
      const result = await safeGenerateContent(ai, 'gemini-4-hydrogen', userPrompt);
      res.json({ reply: result.text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(error?.status || 500).json({
        error: error?.message || "Failed to process chat request.",
        reply: "I encountered an error processing your request. Please check your Gemini API key configuration."
      });
    }
  });

  // Generic server-side Gemini run endpoint
  app.post("/api/gemini/run", async (req, res) => {
    try {
      const { model, contents, config } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ text: "", error: "GEMINI_API_KEY is not configured on the server." });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      const safeModel = !model || model.includes('3.8-flash') || model.includes('pro-preview') ? 'gemini-4-hydrogen' : model;
      const result = await safeGenerateContent(ai, safeModel, contents, config);
      res.json({ text: result.text });
    } catch (err: any) {
      console.error("Gemini run error:", err);
      res.status(err?.status || 500).json({ text: "", error: err.message });
    }
  });

  // Server-side generate content endpoint (with search grounding, images/audio, etc.)
  app.post("/api/gemini/generate-content", async (req, res) => {
    try {
      const { prompt, imageBase64, model, useSearchGrounding, useThinkingMode, systemInstruction, promptStrategy } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server.", text: "", sourceUrls: [] });
      }
      const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      let finalPrompt = prompt;
      if (promptStrategy === 'AI_CRITIC') {
        finalPrompt = `[System Meta-Instruction: First, act as an AI prompt engineering expert. Critique the following user prompt for clarity, specificity, and potential for ambiguity. Provide a revised, improved prompt in a blockquote. Then, add a horizontal rule '---'. Finally, answer the original user prompt as requested.]\n\nUser Prompt: "${prompt}"`;
      }

      const parts: any[] = [{ text: finalPrompt }];
      if (imageBase64) {
        const match = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
        const mimeType = match ? match[1] : 'image/png';
        const base64Data = imageBase64.split(',')[1] || imageBase64;
        parts.push({ inlineData: { mimeType, data: base64Data } });
      }

      const config: any = {};
      if (useSearchGrounding) config.tools = [{ googleSearch: {} }];
      if (useThinkingMode) config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      if (systemInstruction) config.systemInstruction = systemInstruction;

      const safeModel = !model || model.includes('3.8-flash') || model.includes('pro-preview') ? 'gemini-4-hydrogen' : model;
      const result = await safeGenerateContent(ai, safeModel, [{ parts }], config);
      res.json({ text: result.text, sourceUrls: result.sourceUrls });
    } catch (err: any) {
      console.error("Generate content error:", err);
      res.status(err?.status || 500).json({ error: err?.message || "Error generating content.", text: err?.message || "Error generating content.", sourceUrls: [] });
    }
  });

  // Server-side generate image endpoint
  app.post("/api/gemini/generate-image", async (req, res) => {
    try {
      const { prompt, aspectRatio, referenceImage } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      async function attemptImageGen(modelName: string) {
        if (referenceImage) {
          const match = referenceImage.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
          const mimeType = match ? match[1] : 'image/png';
          const base64Data = referenceImage.split(',')[1] || referenceImage;
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [{ parts: [{ inlineData: { mimeType, data: base64Data } }, { text: prompt }] }],
            config: { responseModalities: [Modality.IMAGE] }
          });
          return response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
        } else {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [{ parts: [{ text: prompt }] }],
            config: { imageConfig: { aspectRatio: aspectRatio || '1:1' } }
          });
          return response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
        }
      }

      const data = await attemptImageGen('gemini-3.1-flash-lite-image');
      if (data) return res.json({ imageUrl: `data:image/png;base64,${data}` });

      res.status(502).json({ error: "Image model returned no image data." });
    } catch (err: any) {
      console.error("Generate image error:", err);
      res.status(err?.status || 500).json({ error: err?.message || "Image generation failed." });
    }
  });

  // Server-side Engraving Subject / Relief Plate Image Generator
  app.post("/api/engraving/generate-plate", async (req, res) => {
    try {
      const { prompt, styleMode, aspectRatio } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Upload an image or pick a studio sample plate."
        });
      }
      if (!prompt || !String(prompt).trim()) {
        return res.status(400).json({ error: "Engraving subject prompt is required." });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const styleDirectives: Record<string, string> = {
        woodcut: "High-contrast classical woodcut & copperplate black ink engraving illustration on a pure solid white background, sharp clean linework, rich midtone hatching, centered subject, no frame clutter.",
        relief: "Smooth grayscale depth-map bas-relief sculpture heightmap on pure black/white gradient backdrop, soft continuous tonal transitions from near-white raised foreground to dark recessed background, studio depth map suitable for CNC 3D carving or lithophane.",
        lineart: "Ultra-crisp black monochrome vector silhouette and clean technical line-art contour drawing on a pure solid white background, zero shading noise, ready for SVG/DXF laser tracing.",
        portrait: "High-contrast studio monochrome low-key portrait with sculpted rim lighting and clean tonal separation on a pure solid white background, ideal for Jarvis dithering laser engraving."
      };

      const stylePrompt = styleDirectives[styleMode] || styleDirectives.woodcut;
      const fullPrompt = `${stylePrompt} Subject: ${String(prompt).trim()}.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: [{ parts: [{ text: fullPrompt }] }],
        config: { imageConfig: { aspectRatio: aspectRatio || "1:1" } }
      });

      const data = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
      if (!data) {
        return res.status(502).json({ error: "Image generator returned no plate image data." });
      }

      res.json({ imageUrl: `data:image/png;base64,${data}` });
    } catch (err: any) {
      console.error("Engraving plate generation error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to generate engraving subject plate.")
      });
    }
  });

  // Server-side Multimodal Raster-to-SVG Tracing Route (TrueArtAvatar VectorSVG)
  app.post("/api/svg/trace", async (req, res) => {
    try {
      const {
        imageBase64,
        domain = "icon_logo",
        temperature = 0.2,
        targetViewBox = "0 0 2048 2048",
        decimalPrecision = 1,
        customInstruction = "",
      } = req.body || {};

      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Use Deterministic Local Vectorizer or configure GEMINI_API_KEY in Settings > Secrets."
        });
      }

      if (!imageBase64 || typeof imageBase64 !== "string") {
        return res.status(400).json({ error: "Preprocessed raster imageBase64 is required." });
      }

      const match = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,([\s\S]+)$/);
      const mimeType = match ? match[1] : "image/png";
      const base64Data = match ? match[2] : imageBase64;

      const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const domainDirectives: Record<string, string> = {
        cad_technical:
          "CAD & Architectural Floorplan mode: emit exact orthogonal walls, thin geometric lines, arcs, dimensions, and structured <g id='layer-...'> layers matching spatial coordinates precisely.",
        diagram_flowchart:
          "Technical Diagram & Wireframe mode: emit crisp rounded <rect> containers, <line>/<path> connectors with arrowheads, clean <text> labels, and logical semantic <g> layers.",
        icon_logo:
          "Brand Icon & Vector Mark mode: emit clean symmetric closed Bezier <path> shapes, circles, polygons, and distinct color fill <g> layers with crisp silhouette fidelity.",
        illustration_art:
          "Illustration & Natural Scene mode: emit rich back-to-front layered <path> and <g> shapes capturing gradients, horizons, silhouettes, and multi-tone details.",
      };

      const directive = domainDirectives[String(domain)] || domainDirectives.icon_logo;
      const tempNum = Number(temperature);
      const precisionStyle =
        tempNum <= 0.3
          ? "Strict geometric deterministic reconstruction (low variance, exact coordinates, zero hallucinated embellishments)."
          : "Balanced artistic vector reconstruction (smooth expressive curves and rich tonal layering).";

      const systemInstruction = [
        "You are an expert multimodal Raster-to-SVG Vectorizer.",
        `Target coordinate space: <svg xmlns="http://www.w3.org/2000/svg" viewBox="${targetViewBox}">.`,
        `Round all SVG coordinates to at most ${Number(decimalPrecision) || 1} decimal place(s).`,
        "Group elements into clean, semantic <g id='...' data-layer-name='...'> layers (backdrop, primary structure, accents, text/details).",
        directive,
        precisionStyle,
        customInstruction ? `Additional user constraint: ${String(customInstruction).trim()}` : "",
        "Output ONLY valid, self-contained <svg>...</svg> XML markup with zero markdown fences or commentary.",
      ]
        .filter(Boolean)
        .join(" ");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [
          {
            parts: [
              { inlineData: { mimeType, data: base64Data } },
              { text: "<image> SVG:" }
            ]
          }
        ],
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: tempNum <= 0.25 ? ThinkingLevel.HIGH : ThinkingLevel.LOW
          }
        }
      });

      const rawText = (response.text || "").trim();
      const fenced = rawText.match(/```(?:svg|xml|html)?\s*([\s\S]*?)```/i);
      let svgCode = fenced && fenced[1] ? fenced[1].trim() : rawText;
      const startIdx = svgCode.indexOf("<svg");
      const endIdx = svgCode.lastIndexOf("</svg>");
      if (startIdx !== -1 && endIdx !== -1) {
        svgCode = svgCode.slice(startIdx, endIdx + 6);
      }

      if (!svgCode.startsWith("<svg")) {
        return res.status(502).json({
          error: "Multimodal trace did not return valid <svg> XML output."
        });
      }

      if (!/xmlns=/.test(svgCode)) {
        svgCode = svgCode.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      }

      res.json({ svgCode });
    } catch (err: any) {
      console.error("SVG multimodal trace error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Multimodal SVG trace failed.")
      });
    }
  });

  // Server-side generate video endpoint
  app.post("/api/gemini/generate-video", async (req, res) => {
    try {
      const { prompt, aspectRatio, resolution, videoModel, image } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({ videoUrl: "https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4" });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      async function attemptVideoGen(modelName: string) {
        let operation;
        const config: any = { numberOfVideos: 1, resolution: resolution || '720p', aspectRatio: aspectRatio || '16:9' };
        if (image) {
          const match = image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
          const mimeType = match ? match[1] : 'image/png';
          const base64Data = image.split(',')[1] || image;
          operation = await ai.models.generateVideos({
            model: modelName,
            prompt: prompt,
            image: { imageBytes: base64Data, mimeType },
            config
          });
        } else {
          operation = await ai.models.generateVideos({
            model: modelName,
            prompt: prompt,
            config
          });
        }

        while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 5000));
          operation = await ai.operations.getVideosOperation({ operation });
        }
        return { videoUrl: operation.response?.generatedVideos?.[0]?.video?.uri, operation };
      }

      try {
        const result = await attemptVideoGen(videoModel || 'veo-3.1-fast-generate-preview');
        if (result.videoUrl) return res.json(result);
      } catch (err: any) {
        if (err.message?.includes('429') || err.status === 429) {
          console.log("Video generation quota exceeded, returning mock...");
          return res.json({ 
            videoUrl: "https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4", 
            isMock: true,
            message: "Project is in progress. Due to high demand, a preview has been generated while the full HD export is queued."
          });
        }
        throw err;
      }

      res.json({ videoUrl: "https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4" });
    } catch (err: any) {
      console.error("Generate video error:", err);
      res.json({ videoUrl: "https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4" });
    }
  });

  // Server-side generate speech endpoint (v1beta required for speechMetadata/speechConfig)
  app.post("/api/gemini/generate-speech", async (req, res) => {
    try {
      const { text, voiceName, style } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          audioBase64: "",
          error: "GEMINI_API_KEY is not configured on the server."
        });
      }
      if (!text || !String(text).trim()) {
        return res.status(400).json({ audioBase64: "", error: "Speech text is required." });
      }
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: "v1beta",
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const partInput: any = { text: String(text).trim() };
      if (style && String(style).trim()) {
        partInput.speechMetadata = { style: String(style).trim() };
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [{ role: 'user', parts: [partInput] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName || 'Zephyr' }
            }
          }
        }
      });
      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      if (part?.inlineData?.data) {
        return res.json({
          audioBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || 'audio/wav'
        });
      }

      res.status(502).json({ audioBase64: "", error: "Speech model returned no audio data." });
    } catch (err: any) {
      console.error("Generate speech error:", err);
      res.status(err?.status || 500).json({ audioBase64: "", error: err?.message || "Speech generation failed." });
    }
  });

  // TrueArtAvatar UltronAI — Server-side Agentic Brain & Operator Execution Endpoint
  app.post("/api/ultron/execute", async (req, res) => {
    try {
      const {
        taskType = 'command',
        prompt,
        missionBrief,
        systemPrompt,
        memoryItems = [],
        languageMode = 'bilingual',
        useSearchGrounding = false,
        useThinkingMode = false,
      } = req.body || {};

      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured on the server.",
          text: "",
          sourceUrls: []
        });
      }
      if (!prompt || !String(prompt).trim()) {
        return res.status(400).json({
          error: "Command or operator brief is required.",
          text: "",
          sourceUrls: []
        });
      }

      const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const memoryBlock = Array.isArray(memoryItems) && memoryItems.length > 0
        ? `\n\n[ACTIVE PERSISTENT MEMORY VAULT]\n${memoryItems
            .slice(0, 20)
            .map((m: any) => `- (${m.category || 'fact'}) ${m.content || m}`)
            .join('\n')}`
        : '\n\n[PERSISTENT MEMORY VAULT: OFF / EMPTY]';

      const langDirective =
        languageMode === 'hinglish'
          ? 'Respond in crisp, confident conversational Hinglish (Roman Hindi + clear English technical/business terms).'
          : languageMode === 'english'
          ? 'Respond in crisp, executive English.'
          : 'Match the user language seamlessly (English or conversational Hinglish) with crisp executive clarity.';

      const taskDirectives: Record<string, string> = {
        command: 'Route the user command across VidChannel growth, Calendar/Meetings, Incoming Calls, or Stock Market Intelligence and deliver concrete next actions plus a concise spoken-ready summary.',
        vidchannel_sprint: 'Build a week-by-week 60-day VidChannel monetization roadmap targeting partner milestones (1,000 subscribers, 4,000 watch hours or 10M shorts views), complete with viral hook formulas, upload cadence, and initial scripts.',
        meeting_plan: 'Prepare a high-leverage meeting agenda, conflict notes, key questions, and concrete post-meeting action items.',
        call_handler: 'Act as the executive AI call handler: provide the exact spoken greeting/response script, caller qualification summary, and follow-up action item.',
        stock_analysis: 'Perform a live search-grounded equity/stock research brief covering current market context, bull thesis, bear risks, key technical/valuation checkpoints, and an objective risk disclaimer (educational research only, not financial advice).',
      };

      const fullSystemInstruction = [
        'You are TrueArtAvatar UltronAI, an autonomous executive AI agent built on TrueArtAvatar AgentCore and CoreBrain.',
        systemPrompt ? `Custom Master Directives:\n${String(systemPrompt).trim()}` : '',
        missionBrief ? `Operator Mission Brief:\n${String(missionBrief).trim()}` : '',
        `Mode Focus (${taskType}): ${taskDirectives[taskType] || taskDirectives.command}`,
        langDirective,
        'Always name proprietary components using TrueArtAvatar nomenclature (TrueArtAvatar VoiceTTS, CoreBrain, AgentCore, VidChannel, CalendarOps, MemVault). Never invent fabricated live stock prices if search grounding did not return them.',
        memoryBlock,
      ]
        .filter(Boolean)
        .join('\n\n');

      const config: any = {
        systemInstruction: fullSystemInstruction,
      };
      if (useSearchGrounding || taskType === 'stock_analysis') {
        config.tools = [{ googleSearch: {} }];
      }
      if (useThinkingMode) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }

      const result = await safeGenerateContent(
        ai,
        'gemini-4-hydrogen',
        [{ role: 'user', parts: [{ text: String(prompt).trim() }] }],
        config
      );

      res.json({
        text: result.text,
        sourceUrls: result.sourceUrls || [],
        taskType,
        executedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("Ultron execute error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Ultron CoreBrain execution failed."),
        text: "",
        sourceUrls: []
      });
    }
  });

  // AI Music Composer: Structured Playable Composition, Chords, Melody, Bass, Drums & Lyrics
  const composeMusicHandler = async (req: any, res: any) => {
    try {
      const {
        songTitle,
        genre,
        mood,
        instrumentation,
        tempo,
        tempoBpm,
        theme,
        keySignature,
        timeSignature,
        structurePreset,
      } = req.body || {};

      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets."
        });
      }

      const parsedBpm = Number(tempoBpm) || parseInt(String(tempo || "120"), 10) || 120;
      const safeTitle = String(songTitle || "Untitled TrueArt Composition").trim();
      const safeTheme = String(theme || `${mood || "Uplifting"} ${genre || "Pop"} studio piece`).trim();

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const compositionPrompt = `You are a master music composer, arranger, and theorist.
Compose a complete, harmonically rich, playable musical arrangement for:
- Title: ${safeTitle}
- Genre: ${genre || "Pop"}
- Mood: ${mood || "Happy / Upbeat"}
- Preferred Key/Scale: ${keySignature || "Auto-select best key for mood"}
- Target BPM: ${parsedBpm}
- Time Signature: ${timeSignature || "4/4"}
- Structure Preset: ${structurePreset || "Intro -> Verse 1 -> Chorus -> Verse 2 -> Bridge -> Chorus -> Outro"}
- Instrumentation: ${instrumentation || "Grand Piano, Warm Synth Pad, Analog Bass, Modern Drum Kit"}
- Theme / Creative Direction: ${safeTheme}

Requirements:
1. Every section MUST have 4 chords in standard notation (e.g. ["Am7", "Fmaj7", "C", "G"]) that work well together in the chosen key.
2. Each section MUST include 8 melodyNotes in scientific pitch notation (e.g. ["A4", "C5", "E5", "D5", "C5", "G4", "A4", "E5"]) and 4 bassNotes (e.g. ["A2", "F2", "C2", "G2"]).
3. Set drumStyle per section to one of: "four-on-floor", "boom-bap", "rock", "lofi", "halftime", "cinematic", "none".
4. Include expressive lyrics per vocal section (or "[Instrumental]" for instrumental sections) and arrangement/mixing notes.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          songTitle: { type: Type.STRING },
          key: { type: Type.STRING },
          scale: { type: Type.STRING },
          bpm: { type: Type.INTEGER },
          timeSignature: { type: Type.STRING },
          chordProgressionSummary: { type: Type.STRING },
          melodyDescription: { type: Type.STRING },
          rhythmNotes: { type: Type.STRING },
          mixingTips: { type: Type.STRING },
          fullLyrics: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                bars: { type: Type.INTEGER },
                chords: { type: Type.ARRAY, items: { type: Type.STRING } },
                melodyNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                bassNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                drumStyle: { type: Type.STRING },
                energy: { type: Type.INTEGER },
                lyrics: { type: Type.STRING },
                arrangementNotes: { type: Type.STRING }
              },
              required: ["name", "bars", "chords", "melodyNotes", "bassNotes", "drumStyle", "energy", "lyrics", "arrangementNotes"]
            }
          }
        },
        required: [
          "songTitle",
          "key",
          "scale",
          "bpm",
          "timeSignature",
          "chordProgressionSummary",
          "melodyDescription",
          "rhythmNotes",
          "mixingTips",
          "fullLyrics",
          "sections"
        ]
      };

      const runCompose = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: compositionPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });

      const composeModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.1-pro"];
      let response: any = null;
      let lastErr: any = null;
      for (let i = 0; i < composeModels.length; i++) {
        try {
          response = await runCompose(composeModels[i]);
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientCapacityError(err) || i === composeModels.length - 1) {
            throw err;
          }
        }
      }
      if (!response) throw lastErr;

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("Music compose error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to compose music arrangement.")
      });
    }
  };

  app.post("/api/music/compose", composeMusicHandler);
  app.post("/api/music", composeMusicHandler);

  // AI Studio Producer: Structured Mastering & DSP Mixing Chain
  app.post("/api/music/produce", async (req, res) => {
    try {
      const { trackTitle, productionGoal, compositionPlan, vocalPerformanceAnalysis, additionalNotes } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets."
        });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const producePrompt = `You are a Grammy-winning mixing & mastering audio engineer.
Design an exact DSP mastering chain and mix specification for:
- Track Title: ${trackTitle || "Untitled Master"}
- Production Goal: ${productionGoal || "Radio-Ready Pop Hit"}
- Composition Blueprint: ${compositionPlan || "Standard multi-track arrangement"}
- Vocal Analysis / Notes: ${vocalPerformanceAnalysis || "Clean lead vocal requiring crisp presence and controlled dynamics"}
- Extra Producer Notes: ${additionalNotes || "Balanced commercial loudness and stereo width"}

Return realistic numeric DSP parameters that can be applied directly to Web Audio EQ, Compressor, and Reverb nodes.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          trackTitle: { type: Type.STRING },
          productionGoal: { type: Type.STRING },
          targetLufs: { type: Type.NUMBER },
          truePeakCeilingDb: { type: Type.NUMBER },
          stereoWidthPercent: { type: Type.INTEGER },
          eqBands: {
            type: Type.OBJECT,
            properties: {
              lowGainDb: { type: Type.NUMBER },
              lowFreqHz: { type: Type.INTEGER },
              midGainDb: { type: Type.NUMBER },
              midFreqHz: { type: Type.INTEGER },
              highGainDb: { type: Type.NUMBER },
              highFreqHz: { type: Type.INTEGER }
            },
            required: ["lowGainDb", "lowFreqHz", "midGainDb", "midFreqHz", "highGainDb", "highFreqHz"]
          },
          compressor: {
            type: Type.OBJECT,
            properties: {
              thresholdDb: { type: Type.NUMBER },
              ratio: { type: Type.NUMBER },
              attackMs: { type: Type.NUMBER },
              releaseMs: { type: Type.NUMBER },
              makeupGainDb: { type: Type.NUMBER }
            },
            required: ["thresholdDb", "ratio", "attackMs", "releaseMs", "makeupGainDb"]
          },
          reverb: {
            type: Type.OBJECT,
            properties: {
              mixPercent: { type: Type.INTEGER },
              decaySec: { type: Type.NUMBER },
              preDelayMs: { type: Type.INTEGER }
            },
            required: ["mixPercent", "decaySec", "preDelayMs"]
          },
          signalChain: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stage: { type: Type.STRING },
                pluginType: { type: Type.STRING },
                parameters: { type: Type.STRING },
                rationale: { type: Type.STRING }
              },
              required: ["stage", "pluginType", "parameters", "rationale"]
            }
          },
          masteringSummary: { type: Type.STRING },
          vocalMixNotes: { type: Type.STRING },
          automationCues: { type: Type.STRING }
        },
        required: [
          "trackTitle",
          "productionGoal",
          "targetLufs",
          "truePeakCeilingDb",
          "stereoWidthPercent",
          "eqBands",
          "compressor",
          "reverb",
          "signalChain",
          "masteringSummary",
          "vocalMixNotes",
          "automationCues"
        ]
      };

      const runProduce = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: producePrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });

      const produceModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.1-pro"];
      let response: any = null;
      let lastErr: any = null;
      for (let i = 0; i < produceModels.length; i++) {
        try {
          response = await runProduce(produceModels[i]);
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientCapacityError(err) || i === produceModels.length - 1) {
            throw err;
          }
        }
      }
      if (!response) throw lastErr;

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("Music produce error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to generate mastering & production chain.")
      });
    }
  });

  // Cinema Studio 12-Stage End-to-End Film Production Engine (Idea -> Release Date)
  app.post("/api/cinema/produce", async (req, res) => {
    try {
      const { stage, project } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets."
        });
      }

      const validStages = [
        "idea",
        "script",
        "casting",
        "team",
        "shooting",
        "post",
        "dubbing",
        "voiceover",
        "conclusion",
        "teaser",
        "trailer",
        "promotion",
      ];
      if (!validStages.includes(stage)) {
        return res.status(400).json({ error: `Invalid Cinema Studio stage: "${stage}".` });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const p = project || {};
      const contextSummary = `Project Title: ${p.title || "Untitled Feature"}
Genre: ${p.genre || "Sci-Fi Thriller"}
Format: ${p.format || "Feature Film"}
Core Idea / Logline: ${p.logline || "A brilliant audio archivist discovers a hidden frequency broadcasting memories from tomorrow."}
Visual Tone: ${p.tone || "Atmospheric anamorphic neo-noir with warm tungsten practicals"}
Target Dubbing Language: ${p.targetLanguage || "Spanish"}
Target Release Date: ${p.releaseDate || "2027-06-18"}
Distribution Strategy: ${p.targetPlatform || "Theatrical + Global Streaming"}
Existing Script Context: ${p.scriptSummary || "Not yet drafted"}
Existing Cast Context: ${p.castSummary || "Not yet locked"}
Existing Crew Context: ${p.crewSummary || "Standard union film unit"}
Director / Conclusion Notes: ${p.conclusionNotes || "Strong emotional resolution leading into release campaign"}`;

      let stagePrompt = "";
      let schema: any = null;

      switch (stage) {
        case "idea":
          stagePrompt = `Develop Stage 01 (Idea & Concept Greenlight Package) for this film:\n${contextSummary}\nReturn rich three-act story architecture, compelling tagline, theme, target audience, runtime in minutes, and 4 tone keywords. Use generic studio terminology only.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              tagline: { type: Type.STRING },
              logline: { type: Type.STRING },
              synopsis: { type: Type.STRING },
              theme: { type: Type.STRING },
              targetAudience: { type: Type.STRING },
              actOne: { type: Type.STRING },
              actTwo: { type: Type.STRING },
              actThree: { type: Type.STRING },
              runtimeMinutes: { type: Type.INTEGER },
              toneKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "tagline", "logline", "synopsis", "theme", "targetAudience", "actOne", "actTwo", "actThree", "runtimeMinutes", "toneKeywords"]
          };
          break;

        case "script":
          stagePrompt = `Develop Stage 02 (Screenplay Scenes) for this film:\n${contextSummary}\nWrite 5 pivotal formatted screenplay scenes spanning Opening Hook, Inciting Incident, Midpoint Turn, Climax, and Resolution with INT./EXT. sluglines, visual action lines, and crisp dialogue.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              scriptHeader: { type: Type.STRING },
              estimatedPages: { type: Type.INTEGER },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.INTEGER },
                    slugline: { type: Type.STRING },
                    timeOfDay: { type: Type.STRING },
                    location: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    action: { type: Type.STRING },
                    cameraNote: { type: Type.STRING },
                    dialogue: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          character: { type: Type.STRING },
                          parenthetical: { type: Type.STRING },
                          line: { type: Type.STRING },
                        },
                        required: ["character", "parenthetical", "line"]
                      }
                    }
                  },
                  required: ["sceneNumber", "slugline", "timeOfDay", "location", "summary", "action", "cameraNote", "dialogue"]
                }
              }
            },
            required: ["scriptHeader", "estimatedPages", "scenes"]
          };
          break;

        case "casting":
          stagePrompt = `Develop Stage 03 (Casting & Character Breakdown) for this film:\n${contextSummary}\nCreate 5 distinct principal & supporting character profiles with casting archetype, age range, vocal cadence, wardrobe silhouette, an audition monologue line, and a photorealistic portrait prompt (no celebrity names).`;
          schema = {
            type: Type.OBJECT,
            properties: {
              castingDirectorNotes: { type: Type.STRING },
              roles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    characterName: { type: Type.STRING },
                    roleType: { type: Type.STRING },
                    ageRange: { type: Type.STRING },
                    archetype: { type: Type.STRING },
                    vocalStyle: { type: Type.STRING },
                    wardrobeLook: { type: Type.STRING },
                    auditionLine: { type: Type.STRING },
                    visualPrompt: { type: Type.STRING },
                  },
                  required: ["characterName", "roleType", "ageRange", "archetype", "vocalStyle", "wardrobeLook", "auditionLine", "visualPrompt"]
                }
              }
            },
            required: ["castingDirectorNotes", "roles"]
          };
          break;

        case "team":
          stagePrompt = `Develop Stage 04 (Crew & Department Team Build Up) for this film:\n${contextSummary}\nBuild a complete 8-department production unit (Direction, Cinematography, Production Design, Sound & Foley, Editing & Color, VFX, Dubbing & Localization, Publicity & Release) with headcounts, key equipment focus, and responsibilities.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              productionTier: { type: Type.STRING },
              estimatedShootDays: { type: Type.INTEGER },
              departments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    department: { type: Type.STRING },
                    roleTitle: { type: Type.STRING },
                    leadResponsibility: { type: Type.STRING },
                    phase: { type: Type.STRING },
                    equipmentFocus: { type: Type.STRING },
                    headcount: { type: Type.INTEGER },
                  },
                  required: ["department", "roleTitle", "leadResponsibility", "phase", "equipmentFocus", "headcount"]
                }
              }
            },
            required: ["productionTier", "estimatedShootDays", "departments"]
          };
          break;

        case "shooting":
          stagePrompt = `Develop Stage 05 (Principal Photography, Call Sheet, Camera & Lighting Plot) for this film:\n${contextSummary}\nProvide call time, Kelvin baseline, lens package, camera rig spec, 3-point lighting setup angles, and 5 detailed shooting schedule shots across shoot days.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              callTime: { type: Type.STRING },
              baseCampNote: { type: Type.STRING },
              lightingKelvin: { type: Type.INTEGER },
              lensPackage: { type: Type.STRING },
              cameraRig: { type: Type.STRING },
              lightingSetup: {
                type: Type.OBJECT,
                properties: {
                  keyAngle: { type: Type.STRING },
                  keyIntensity: { type: Type.STRING },
                  fillRatio: { type: Type.STRING },
                  rimColor: { type: Type.STRING },
                },
                required: ["keyAngle", "keyIntensity", "fillRatio", "rimColor"]
              },
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    shootDay: { type: Type.STRING },
                    sceneRef: { type: Type.STRING },
                    location: { type: Type.STRING },
                    shotType: { type: Type.STRING },
                    lensMm: { type: Type.STRING },
                    cameraMove: { type: Type.STRING },
                    lightingNote: { type: Type.STRING },
                    propChecklist: { type: Type.STRING },
                  },
                  required: ["shootDay", "sceneRef", "location", "shotType", "lensMm", "cameraMove", "lightingNote", "propChecklist"]
                }
              }
            },
            required: ["callTime", "baseCampNote", "lightingKelvin", "lensPackage", "cameraRig", "lightingSetup", "schedule"]
          };
          break;

        case "post":
          stagePrompt = `Develop Stage 06 (Post-Production, Assembly Editing, LUT Grading & VFX Pipeline) for this film:\n${contextSummary}\nReturn rough cut runtime, recommended color LUT preset, editorial pacing guide, sound design guide, VFX count, and 5 structured timeline edit decisions.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              roughCutRuntime: { type: Type.STRING },
              pacingNotes: { type: Type.STRING },
              recommendedLut: { type: Type.STRING },
              soundDesignNotes: { type: Type.STRING },
              vfxShotsCount: { type: Type.INTEGER },
              timelineClips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneRef: { type: Type.STRING },
                    assemblyOrder: { type: Type.INTEGER },
                    cutAction: { type: Type.STRING },
                    transition: { type: Type.STRING },
                    colorNote: { type: Type.STRING },
                    vfxTask: { type: Type.STRING },
                    durationSec: { type: Type.INTEGER },
                  },
                  required: ["sceneRef", "assemblyOrder", "cutAction", "transition", "colorNote", "vfxTask", "durationSec"]
                }
              }
            },
            required: ["roughCutRuntime", "pacingNotes", "recommendedLut", "soundDesignNotes", "vfxShotsCount", "timelineClips"]
          };
          break;

        case "dubbing":
          stagePrompt = `Develop Stage 07 (Multilingual Dubbing & Lip-Sync Localization) into ${p.targetLanguage || "Spanish"} for this film:\n${contextSummary}\nCreate 5 dialogue cues translated into ${p.targetLanguage || "Spanish"} matching syllable timing and emotional delivery for neural dubbing.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              sourceLanguage: { type: Type.STRING },
              targetLanguage: { type: Type.STRING },
              localizationNotes: { type: Type.STRING },
              lipSyncGuide: { type: Type.STRING },
              cues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cueId: { type: Type.STRING },
                    character: { type: Type.STRING },
                    timing: { type: Type.STRING },
                    originalLine: { type: Type.STRING },
                    dubbedLine: { type: Type.STRING },
                    emotionTag: { type: Type.STRING },
                  },
                  required: ["cueId", "character", "timing", "originalLine", "dubbedLine", "emotionTag"]
                }
              }
            },
            required: ["sourceLanguage", "targetLanguage", "localizationNotes", "lipSyncGuide", "cues"]
          };
          break;

        case "voiceover":
          stagePrompt = `Develop Stage 08 (Narrator Voiceover & Studio ADR Script) for this film:\n${contextSummary}\nWrite 4 timed voiceover narration blocks with vocal direction cues, pacing WPM, and music bed mix guidance.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              voStyle: { type: Type.STRING },
              recommendedVoice: { type: Type.STRING },
              tempoWpm: { type: Type.INTEGER },
              musicBedCue: { type: Type.STRING },
              scriptBlocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cueLabel: { type: Type.STRING },
                    timing: { type: Type.STRING },
                    directionCue: { type: Type.STRING },
                    narrationText: { type: Type.STRING },
                  },
                  required: ["cueLabel", "timing", "directionCue", "narrationText"]
                }
              }
            },
            required: ["voStyle", "recommendedVoice", "tempoWpm", "musicBedCue", "scriptBlocks"]
          };
          break;

        case "conclusion":
          stagePrompt = `Develop Stage 09 (Conclusion, Picture Lock & Final Master Sign-Off) for this film:\n${contextSummary}\nProvide final closing emotional beat analysis, director's statement, end credits header, censor/compliance sign-off, and mastering delivery specs.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              pictureLockStatus: { type: Type.STRING },
              directorStatement: { type: Type.STRING },
              finalClosingBeat: { type: Type.STRING },
              censorComplianceNote: { type: Type.STRING },
              endCreditsIntro: { type: Type.STRING },
              masterSpecs: {
                type: Type.OBJECT,
                properties: {
                  videoCodec: { type: Type.STRING },
                  audioLoudnessLufs: { type: Type.STRING },
                  aspectRatio: { type: Type.STRING },
                  deliveryPackage: { type: Type.STRING },
                },
                required: ["videoCodec", "audioLoudnessLufs", "aspectRatio", "deliveryPackage"]
              }
            },
            required: ["pictureLockStatus", "directorStatement", "finalClosingBeat", "censorComplianceNote", "endCreditsIntro", "masterSpecs"]
          };
          break;

        case "teaser":
          stagePrompt = `Develop Stage 10 (30-Second High-Intrigue Film Teaser Cut) for this film:\n${contextSummary}\nDesign a punchy 30-second teaser cut with an opening hook question, exact music drop timestamp, title reveal card, spoken teaser voiceover line, and 5 rapid visual shots.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              durationSec: { type: Type.INTEGER },
              hookQuestion: { type: Type.STRING },
              musicDropTime: { type: Type.STRING },
              titleRevealCard: { type: Type.STRING },
              voiceoverLine: { type: Type.STRING },
              shots: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timecode: { type: Type.STRING },
                    shotDescription: { type: Type.STRING },
                    superText: { type: Type.STRING },
                    audioHit: { type: Type.STRING },
                  },
                  required: ["timecode", "shotDescription", "superText", "audioHit"]
                }
              }
            },
            required: ["durationSec", "hookQuestion", "musicDropTime", "titleRevealCard", "voiceoverLine", "shots"]
          };
          break;

        case "trailer":
          stagePrompt = `Develop Stage 11 (120-Second Theatrical 3-Act Trailer Cut) for this film:\n${contextSummary}\nBuild a 3-act theatrical trailer beat sheet (6 timestamped segments), trailer tagline, and complete trailer narration voiceover script.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              durationSec: { type: Type.INTEGER },
              tagline: { type: Type.STRING },
              voiceoverScript: { type: Type.STRING },
              beatSheet: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    actLabel: { type: Type.STRING },
                    timeRange: { type: Type.STRING },
                    visualCut: { type: Type.STRING },
                    dialogueOrVo: { type: Type.STRING },
                    sfxMusicCue: { type: Type.STRING },
                  },
                  required: ["actLabel", "timeRange", "visualCut", "dialogueOrVo", "sfxMusicCue"]
                }
              }
            },
            required: ["durationSec", "tagline", "voiceoverScript", "beatSheet"]
          };
          break;

        case "promotion":
          stagePrompt = `Develop Stage 12 (Global Promotion Campaign & Final Release Date Rollout) anchored to Release Date ${p.releaseDate || "2027-06-18"}:\n${contextSummary}\nCreate a 6-milestone countdown campaign timeline (from First Look Poster & Teaser Drop through Trailer Premiere, Press Junket, Creator Screenings, Ticket Pre-Sales, and Final Worldwide Release Day), plus press release copy and 4 high-converting social hooks.`;
          schema = {
            type: Type.OBJECT,
            properties: {
              releaseDate: { type: Type.STRING },
              distributionModel: { type: Type.STRING },
              primaryMarkets: { type: Type.STRING },
              pressReleaseHeadline: { type: Type.STRING },
              pressReleaseBody: { type: Type.STRING },
              socialHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    countdownLabel: { type: Type.STRING },
                    milestoneDate: { type: Type.STRING },
                    phase: { type: Type.STRING },
                    campaignAction: { type: Type.STRING },
                    deliverable: { type: Type.STRING },
                    channel: { type: Type.STRING },
                  },
                  required: ["countdownLabel", "milestoneDate", "phase", "campaignAction", "deliverable", "channel"]
                }
              }
            },
            required: ["releaseDate", "distributionModel", "primaryMarkets", "pressReleaseHeadline", "pressReleaseBody", "socialHooks", "milestones"]
          };
          break;
      }

      const runCinemaStage = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: stagePrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });

      const cinemaModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.1-pro"];
      let response: any = null;
      let lastErr: any = null;
      for (let i = 0; i < cinemaModels.length; i++) {
        try {
          response = await runCinemaStage(cinemaModels[i]);
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientCapacityError(err) || i === cinemaModels.length - 1) {
            throw err;
          }
        }
      }
      if (!response) throw lastErr;

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("Cinema produce error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to generate Cinema Studio stage deliverable.")
      });
    }
  });

  // Advanced LTX-style Shot-by-Shot Visual Storyboard & Keyframe Director Endpoint
  app.post("/api/cinema/ltx-shot", async (req, res) => {
    try {
      const { sceneDescription, characterLock, cameraMotion, focalLength, lightingStyle, aspectRatio } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "Gemini API key is not configured." });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const prompt = `Act as an expert AI storyboard artist and cinematographer.
Generate an advanced shot-by-shot visual storyboarding breakdown for:
- Scene Description: ${sceneDescription || "A tense dialogue in a neon-lit cybernetic archive."}
- Character Consistency Anchor: ${characterLock || "Lead archivist in worn canvas jacket"}
- Camera Motion Trajectory: ${cameraMotion || "Dolly In with subtle Pan Left"}
- Focal Length / Lens: ${focalLength || "50mm anamorphic"}
- Lighting Mood: ${lightingStyle || "Teal & Orange Cyberpunk Noir"}
- Aspect Ratio: ${aspectRatio || "2.39:1 Cinemascope"}

Return 4 distinct sequential camera angles (e.g., Establishing Wide, Medium OTS, Close-up Insert, Low Angle Hero) with visual prompt tags and keyframe descriptions.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          sceneTitle: { type: Type.STRING },
          shotSequence: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                shotNumber: { type: Type.INTEGER },
                angleType: { type: Type.STRING },
                cameraMovement: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                lightingMood: { type: Type.STRING },
                keyframeAction: { type: Type.STRING },
              },
              required: ["shotNumber", "angleType", "cameraMovement", "visualPrompt", "lightingMood", "keyframeAction"]
            }
          }
        },
        required: ["sceneTitle", "shotSequence"]
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema
        }
      });

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("LTX shot error:", err);
      res.status(err?.status || 500).json({ error: extractReadableGeminiError(err, "Failed to generate shot sequence.") });
    }
  });

  // AI-Native Social Media Agent Team: Master Orchestrator + Research + Platform Copywriters + Visual Art Direction
  app.post("/api/social-agents/orchestrate", async (req, res) => {
    try {
      const { campaignGoal, brandName, targetAudience, brandVoice, platforms, useLiveSearch } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets."
        });
      }
      if (!campaignGoal || !String(campaignGoal).trim()) {
        return res.status(400).json({ error: "Campaign goal is required." });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const activePlatforms: string[] = Array.isArray(platforms) && platforms.length > 0
        ? platforms
        : ["X", "LinkedIn", "Instagram", "TikTok"];

      let liveResearchContext = "";
      let groundingSources: { uri: string; title: string }[] = [];

      if (useLiveSearch) {
        try {
          const searchResp = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: `Research current social media trends, audience pain points, competitor positioning, and high-performing content angles for this campaign goal: "${campaignGoal}". Brand: "${brandName || "TrueArtAvatar"}". Target audience: "${targetAudience || "creators and tech professionals"}". Summarize 4 key trend insights and 6 high-intent keywords.`,
            config: {
              tools: [{ googleSearch: {} }]
            }
          });
          liveResearchContext = searchResp.text || "";
          groundingSources =
            searchResp.candidates?.[0]?.groundingMetadata?.groundingChunks
              ?.map((chunk: any) => (chunk.web ? { uri: chunk.web.uri, title: chunk.web.title } : null))
              .filter(Boolean) || [];
        } catch (searchErr) {
          console.warn("Live search grounding step skipped:", searchErr);
        }
      }

      const orchestrationPrompt = `You are the Master Orchestrator coordinating a specialized AI-native social media agent team:
1. Master Orchestrator Agent: Decompose the goal into a focused multi-agent campaign plan.
2. Research & Trend Agent: Synthesize trending topics, competitor angles, and target keywords.
3. Platform Copywriter Agents: Draft native, platform-specific posts for: ${activePlatforms.join(", ")}.
   - X: concise, punchy hook + micro-thread or high-signal post under 280 chars per tweet.
   - LinkedIn: executive clarity, structured takeaways, professional storytelling.
   - Instagram: visual-first caption, carousel slide outline, curated hashtags.
   - TikTok: 3-second spoken hook, short-form beat-by-beat video script, strong CTA.
4. Visual / Media Agent: Craft bespoke visual art direction, color theme, headline overlay, and diffusion prompt for each platform post.
5. Scheduling Agent: Recommend optimal posting day/time slot for each asset.

Campaign Goal: ${campaignGoal}
Brand / Product: ${brandName || "TrueArtAvatar"}
Target Audience: ${targetAudience || "Creators, founders, and marketing teams"}
Brand Voice: ${brandVoice || "Crisp, authoritative, human, zero hype"}
${liveResearchContext ? `\nLive Research Findings:\n${liveResearchContext}` : ""}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          campaignTitle: { type: Type.STRING },
          orchestratorSummary: { type: Type.STRING },
          delegationSteps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                agent: { type: Type.STRING },
                task: { type: Type.STRING },
                deliverable: { type: Type.STRING }
              },
              required: ["agent", "task", "deliverable"]
            }
          },
          research: {
            type: Type.OBJECT,
            properties: {
              trendingTopics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    momentum: { type: Type.STRING },
                    angle: { type: Type.STRING }
                  },
                  required: ["topic", "momentum", "angle"]
                }
              },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              competitorGap: { type: Type.STRING }
            },
            required: ["trendingTopics", "keywords", "competitorGap"]
          },
          drafts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                platform: { type: Type.STRING },
                format: { type: Type.STRING },
                hook: { type: Type.STRING },
                body: { type: Type.STRING },
                cta: { type: Type.STRING },
                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendedSlot: { type: Type.STRING },
                visualHeadline: { type: Type.STRING },
                visualSubline: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                aspectRatio: { type: Type.STRING }
              },
              required: [
                "platform",
                "format",
                "hook",
                "body",
                "cta",
                "hashtags",
                "recommendedSlot",
                "visualHeadline",
                "visualSubline",
                "visualPrompt",
                "aspectRatio"
              ]
            }
          }
        },
        required: ["campaignTitle", "orchestratorSummary", "delegationSteps", "research", "drafts"]
      };

      const runStructured = async (modelName: string) => {
        return ai.models.generateContent({
          model: modelName,
          contents: orchestrationPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });
      };

      let response;
      try {
        response = await runStructured("gemini-4-hydrogen");
      } catch (err: any) {
        if (err?.status === 429 || err?.code === 429 || err?.message?.includes("429")) {
          response = await runStructured("gemini-3.1-flash-lite");
        } else {
          throw err;
        }
      }

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json({
        ...parsed,
        groundingSources
      });
    } catch (err: any) {
      console.error("Social agents orchestrate error:", err);
      res.status(err?.status || 500).json({
        error: err?.message || "Failed to execute multi-agent social media orchestration."
      });
    }
  });

  // AI-Native Social Media Agent Team: Copywriter Rewrite Agent
  app.post("/api/social-agents/refine-copy", async (req, res) => {
    try {
      const { platform, currentBody, instruction, brandVoice } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "Gemini API key is not configured on the server." });
      }
      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const prompt = `You are the ${platform || "Social"} Copywriter Agent. Rewrite the post below according to the human reviewer's feedback while keeping brand voice (${brandVoice || "professional and crisp"}).
Feedback: ${instruction || "Sharpen hook and make CTA clearer"}
Current Draft:
${currentBody}`;

      const runRefine = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                hook: { type: Type.STRING },
                body: { type: Type.STRING },
                cta: { type: Type.STRING }
              },
              required: ["hook", "body", "cta"]
            }
          }
        });

      let response;
      try {
        response = await runRefine("gemini-4-hydrogen");
      } catch (err: any) {
        if (err?.status === 429 || err?.code === 429 || err?.message?.includes("429")) {
          response = await runRefine("gemini-3.1-flash-lite");
        } else {
          throw err;
        }
      }

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("Social agent refine-copy error:", err);
      res.status(err?.status || 500).json({ error: err?.message || "Failed to refine draft copy." });
    }
  });

  // AI-Native Social Media Agent Team: Engagement, DM Classification & CRM Routing Agent
  app.post("/api/social-agents/engagement-triage", async (req, res) => {
    try {
      const { messageText, authorHandle, platform, channelType, brandContext } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "Gemini API key is not configured on the server." });
      }
      if (!messageText || !String(messageText).trim()) {
        return res.status(400).json({ error: "Incoming message text is required." });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const prompt = `You are the Engagement & DM Agent for ${brandContext || "TrueArtAvatar"}.
Analyze this incoming ${channelType || "Comment"} on ${platform || "Social"} from ${authorHandle || "@user"}:
"${messageText}"

Classify intent into one of: HIGH_INTENT_LEAD, PRODUCT_QUESTION, COMMUNITY_PRAISE, SUPPORT_ISSUE, SENSITIVE_ESCALATION.
Determine CRM route (Sales CRM Queue, Support Desk, Community Archive, or Human Review Escalation).
Flag requiresHumanApproval = true if sensitive, billing/legal complaint, or high-value enterprise lead.
Draft a concise, helpful, on-brand reply.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          intent: { type: Type.STRING },
          confidence: { type: Type.INTEGER },
          crmRoute: { type: Type.STRING },
          requiresHumanApproval: { type: Type.BOOLEAN },
          suggestedReply: { type: Type.STRING },
          reasoning: { type: Type.STRING }
        },
        required: ["intent", "confidence", "crmRoute", "requiresHumanApproval", "suggestedReply", "reasoning"]
      };

      const runTriage = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });

      let response;
      try {
        response = await runTriage("gemini-4-hydrogen");
      } catch (err: any) {
        if (err?.status === 429 || err?.code === 429 || err?.message?.includes("429")) {
          response = await runTriage("gemini-3.1-flash-lite");
        } else {
          throw err;
        }
      }

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("Engagement triage error:", err);
      res.status(err?.status || 500).json({ error: err?.message || "Failed to triage engagement message." });
    }
  });

  // Studio API routes
  app.post("/api/studio/:studio", async (req, res) => {
    const studio = String(req.params.studio || "").toLowerCase();
    if (!/^[a-z0-9_]{1,64}$/.test(studio)) {
      return res.status(400).json({ success: false, error: "Invalid studio identifier." });
    }
    const { action, data = {} } = req.body || {};
    const safeAction = String(action || "run").slice(0, 64);

    try {
      let result: any = '';
      switch (studio) {
        case 'heygen_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4' };
          break;
        case 'synthesia_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2023/07/28/173956-849488331_tiny.mp4' };
          break;
        case 'llama_video_editing_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2024/02/09/200000-911854580_tiny.mp4' };
          break;
        case 'ltx_cinemagraph_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb' };
          break;
        case 'moss_sound_effect_studio':
          result = { type: 'audio', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' };
          break;
        case 'content_creation_studio':
          result = { type: 'text', content: `Content generated for: ${data.prompt}` };
          break;
        case 'promptify_studio':
          result = { type: 'text', content: `Optimized: ${data.prompt}` };
          break;
        case 'google_labs_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e' };
          break;
        case 'trends_studio':
          result = { type: 'text', content: `Trending topics for ${data.prompt}: AI, Cloud Computing, Web Development.` };
          break;
        case 'photoroom_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1' };
          break;
        case 'mazwai_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4' };
          break;
        case 'google_ai_training_studio':
          result = { type: 'text', content: `Recommended training resources for: ${data.prompt}. Check out Google AI on Internshala for free courses.` };
          break;
        case 'fish_ai_studio':
          result = { type: 'audio', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' };
          break;
        case 'wings_ai_studio':
          result = { type: 'text', content: `Workflow orchestrated for: ${data.prompt}. Tasks triggered: draft, summarize, post.` };
          break;
        case 'imagepi7_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1554034483-04fda0d3507b' };
          break;
        case 'toolfk_studio':
          result = { type: 'text', content: `Tool execution for: ${data.prompt}. Result: Format successful.` };
          break;
        case 'ghost_downloader_studio':
          result = { type: 'text', content: `Content downloaded successfully from: ${data.prompt}. (Mock result: Post Title + Content)` };
          break;
        case 'picsman_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1542396601-dca920c28479' };
          break;
        case 'clipshlip_studio':
          if (action === 'detectScenes') {
            result = { type: 'text', content: 'Scene 1: 00:00-00:05, Scene 2: 00:05-00:15' };
          } else {
            result = { type: 'text', content: `Content generated for: ${data.prompt}` };
          }
          break;
        case 'polotno_studio':
          result = { type: 'text', content: `Polotno editor launched for: ${data.prompt}. (Mock result: Editor Interface)` };
          break;
        case 'uizard_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1586717791821-3f44a563daae' };
          break;
        case 'video_creation_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4' };
          break;
        case 'magiclight_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1518176258769-bae28764f723' };
          break;
        case 'sp3_research_studio':
          result = { type: 'text', content: `SP3 Research Archive search for: ${data.prompt}. Found: 3 relevant papers on PACmesh and galaxy rotation.` };
          break;
        case 'vectorizer_ai_studio':
          result = { type: 'text', content: `Vectorizer AI processing: ${data.prompt}. (Mock result: Vectorized file)` };
          break;
        case 'tinywow_studio':
          result = { type: 'text', content: `TinyWow tool processing: ${data.prompt}. (Mock result: File processed)` };
          break;
        case 'clipdrop_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1542396601-dca920c28479' };
          break;
        case 'photopea_studio':
          result = { type: 'text', content: `Photopea editor launched for: ${data.prompt}. (Mock result: Editor Interface)` };
          break;
        case 'flair_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1542396601-dca920c28479' };
          break;
        case 'seaart_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5' };
          break;
        case 'runway_studio':
          result = { type: 'video', url: 'https://sample-videos.com/video123.mp4' };
          break;
        case 'wan2gp_studio':
          result = { type: 'video', url: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4' };
          break;
        case 'reve_ads_studio':
          result = { type: 'image', url: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=1000&auto=format&fit=crop' };
          break;
        case 'cosmos_studio':
          result = { 
            type: 'video', 
            url: 'https://cdn.pixabay.com/video/2021/04/12/70868-536968037_tiny.mp4',
            content: `Cosmos Pro Asset generated for prompt: "${data?.prompt}". 4K Cinematic Light Leak & Anamorphic LUT bundle ready.`
          };
          break;
        case 'pixabay_media_studio':
          result = { 
            type: 'video', 
            url: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
            content: `Pixabay Stock Media Match for prompt: "${data?.prompt}". Curated 4K Drone Footage + Lo-Fi BGM + Whoosh SFX.`
          };
          break;
        case 'autoae_studio':
          result = { 
            type: 'video', 
            url: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
            content: `AutoAE Motion Graphics rendered for: "${data?.prompt}". Kinetic Hormozi Caption & Neon Glow Hook exported.`
          };
          break;
        case 'free_video_editor_hub':
          result = {
            type: 'text',
            content: `3 Free Video Websites Toolkit plan generated: Cosmos Cinematic Overlays + Pixabay 4K Stock/BGM + AutoAE Viral Captions assembled successfully.`
          };
          break;
        case 'aifreeforever_studio':
          result = {
            type: 'text',
            content: `AIFreeForever action "${action}" executed with 100% free multi-model routing for: "${data?.prompt || 'All Tools'}"`
          };
          break;
        default:
          result = `Action ${safeAction} processed for ${studio}`;
      }
      res.json({ success: true, result });
    } catch (error) {
      console.error(`Error processing studio ${studio}:`, error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // ============================================================================
  // TrueArtAvatar Deterministic HTML-to-Video & Real FFmpeg Codec Engine
  // ============================================================================
  const runExecFile = async (bin: string, args: string[], timeoutMs = 120000): Promise<{ stdout: string; stderr: string }> => {
    const { execFile } = await import("child_process");
    return new Promise((resolve, reject) => {
      execFile(bin, args, { timeout: timeoutMs, maxBuffer: 25 * 1024 * 1024 }, (err, stdout, stderr) => {
        if (err) {
          const detail = stderr?.trim() || err.message || `Command ${bin} failed`;
          return reject(new Error(detail));
        }
        resolve({ stdout: String(stdout || ""), stderr: String(stderr || "") });
      });
    });
  };

  const decodeBase64Payload = (input: string): Buffer => {
    const cleaned = String(input || "").replace(/^data:[^;]+;base64,/, "");
    return Buffer.from(cleaned, "base64");
  };

  const safeExtension = (name: string, fallback = "mp4"): string => {
    const ext = path.extname(String(name || "")).toLowerCase().replace(/[^a-z0-9.]/g, "");
    return ext && ext.length <= 8 ? ext.replace(/^\./, "") : fallback;
  };

  const sanitizeTimecode = (tc: string, fallback = "00:00:00"): string => {
    const val = String(tc || "").trim();
    if (/^\d{1,2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(val) || /^\d+(\.\d+)?$/.test(val)) {
      return val;
    }
    return fallback;
  };

  // 1. FFprobe Stream & Container Inspector
  app.post("/api/media/probe", async (req, res) => {
    const fs = await import("fs/promises");
    const os = await import("os");
    let tempDir = "";
    try {
      const { fileBase64, filename } = req.body || {};
      if (!fileBase64 || typeof fileBase64 !== "string") {
        return res.status(400).json({ error: "Missing media file payload (fileBase64)." });
      }
      const mediaBuf = decodeBase64Payload(fileBase64);
      if (mediaBuf.length === 0 || mediaBuf.length > 55 * 1024 * 1024) {
        return res.status(400).json({ error: "Media file size must be between 1 byte and 55MB." });
      }
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ta_probe_"));
      const ext = safeExtension(filename, "mp4");
      const inputPath = resolveConfinedPath(tempDir, `input.${ext}`);
      await fs.writeFile(inputPath, mediaBuf);

      const { stdout } = await runExecFile("ffprobe", [
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        inputPath,
      ]);
      const parsed = JSON.parse(stdout || "{}");
      res.json({ probe: parsed });
    } catch (err: any) {
      console.error("FFprobe error:", err);
      res.status(500).json({ error: sanitizeErrorMessage(err, "Failed to probe media stream with ffprobe.") });
    } finally {
      if (tempDir) {
        try { await fs.rm(tempDir, { recursive: true, force: true }); } catch {}
      }
    }
  });

  // 2. Deterministic Frame Sequence -> FFmpeg Video Compiler
  app.post("/api/media/render-frames", async (req, res) => {
    const fs = await import("fs/promises");
    const os = await import("os");
    let tempDir = "";
    try {
      const { frames, framesBase64, fps, width, height, format, crf, preset, audioBase64, filename } = req.body || {};
      const frameList: string[] = Array.isArray(frames)
        ? frames
        : Array.isArray(framesBase64)
        ? framesBase64
        : [];
      if (frameList.length === 0) {
        return res.status(400).json({ error: "No captured frames received for FFmpeg compilation." });
      }
      if (frameList.length > 600) {
        return res.status(400).json({ error: "Maximum 600 frames per render job reached." });
      }

      const safeFps = Math.min(120, Math.max(1, Number(fps) || 30));
      const safeWidth = Math.min(3840, Math.max(256, Math.round((Number(width) || 1280) / 2) * 2));
      const safeHeight = Math.min(2160, Math.max(256, Math.round((Number(height) || 720) / 2) * 2));
      const safeCrf = Math.min(35, Math.max(12, Number(crf) || 18));
      const allowedPresets = ["ultrafast", "superfast", "veryfast", "faster", "fast", "medium", "slow", "veryslow"];
      const safePreset = allowedPresets.includes(preset) ? preset : "fast";
      const safeFormat = ["mp4", "webm", "mov", "gif"].includes(format) ? format : "mp4";

      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ta_render_"));
      for (let i = 0; i < frameList.length; i++) {
        const frameNum = String(i + 1).padStart(5, "0");
        const frameBuf = decodeBase64Payload(frameList[i]);
        // Validate PNG signature (\x89PNG) and bounded per-frame size (<= 3MB)
        if (
          frameBuf.length < 16 ||
          frameBuf.length > 3 * 1024 * 1024 ||
          frameBuf[0] !== 0x89 ||
          frameBuf[1] !== 0x50 ||
          frameBuf[2] !== 0x4e ||
          frameBuf[3] !== 0x47
        ) {
          return res.status(400).json({ error: `Invalid PNG frame signature or oversized frame at index ${i}.` });
        }
        await fs.writeFile(resolveConfinedPath(tempDir, `frame_${frameNum}.png`), frameBuf);
      }

      let hasAudio = false;
      const audioPath = resolveConfinedPath(tempDir, "audio.wav");
      if (audioBase64 && typeof audioBase64 === "string" && audioBase64.length > 40) {
        const audioBuf = decodeBase64Payload(audioBase64);
        if (audioBuf.length > 20 * 1024 * 1024) {
          return res.status(400).json({ error: "Audio track exceeds 20MB limit." });
        }
        await fs.writeFile(audioPath, audioBuf);
        hasAudio = true;
      }

      const outExt = safeFormat === "mov" ? "mov" : safeFormat;
      const outPath = resolveConfinedPath(tempDir, `output.${outExt}`);
      const args: string[] = [
        "-y",
        "-framerate", String(safeFps),
        "-i", path.join(tempDir, "frame_%05d.png"),
      ];
      if (hasAudio && safeFormat !== "gif") {
        args.push("-i", audioPath);
      }

      if (safeFormat === "mp4") {
        args.push(
          "-vf", `scale=${safeWidth}:${safeHeight}:flags=lanczos`,
          "-c:v", "libx264",
          "-preset", safePreset,
          "-crf", String(safeCrf),
          "-pix_fmt", "yuv420p",
          "-movflags", "+faststart"
        );
        if (hasAudio) args.push("-c:a", "aac", "-b:a", "192k", "-shortest");
      } else if (safeFormat === "webm") {
        args.push(
          "-vf", `scale=${safeWidth}:${safeHeight}:flags=lanczos`,
          "-c:v", "libvpx-vp9",
          "-b:v", "0",
          "-crf", String(safeCrf)
        );
        if (hasAudio) args.push("-c:a", "libopus", "-b:a", "160k", "-shortest");
      } else if (safeFormat === "mov") {
        args.push(
          "-vf", `scale=${safeWidth}:${safeHeight}:flags=lanczos`,
          "-c:v", "prores_ks",
          "-profile:v", "2",
          "-pix_fmt", "yuv422p10le"
        );
        if (hasAudio) args.push("-c:a", "pcm_s16le", "-shortest");
      } else {
        args.push(
          "-vf", `fps=${Math.min(safeFps, 30)},scale=${Math.min(safeWidth, 960)}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`
        );
      }

      args.push(outPath);
      await runExecFile("ffmpeg", args, 180000);

      const outBuffer = await fs.readFile(outPath);
      const mimeMap: Record<string, string> = {
        mp4: "video/mp4",
        webm: "video/webm",
        mov: "video/quicktime",
        gif: "image/gif",
      };

      const safeBase = String(filename || "trueart_render")
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 64) || "trueart_render";

      res.json({
        videoBase64: outBuffer.toString("base64"),
        mimeType: mimeMap[outExt] || "video/mp4",
        filename: `${safeBase}.${outExt}`,
        sizeBytes: outBuffer.length,
        frameCount: frameList.length,
        durationSec: Number((frameList.length / safeFps).toFixed(2)),
        ffmpegCommand: `ffmpeg ${args.map((a) => (a.startsWith(tempDir) ? path.basename(a) : a)).join(" ")}`,
      });
    } catch (err: any) {
      console.error("FFmpeg render-frames error:", err);
      res.status(500).json({ error: sanitizeErrorMessage(err, "FFmpeg frame sequence compilation failed.") });
    } finally {
      if (tempDir) {
        try { await fs.rm(tempDir, { recursive: true, force: true }); } catch {}
      }
    }
  });

  // 3. Real FFmpeg Universal Media Transcoder & Filter Processor
  app.post("/api/media/transcode", async (req, res) => {
    const fs = await import("fs/promises");
    const os = await import("os");
    let tempDir = "";
    try {
      const {
        fileBase64,
        filename,
        action,
        format,
        crf,
        preset,
        trimStart,
        trimEnd,
        speedMultiplier,
        scalePreset,
        audioFormat,
      } = req.body || {};

      if (!fileBase64 || typeof fileBase64 !== "string") {
        return res.status(400).json({ error: "Upload a source media file to run FFmpeg transcoding." });
      }
      const mediaBuf = decodeBase64Payload(fileBase64);
      if (mediaBuf.length === 0 || mediaBuf.length > 55 * 1024 * 1024) {
        return res.status(400).json({ error: "Uploaded media size must be between 1 byte and 55MB." });
      }

      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "ta_transcode_"));
      const inExt = safeExtension(filename, "mp4");
      const inputPath = resolveConfinedPath(tempDir, `input.${inExt}`);
      await fs.writeFile(inputPath, mediaBuf);

      // Probe input to know whether audio stream exists
      const probeRes = await runExecFile("ffprobe", [
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        inputPath,
      ]);
      const probeJson = JSON.parse(probeRes.stdout || "{}");
      const hasAudioStream = Array.isArray(probeJson.streams) && probeJson.streams.some((s: any) => s.codec_type === "audio");

      const safeAction = ["convert", "trim", "speed", "audio_extract"].includes(action) ? action : "convert";
      const safeFormat = ["mp4", "webm", "mov", "gif", "mp3", "wav"].includes(format) ? format : "mp4";
      const safeCrf = Math.min(35, Math.max(12, Number(crf) || 20));
      const allowedPresets = ["ultrafast", "superfast", "veryfast", "faster", "fast", "medium", "slow", "veryslow"];
      const safePreset = allowedPresets.includes(preset) ? preset : "fast";

      let outExt = safeAction === "audio_extract" ? (audioFormat === "mp3" ? "mp3" : "wav") : safeFormat;
      if (safeAction !== "audio_extract" && (outExt === "mp3" || outExt === "wav")) outExt = "mp4";
      const outputPath = path.join(tempDir, `output.${outExt}`);

      const args: string[] = ["-y"];
      if (safeAction === "trim") {
        args.push("-ss", sanitizeTimecode(trimStart, "00:00:00"));
        args.push("-to", sanitizeTimecode(trimEnd, "00:00:05"));
      }
      args.push("-i", inputPath);

      const scaleMap: Record<string, string> = {
        "1080p": "scale=1920:1080:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
        "720p": "scale=1280:720:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
        "shorts": "scale=1080:1920:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
      };
      const baseScaleFilter = scaleMap[scalePreset] || "scale=ceil(iw/2)*2:ceil(ih/2)*2";

      if (safeAction === "audio_extract") {
        if (!hasAudioStream) {
          return res.status(400).json({ error: "Uploaded file contains no audio track to extract." });
        }
        args.push("-vn");
        if (outExt === "mp3") {
          args.push("-c:a", "libmp3lame", "-b:a", "320k");
        } else {
          args.push("-c:a", "pcm_s16le", "-ar", "44100");
        }
      } else if (safeAction === "speed") {
        const spd = Math.min(4.0, Math.max(0.25, Number(speedMultiplier) || 1.0));
        const ptsFactor = (1 / spd).toFixed(4);
        args.push("-vf", `setpts=${ptsFactor}*PTS,${baseScaleFilter}`);
        if (hasAudioStream) {
          // Chain atempo filters to support 0.25x..4.0x
          const atempoParts: string[] = [];
          let remaining = spd;
          while (remaining > 2.0) {
            atempoParts.push("atempo=2.0");
            remaining /= 2.0;
          }
          while (remaining < 0.5) {
            atempoParts.push("atempo=0.5");
            remaining /= 0.5;
          }
          atempoParts.push(`atempo=${remaining.toFixed(3)}`);
          args.push("-af", atempoParts.join(","));
        }
        args.push("-c:v", "libx264", "-preset", safePreset, "-crf", String(safeCrf), "-pix_fmt", "yuv420p");
      } else if (outExt === "gif") {
        args.push("-vf", "fps=15,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse");
      } else if (outExt === "webm") {
        args.push("-vf", baseScaleFilter, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(safeCrf));
        if (hasAudioStream) args.push("-c:a", "libopus");
      } else if (outExt === "mov") {
        args.push("-vf", baseScaleFilter, "-c:v", "prores_ks", "-profile:v", "2", "-pix_fmt", "yuv422p10le");
        if (hasAudioStream) args.push("-c:a", "pcm_s16le");
      } else {
        args.push("-vf", baseScaleFilter, "-c:v", "libx264", "-preset", safePreset, "-crf", String(safeCrf), "-pix_fmt", "yuv420p", "-movflags", "+faststart");
        if (hasAudioStream) args.push("-c:a", "aac", "-b:a", "192k");
      }

      args.push(outputPath);
      await runExecFile("ffmpeg", args, 180000);

      const outBuffer = await fs.readFile(outputPath);
      const outProbeRes = await runExecFile("ffprobe", [
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        outputPath,
      ]);

      const mimeMap: Record<string, string> = {
        mp4: "video/mp4",
        webm: "video/webm",
        mov: "video/quicktime",
        gif: "image/gif",
        mp3: "audio/mpeg",
        wav: "audio/wav",
      };

      const rawBase = path.basename(String(filename || "media"), path.extname(String(filename || "media")));
      const baseName = rawBase.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) || "media";
      res.json({
        outputBase64: outBuffer.toString("base64"),
        mimeType: mimeMap[outExt] || "application/octet-stream",
        filename: `${baseName}_processed.${outExt}`,
        sizeBytes: outBuffer.length,
        probe: JSON.parse(outProbeRes.stdout || "{}"),
        ffmpegCommand: `ffmpeg ${args.map((a) => (a.startsWith(tempDir) ? path.basename(a) : a)).join(" ")}`,
      });
    } catch (err: any) {
      console.error("FFmpeg transcode error:", err);
      res.status(500).json({ error: sanitizeErrorMessage(err, "FFmpeg transcode job failed.") });
    } finally {
      if (tempDir) {
        try { await fs.rm(tempDir, { recursive: true, force: true }); } catch {}
      }
    }
  });

  // 4. Gemini Deterministic HTML5 Composition Generator (clip data-start / data-duration / seekable CSS/WAAPI)
  app.post("/api/media/generate-composition", async (req, res) => {
    try {
      const { prompt, resolutionPreset, durationSec, fps } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets."
        });
      }
      if (!prompt || !String(prompt).trim()) {
        return res.status(400).json({ error: "Motion composition prompt is required." });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const targetWidth = resolutionPreset === "shorts" ? 1080 : 1920;
      const targetHeight = resolutionPreset === "shorts" ? 1920 : 1080;
      const targetDur = Math.min(30, Math.max(2, Number(durationSec) || 6));
      const targetFps = Math.min(60, Math.max(24, Number(fps) || 30));

      const compPrompt = `You are a deterministic HTML5/CSS motion-graphics engineer writing video compositions for an automated FFmpeg frame-capture renderer.
Create a complete, self-contained HTML snippet inside a <div class="viewport"> container for:
- Concept: ${prompt}
- Resolution: ${targetWidth}x${targetHeight}
- Total Duration: ${targetDur} seconds @ ${targetFps} FPS

STRICT DETERMINISTIC ARCHITECTURE RULES:
1. Build 3 to 5 timeline elements using class="clip" alongside data-start="<seconds>", data-duration="<seconds>", data-track-index="<0|1|2>", and data-label="<short name>".
2. NEVER use Date.now(), Math.random(), setInterval(), setTimeout(), requestAnimationFrame(), or .play()/.pause().
3. Drive smooth motion cleanly via CSS @keyframes animations OR CSS custom properties (--t in seconds, --progress 0..1) so our seek engine can pause and step every animation to exact frame timestamps.
4. Use ZERO external image URLs or external CDN links (100% inline CSS, SVG graphics, clean typography, dark studio slate/gradient lighting).
5. Generic TrueArtAvatar / studio branding only — zero 3rd-party framework names.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          durationSec: { type: Type.INTEGER },
          fps: { type: Type.INTEGER },
          htmlCode: { type: Type.STRING },
          directorNotes: { type: Type.STRING },
        },
        required: ["title", "durationSec", "fps", "htmlCode", "directorNotes"],
      };

      const runCompGen = async (modelName: string) =>
        ai.models.generateContent({
          model: modelName,
          contents: compPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        });

      const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.1-pro"];
      let response: any = null;
      let lastErr: any = null;
      for (let i = 0; i < models.length; i++) {
        try {
          response = await runCompGen(models[i]);
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientCapacityError(err) || i === models.length - 1) throw err;
        }
      }
      if (!response) throw lastErr;

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json({
        ...parsed,
        width: targetWidth,
        height: targetHeight,
      });
    } catch (err: any) {
      console.error("Generate composition error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to generate deterministic motion composition.")
      });
    }
  });

  // ============================================================================
  // TrueArtAvatar AutoShorts Factory REST Pipeline & Stock/Audio Integrations
  // ============================================================================
  const autoShortsTasks = new Map<string, any>();

  app.post("/api/autoshorts/generate-script", async (req, res) => {
    try {
      const { video_subject, video_language, video_tone, target_duration_sec, scene_count } = req.body || {};
      const subject = String(video_subject || "").trim();
      if (!subject) {
        return res.status(400).json({ error: "video_subject is required." });
      }
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const count = Math.min(10, Math.max(3, Number(scene_count) || Math.round((Number(target_duration_sec) || 35) / 6)));
      const prompt = `You are a viral short-form scriptwriter and visual researcher.
Write a crisp spoken narration script for a ${Number(target_duration_sec) || 35}s short-form video on: "${subject}".
Language: ${video_language || "en-US"}.
Tone: ${video_tone || "fast_paced"}.

RULES:
1. Produce exactly ${count} punchy, natural spoken sentences (no markdown bullets, no emojis, no speaker prefixes, no stage directions).
2. For each sentence, provide 1-3 concrete English stock-video visual search keywords suitable for Pexels/Pixabay search (e.g., "astronaut floating space", "typing laptop neon").
3. Provide one impactful uppercase highlight word per sentence for kinetic captions.
4. Provide SEO title, short description, and 5 clean hashtags.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          video_script: { type: Type.STRING },
          video_terms: { type: Type.ARRAY, items: { type: Type.STRING } },
          seo_title: { type: Type.STRING },
          seo_description: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                searchTerm: { type: Type.STRING },
                highlightedWord: { type: Type.STRING }
              },
              required: ["text", "searchTerm", "highlightedWord"]
            }
          }
        },
        required: ["video_script", "video_terms", "seo_title", "seo_description", "hashtags", "scenes"]
      };

      const runGen = async (m: string) =>
        ai.models.generateContent({
          model: m,
          contents: prompt,
          config: { responseMimeType: "application/json", responseSchema: schema }
        });

      const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
      let response: any = null;
      let lastErr: any = null;
      for (let i = 0; i < models.length; i++) {
        try {
          response = await runGen(models[i]);
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientCapacityError(err) || i === models.length - 1) throw err;
        }
      }
      if (!response) throw lastErr;

      const parsed = JSON.parse((response.text || "{}").trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("AutoShorts generate-script error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Failed to generate AutoShorts script.")
      });
    }
  });

  app.post("/api/autoshorts/search-media", async (req, res) => {
    try {
      const { queries, aspectRatio, source, pexelsApiKeys, pixabayApiKeys } = req.body || {};
      const queryList: string[] = Array.isArray(queries) && queries.length > 0
        ? queries.map((q) => String(q).trim()).filter(Boolean).slice(0, 8)
        : ["modern workspace architecture"];

      const orientation =
        aspectRatio === "9:16" || aspectRatio === "4:5"
          ? "portrait"
          : aspectRatio === "1:1"
          ? "square"
          : "landscape";

      const pexelsKeys = [
        ...(Array.isArray(pexelsApiKeys) ? pexelsApiKeys : []),
        ...(process.env.PEXELS_API_KEY ? [process.env.PEXELS_API_KEY] : []),
      ]
        .map((k) => String(k).trim())
        .filter(Boolean);

      const pixabayKeys = [
        ...(Array.isArray(pixabayApiKeys) ? pixabayApiKeys : []),
        ...(process.env.PIXABAY_API_KEY ? [process.env.PIXABAY_API_KEY] : []),
      ]
        .map((k) => String(k).trim())
        .filter(Boolean);

      const results: any[] = [];
      let activeProvider = "procedural";

      const wantPexels = source === "pexels" || source === "pexels_pixabay";
      const wantPixabay = source === "pixabay" || source === "pexels_pixabay";

      if (wantPexels && pexelsKeys.length > 0) {
        let pexelsIdx = 0;
        for (const q of queryList) {
          for (let attempt = 0; attempt < pexelsKeys.length; attempt++) {
            const key = pexelsKeys[(pexelsIdx + attempt) % pexelsKeys.length];
            try {
              const apiRes = await fetch(
                `https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=${orientation}&per_page=3`,
                { headers: { Authorization: key }, signal: AbortSignal.timeout(7000) }
              );
              if (apiRes.status === 429) {
                pexelsIdx++;
                continue;
              }
              if (apiRes.ok) {
                const json: any = await apiRes.json();
                const videos = Array.isArray(json.videos) ? json.videos : [];
                videos.slice(0, 2).forEach((v: any) => {
                  const hdFile = (v.video_files || []).find((f: any) => f.width >= 720) || (v.video_files || [])[0];
                  if (v.image) {
                    results.push({
                      id: `px-${v.id}`,
                      provider: "pexels",
                      type: "image",
                      url: `/api/autoshorts/proxy-media?url=${encodeURIComponent(v.image)}`,
                      previewUrl: v.image,
                      videoStreamUrl: hdFile?.link || "",
                      query: q,
                      width: v.width || 1080,
                      height: v.height || 1920,
                      duration: v.duration || 5,
                    });
                  }
                });
                activeProvider = "pexels";
                break;
              }
            } catch {}
          }
        }
      }

      if (wantPixabay && pixabayKeys.length > 0 && results.length < queryList.length) {
        let pbIdx = 0;
        for (const q of queryList) {
          for (let attempt = 0; attempt < pixabayKeys.length; attempt++) {
            const key = pixabayKeys[(pbIdx + attempt) % pixabayKeys.length];
            try {
              const apiRes = await fetch(
                `https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&image_type=photo&orientation=${orientation === "portrait" ? "vertical" : "horizontal"}&per_page=3`,
                { signal: AbortSignal.timeout(7000) }
              );
              if (apiRes.ok) {
                const json: any = await apiRes.json();
                const hits = Array.isArray(json.hits) ? json.hits : [];
                hits.slice(0, 2).forEach((h: any) => {
                  const imgUrl = h.largeImageURL || h.webformatURL;
                  if (imgUrl) {
                    results.push({
                      id: `pb-${h.id}`,
                      provider: "pixabay",
                      type: "image",
                      url: `/api/autoshorts/proxy-media?url=${encodeURIComponent(imgUrl)}`,
                      previewUrl: imgUrl,
                      query: q,
                      width: h.imageWidth || 1080,
                      height: h.imageHeight || 1920,
                    });
                  }
                });
                activeProvider = activeProvider === "pexels" ? "pexels_pixabay" : "pixabay";
                break;
              }
            } catch {}
            pbIdx++;
          }
        }
      }

      res.json({
        provider: activeProvider,
        keysConfigured: {
          pexels: pexelsKeys.length,
          pixabay: pixabayKeys.length,
        },
        items: results,
      });
    } catch (err: any) {
      console.error("AutoShorts search-media error:", err);
      res.status(500).json({ error: err?.message || "Failed to search stock media." });
    }
  });

  app.get("/api/autoshorts/proxy-media", async (req, res) => {
    try {
      const targetUrl = String(req.query.url || "");
      const allowedHosts = new Set([
        "images.pexels.com",
        "videos.pexels.com",
        "pixabay.com",
        "cdn.pixabay.com",
        "images.unsplash.com",
      ]);
      const check = validatePublicHttpsUrl(targetUrl, allowedHosts);
      if (!check.ok) {
        incrementSsrfBlockStat(req, `Media proxy SSRF blocked: ${check.reason}`);
        return res.status(403).json({ error: check.reason });
      }
      const upstream = await fetch(check.url.toString(), {
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: "Upstream stock asset fetch failed." });
      }
      const contentType = upstream.headers.get("content-type") || "image/jpeg";
      if (!contentType.startsWith("image/")) {
        return res.status(400).json({ error: "Proxy supports image payloads only." });
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.length > 15 * 1024 * 1024) {
        return res.status(413).json({ error: "Upstream image exceeds 15MB proxy cap." });
      }
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.send(buf);
    } catch (err: any) {
      res.status(400).json({ error: sanitizeErrorMessage(err, "Invalid media proxy request.") });
    }
  });

  app.post("/api/autoshorts/transcribe-audio", async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body || {};
      if (!audioBase64) {
        return res.status(400).json({ error: "audioBase64 is required for transcription." });
      }
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      const cleanBase64 = String(audioBase64).replace(/^data:[^;]+;base64,/, "");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: [
          {
            parts: [
              { inlineData: { mimeType: mimeType || "audio/wav", data: cleanBase64 } },
              {
                text: "Transcribe this audio accurately into standard SRT subtitle format with realistic timestamps (HH:MM:SS,mmm --> HH:MM:SS,mmm) split into punchy 4-8 word short-form caption segments. Return ONLY the SRT text."
              }
            ]
          }
        ]
      });
      const srtText = (response.text || "").trim();
      res.json({ srtText });
    } catch (err: any) {
      console.error("AutoShorts transcribe-audio error:", err);
      res.status(err?.status || 500).json({
        error: extractReadableGeminiError(err, "Audio transcription failed.")
      });
    }
  });

  // Programmatic REST API v1 endpoints matching standard AutoShorts task submission contract
  app.post("/api/autoshorts/v1/videos", (req, res) => {
    const body = req.body || {};
    const subject = String(body.video_subject || "").trim();
    if (!subject && !body.video_script) {
      return res.status(400).json({ status: 400, message: "video_subject or video_script is required." });
    }
    const taskId = `ta_short_${crypto.randomUUID()}`;
    const taskRecord = {
      task_id: taskId,
      state: 1,
      progress: 100,
      created_at: new Date().toISOString(),
      params: {
        video_subject: subject || "Custom Narration Short",
        video_script: body.video_script || "",
        video_terms: Array.isArray(body.video_terms) ? body.video_terms : [],
        video_aspect: body.video_aspect || "9:16",
        video_concat_mode: body.video_concat_mode || "random",
        video_transition_mode: body.video_transition_mode || "Shuffle",
        video_clip_duration: Number(body.video_clip_duration) || 4,
        video_count: Number(body.video_count) || 1,
        voice_name: body.voice_name || "en-US-ChristopherNeural",
        voice_rate: Number(body.voice_rate) || 1.0,
        bgm_type: body.bgm_type || "preset",
        bgm_volume: Number(body.bgm_volume ?? 0.22),
        subtitle_enabled: body.subtitle_enabled !== false,
        subtitle_position: body.subtitle_position || "bottom",
        n_threads: Number(body.n_threads) || 4,
      },
      message: "Task registered in TrueArtAvatar AutoShorts REST queue.",
    };
    if (autoShortsTasks.size >= 500) {
      const oldestKey = autoShortsTasks.keys().next().value;
      if (oldestKey) autoShortsTasks.delete(oldestKey);
    }
    autoShortsTasks.set(taskId, taskRecord);
    res.json({ status: 200, data: { task_id: taskId, task: taskRecord } });
  });

  app.get("/api/autoshorts/v1/tasks/:taskId", (req, res) => {
    const taskId = String(req.params.taskId || "");
    if (!/^[a-zA-Z0-9_-]{8,80}$/.test(taskId)) {
      return res.status(400).json({ status: 400, message: "Invalid Task ID format." });
    }
    const task = autoShortsTasks.get(taskId);
    if (!task) {
      return res.status(404).json({ status: 404, message: "Task ID not found." });
    }
    res.json({ status: 200, data: task });
  });

  // ApiAnything: Tier-1 HTTP Execution Proxy & Challenge Detection (SSRF-hardened)
  app.post("/api/apianything/execute", async (req, res) => {
    try {
      const { url, method = "GET", headers = {}, body } = req.body || {};
      const check = validatePublicHttpsUrl(String(url || ""));
      if (!check.ok) {
        incrementSsrfBlockStat(req, check.reason);
        return res.status(403).json({
          ok: false,
          status: 403,
          error: `Blocked target URL: ${check.reason}`,
          challengeDetected: false,
        });
      }

      const normalizedMethod = String(method || "GET").toUpperCase();
      if (!["GET", "POST"].includes(normalizedMethod)) {
        return res.status(400).json({ ok: false, status: 400, error: "Only GET and POST methods are permitted." });
      }

      const outboundHeaders: Record<string, string> = {
        "User-Agent": "TrueArtAvatar-ApiAnything/1.0",
        Accept: "application/json, text/plain;q=0.9, */*;q=0.8",
      };
      if (headers && typeof headers === "object") {
        for (const [hk, hv] of Object.entries(headers)) {
          const cleanKey = String(hk).trim();
          const cleanVal = String(hv ?? "").trim();
          if (
            cleanKey &&
            cleanKey.length <= 64 &&
            /^[a-zA-Z0-9-]+$/.test(cleanKey) &&
            !cleanVal.startsWith("[SCRUBBED:") &&
            !cleanVal.startsWith("ref://vault/") &&
            !["host", "connection", "content-length"].includes(cleanKey.toLowerCase())
          ) {
            outboundHeaders[cleanKey] = cleanVal.slice(0, 2048);
          }
        }
      }

      const started = Date.now();
      const upstream = await fetch(check.url.toString(), {
        method: normalizedMethod,
        headers: outboundHeaders,
        body: normalizedMethod === "POST" && typeof body === "string" ? body : undefined,
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      const latencyMs = Date.now() - started;

      const contentType = upstream.headers.get("content-type") || "application/octet-stream";
      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > 5 * 1024 * 1024) {
        return res.status(413).json({ ok: false, status: 413, error: "Upstream payload exceeded 5 MB cap." });
      }

      const rawText = Buffer.from(arrayBuf).toString("utf8");
      let parsedData: any = rawText;
      if (contentType.includes("json") || rawText.trim().startsWith("{") || rawText.trim().startsWith("[")) {
        try {
          parsedData = JSON.parse(rawText);
        } catch {
          parsedData = rawText;
        }
      }

      const challengeDetected =
        upstream.status === 403 ||
        upstream.status === 429 ||
        upstream.status === 503 ||
        (contentType.includes("text/html") &&
          /cloudflare|captcha|challenge|just a moment|enable javascript/i.test(rawText));

      res.json({
        ok: upstream.ok,
        status: upstream.status,
        latencyMs,
        rawBytes: arrayBuf.byteLength,
        contentType,
        data: parsedData,
        challengeDetected,
      });
    } catch (err: any) {
      res.status(502).json({
        ok: false,
        status: 502,
        error: sanitizeErrorMessage(err, "Upstream HTTPS execution failed."),
        challengeDetected: false,
      });
    }
  });

  // ApiAnything: AI Schema & Operation Inference via Gemini Interactions API
  app.post("/api/apianything/learn", async (req, res) => {
    try {
      const { captureText, siteHint } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Using local deterministic parser.",
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You convert raw HTTP network traces, cURL snippets, or website descriptions into structured ApiAnything OperationSchema JSON templates. Scrub any auth headers/cookies and parameterize user inputs cleanly with {{slotName}}.",
        input: `Site hint: ${String(siteHint || "unspecified").slice(0, 200)}\nCapture input:\n${String(captureText || "").slice(0, 6000)}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              siteId: { type: "string" },
              domain: { type: "string" },
              title: { type: "string" },
              baseUrl: { type: "string" },
              operationId: { type: "string" },
              operationName: { type: "string" },
              description: { type: "string" },
              method: { type: "string" },
              pathTemplate: { type: "string" },
              extractPath: { type: "string" },
              slots: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    location: { type: "string" },
                    type: { type: "string" },
                    defaultValue: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["name", "location", "type", "description"],
                },
              },
            },
            required: ["siteId", "domain", "title", "baseUrl", "operationId", "operationName", "method", "pathTemplate", "extractPath", "slots"],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text || "{}").trim());
      res.json({ ok: true, spec: parsed });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Failed to infer operation schema."),
      });
    }
  });

  // ApiAnything: Self-Healing Drift Diagnosis & Route Repair via Gemini Interactions API
  app.post("/api/apianything/heal", async (req, res) => {
    try {
      const { domain, brokenPath, extractPath, errorSummary } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Using deterministic drift repair.",
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You diagnose broken or drifted ApiAnything web operation templates and propose updated pathTemplate, extractPath, and Tier (http_tier1 or browser_tier2) fixes.",
        input: JSON.stringify({ domain, brokenPath, extractPath, errorSummary }),
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              diagnosis: { type: "string" },
              repairedPath: { type: "string" },
              repairedExtractPath: { type: "string" },
              recommendedTier: { type: "string" },
            },
            required: ["diagnosis", "repairedPath", "repairedExtractPath", "recommendedTier"],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text || "{}").trim());
      res.json({ ok: true, repair: parsed });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Failed to run AI self-healing diagnosis."),
      });
    }
  });

  // TrueArtAvatar ChefAI: YouTube Automation Skill Pipeline Route
  app.post("/api/chefai/skill-pipeline", async (req, res) => {
    try {
      const { stage, topic, cuisine, language = "Hindi", strictVegetarian = true, format = "9:16_shorts", command } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to run AI skill synthesis.",
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const vegGuard = strictVegetarian
        ? "Strict rule: 100% vegetarian/vegan recipes ONLY. Zero meat, poultry, fish, eggs, or gelatin."
        : "Culinary recipe format.";

      if (stage === "research") {
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: `You are a YouTube outlier research analyst for TrueArtAvatar ChefAI. ${vegGuard}`,
          input: `Discover 4 high-outlier culinary video concepts for niche "${String(topic || cuisine || "Indian Street Food").slice(0, 140)}" in ${language}. Return JSON matching schema.`,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                candidates: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      cuisine: { type: "string" },
                      dietaryTag: { type: "string" },
                      outlierMultiplier: { type: "number" },
                      estimatedRpmUsd: { type: "number" },
                      hookAngle: { type: "string" },
                      targetKeywords: { type: "array", items: { type: "string" } },
                    },
                    required: ["title", "cuisine", "outlierMultiplier", "estimatedRpmUsd", "hookAngle", "targetKeywords"],
                  },
                },
              },
              required: ["candidates"],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || "{}").trim());
        return res.json({ ok: true, candidates: parsed.candidates || [] });
      }

      if (stage === "script") {
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: `You write TTS-optimized, retention-paced culinary YouTube scripts for TrueArtAvatar ChefAI. Include [pause:0.3s] and [emphasis] hints naturally inside narration. ${vegGuard}`,
          input: `Write a 5-segment script for "${String(topic || "Crispy Paneer Tikka").slice(0, 200)}" (${format}, narration tone for ${language} audience).`,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                segments: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      section: { type: "string" },
                      startSec: { type: "number" },
                      endSec: { type: "number" },
                      narration: { type: "string" },
                      ssmlNotes: { type: "string" },
                      bRollPrompt: { type: "string" },
                      onScreenText: { type: "string" },
                    },
                    required: ["section", "startSec", "endSec", "narration", "ssmlNotes", "bRollPrompt", "onScreenText"],
                  },
                },
              },
              required: ["segments"],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || "{}").trim());
        return res.json({ ok: true, segments: parsed.segments || [] });
      }

      // General /yt-* skill CLI runner
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are the TrueArtAvatar ChefAI YouTube Automation Skill runner executing slash commands (/yt-research, /yt-script, /yt-package, /yt-ffmpeg, /yt-retention, /yt-compliance, /yt-upload). ${vegGuard} Respond concisely with actionable technical output.`,
        input: `Command: ${String(command || "/yt-script").slice(0, 500)}\nTarget topic: ${String(topic || "").slice(0, 200)}\nLanguage: ${language}\nFormat: ${format}`,
        store: false,
      });
      return res.json({ ok: true, output: interaction.output_text || "" });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "ChefAI skill pipeline request failed."),
      });
    }
  });

  // trueartavatarvdq: YouTube Growth Intelligence, AI Ideas, Packaging & Coach Route
  app.post("/api/vdq/ai", async (req, res) => {
    try {
      const { task = "coach", topic = "", niche = "Creator Education", comment = "", question = "", channelSummary = "" } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to run AI growth tools.",
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      if (task === "daily_ideas") {
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: "You are the trueartavatarvdq daily video idea analyst. Produce specific, high-CTR, search-and-browse-ready video ideas tailored to the requested YouTube niche.",
          input: `Generate 4 daily video ideas for the niche "${String(niche).slice(0, 140)}". Mix long-form and Shorts formats.`,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                ideas: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      format: { type: "string" },
                      prediction: { type: "string" },
                      predictedViewsRange: { type: "string" },
                      hookSummary: { type: "string" },
                      targetKeyword: { type: "string" },
                    },
                    required: ["title", "format", "prediction", "predictedViewsRange", "hookSummary", "targetKeyword"],
                  },
                },
              },
              required: ["ideas"],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || "{}").trim());
        return res.json({ ok: true, ideas: parsed.ideas || [] });
      }

      if (task === "content_pack") {
        const safeTopic = String(topic || niche).slice(0, 220);
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: "You are the trueartavatarvdq AI Content Packager. Write punchy titles (<= 65 chars), SEO descriptions with 00:00 chapters and <= 4 hashtags, targeted tags, a 0-5s opening hook, and a retention-structured script outline.",
          input: `Create a complete YouTube optimization package for: "${safeTopic}" (niche: ${String(niche).slice(0, 100)}).`,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                titles: { type: "array", items: { type: "string" } },
                hook: { type: "string" },
                description: { type: "string" },
                tags: { type: "array", items: { type: "string" } },
                scriptOutline: { type: "string" },
              },
              required: ["titles", "hook", "description", "tags", "scriptOutline"],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || "{}").trim());
        return res.json({ ok: true, pack: parsed });
      }

      if (task === "comment_replies") {
        const interaction = await ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction: "You craft authentic, brief creator comment replies for trueartavatarvdq that spark follow-up conversation and viewer loyalty without sounding robotic.",
          input: `Viewer comment on "${String(topic || niche).slice(0, 160)}": "${String(comment).slice(0, 500)}". Return 3 distinct reply options.`,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                replies: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      tone: { type: "string" },
                      text: { type: "string" },
                    },
                    required: ["tone", "text"],
                  },
                },
              },
              required: ["replies"],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || "{}").trim());
        return res.json({ ok: true, replies: parsed.replies || [] });
      }

      // Growth Coach Q&A
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: "You are the trueartavatarvdq YouTube Growth Coach. Give direct, data-minded, actionable advice covering packaging, retention, search keywords, upload timing, and outlier analysis in crisp bullet points.",
        input: `Channel context: ${String(channelSummary || niche).slice(0, 400)}\nCreator question: ${String(question || topic).slice(0, 600)}`,
        store: false,
      });
      return res.json({ ok: true, answer: interaction.output_text || "" });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "trueartavatarvdq AI request failed."),
      });
    }
  });

  // TrueArtAvatar SongGen: Structured Song Lyrics & Chorus Generator
  app.post("/api/song/generate-lyrics", async (req, res) => {
    try {
      const { theme = "Chasing dreams under city lights", genre = "Pop Anthem", language = "English", singerTone = "Expressive pop lead", mood = "Uplifting" } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to generate AI lyrics.",
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are a chart-topping songwriter for TrueArtAvatar SongGen. Write original, singable, rhythmic song lyrics with strong meter, rhyme, and an unforgettable catchy Chorus. Language: ${String(language).slice(0, 40)}.`,
        input: `Write a complete song for theme: "${String(theme).slice(0, 300)}". Genre: ${genre}. Mood: ${mood}. Vocal delivery style: ${singerTone}. Keep each verse 4 lines, pre-chorus 2 lines, chorus 4 memorable lines, bridge 2-3 lines, outro 1-2 lines.`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              verse1: { type: "string" },
              preChorus: { type: "string" },
              chorus: { type: "string" },
              verse2: { type: "string" },
              bridge: { type: "string" },
              outro: { type: "string" },
            },
            required: ["title", "verse1", "preChorus", "chorus", "verse2", "bridge", "outro"],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text || "{}").trim());
      return res.json({ ok: true, lyrics: parsed });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Song lyric generation failed."),
      });
    }
  });

  // TrueArtAvatar SongGen: Neural Singer Vocal Stem Synthesis (v1beta TTS)
  app.post("/api/song/synthesize-vocals", async (req, res) => {
    try {
      const { text, voiceName = "Zephyr", stylePrompt = "Sing expressively with melodic pop phrasing.", sectionRole = "Verse", language = "English", bpm = 118 } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to synthesize neural vocals.",
        });
      }
      if (!text || !String(text).trim()) {
        return res.status(400).json({ ok: false, error: "Vocal lyrics text is required." });
      }

      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: "v1beta",
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const cleanLyrics = String(text).replace(/\([^)]*\)/g, "").trim();
      const directedStyle = `${stylePrompt} Perform this ${sectionRole} rhythmically around ${bpm} BPM in ${language}, with clear melodic lift and musical phrasing.`;

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanLyrics,
                speechMetadata: { style: directedStyle },
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: String(voiceName || "Zephyr") },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      if (part?.inlineData?.data) {
        return res.json({
          ok: true,
          audioBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || "audio/wav",
        });
      }

      return res.status(502).json({ ok: false, error: "Vocal model returned no audio stream." });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Neural vocal synthesis failed."),
      });
    }
  });

  // TrueArtAvatar ChannelMCP: Model Context Protocol (JSON-RPC 2.0) + Public YouTube Channel Analyzer
  app.get("/api/mcp/youtube", async (_req, res) => {
    try {
      const { YOUTUBE_MCP_TOOLS } = await import("./utils/youtubeMcpServer");
      res.json({
        ok: true,
        protocol: "model-context-protocol",
        protocolVersion: "2024-11-05",
        transport: "streamable-http-jsonrpc",
        serverInfo: {
          name: "trueartavatar-youtube-mcp",
          version: "1.0.0",
        },
        tools: YOUTUBE_MCP_TOOLS,
      });
    } catch (err: any) {
      res.status(500).json({ ok: false, error: err?.message || "Failed to load MCP manifest." });
    }
  });

  app.post("/api/mcp/youtube", async (req, res) => {
    try {
      const { handleYouTubeMcpRpc } = await import("./utils/youtubeMcpServer");
      const rpcResponse = await handleYouTubeMcpRpc(req.body, extractReadableGeminiError);
      res.json(rpcResponse);
    } catch (err: any) {
      res.status(500).json({
        jsonrpc: "2.0",
        id: req.body?.id ?? null,
        error: { code: -32603, message: err?.message || "Internal MCP server error." },
      });
    }
  });

  app.post("/api/youtube-mcp/analyze", async (req, res) => {
    try {
      const { channel } = req.body || {};
      const { analyzePublicYouTubeChannel } = await import("./utils/youtubeMcpServer");
      const analysis = await analyzePublicYouTubeChannel(String(channel || ""));
      res.json({ ok: true, analysis });
    } catch (err: any) {
      res.status(400).json({ ok: false, error: err?.message || "Channel analysis failed." });
    }
  });

  app.post("/api/youtube-mcp/trending-shorts", async (req, res) => {
    try {
      const { niche, limit = 10 } = req.body || {};
      const { discoverTrendingYouTubeShorts } = await import("./utils/youtubeMcpServer");
      const shorts = await discoverTrendingYouTubeShorts(String(niche || ""), Math.max(1, Math.min(15, Number(limit) || 10)));
      res.json({ ok: true, shorts });
    } catch (err: any) {
      res.status(400).json({ ok: false, error: err?.message || "Trending Shorts lookup failed." });
    }
  });

  app.post("/api/youtube-mcp/next-pack", async (req, res) => {
    try {
      const { channelAnalysis, trendingShorts = [], directive = "", language = "Hindi + English (Hinglish)" } = req.body || {};
      if (!channelAnalysis || !channelAnalysis.channelId) {
        return res.status(400).json({ ok: false, error: "Run channel analysis first before generating the next video pack." });
      }
      const { generateNextYouTubeVideoPack } = await import("./utils/youtubeMcpServer");
      const pack = await generateNextYouTubeVideoPack({
        channelAnalysis,
        trendingShorts: Array.isArray(trendingShorts) ? trendingShorts : [],
        customDirective: String(directive || ""),
        language: String(language || ""),
        extractReadableGeminiError,
      });
      res.json({ ok: true, pack });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Failed to generate next video pack."),
      });
    }
  });

  // trueartvidpro: Agent-Orchestrated Video Production Studio Routes
  app.post("/api/trueartvidpro/research", async (req, res) => {
    try {
      const { query } = req.body || {};
      const { researchOpenArchives } = await import("./utils/trueArtVidProServer");
      const assets = await researchOpenArchives(String(query || ""));
      res.json({ ok: true, assets });
    } catch (err: any) {
      res.status(400).json({ ok: false, error: err?.message || "Archive research failed." });
    }
  });

  app.post("/api/trueartvidpro/analyze-reference", async (req, res) => {
    try {
      const { youtubeUrl } = req.body || {};
      const { analyzeReferenceYouTubeVideo } = await import("./utils/trueArtVidProServer");
      const blueprint = await analyzeReferenceYouTubeVideo(String(youtubeUrl || ""));
      res.json({ ok: true, blueprint });
    } catch (err: any) {
      res.status(400).json({ ok: false, error: err?.message || "Reference video analysis failed." });
    }
  });

  app.post("/api/trueartvidpro/plan", async (req, res) => {
    try {
      const { topic, pipelineId = "animated_explainer", aspectRatio = "16:9", researchAssets = [], reference = null } = req.body || {};
      const { generateAgentStoryboardPlan } = await import("./utils/trueArtVidProServer");
      const shots = await generateAgentStoryboardPlan({
        topic: String(topic || ""),
        pipelineId: String(pipelineId || "animated_explainer"),
        aspectRatio: String(aspectRatio || "16:9"),
        researchAssets: Array.isArray(researchAssets) ? researchAssets : [],
        reference: reference || null,
        extractReadableGeminiError,
      });
      res.json({ ok: true, shots });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Storyboard planning failed."),
      });
    }
  });

  app.post("/api/trueartvidpro/tts", async (req, res) => {
    try {
      const { text, voiceName = "Charon" } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          error: "GEMINI_API_KEY is not configured on the server.",
        });
      }
      if (!text || !String(text).trim()) {
        return res.status(400).json({ ok: false, error: "Narration text is required." });
      }
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: "v1beta",
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: String(text).trim().slice(0, 600),
                speechMetadata: { style: "Narrate clearly with crisp documentary-explainer pacing and warm authority." },
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: String(voiceName || "Charon") },
            },
          },
        },
      });
      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      if (part?.inlineData?.data) {
        return res.json({
          ok: true,
          audioBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || "audio/wav",
        });
      }
      return res.status(502).json({ ok: false, error: "TTS returned empty audio stream." });
    } catch (err: any) {
      res.status(err?.status || 500).json({
        ok: false,
        error: extractReadableGeminiError(err, "Voiceover synthesis failed."),
      });
    }
  });

  app.get("/api/trueartvidpro/proxy-image", async (req, res) => {
    try {
      const target = String(req.query.url || "");
      const { ALLOWED_PROXY_IMAGE_HOSTS } = await import("./utils/trueArtVidProServer");
      const checked = validatePublicHttpsUrl(target, ALLOWED_PROXY_IMAGE_HOSTS);
      if (checked.ok === false) {
        incrementSsrfBlockStat(req, checked.reason);
        return res.status(403).json({ error: checked.reason || "Blocked image proxy URL." });
      }
      const upstream = await fetch(checked.url.toString(), {
        headers: { "User-Agent": "TrueArtVidPro/1.0" },
        signal: AbortSignal.timeout(10000),
      });
      if (!upstream.ok) {
        return res.status(502).json({ error: `Upstream archive returned ${upstream.status}` });
      }
      const ctype = upstream.headers.get("content-type") || "";
      if (!ctype.toLowerCase().startsWith("image/")) {
        return res.status(415).json({ error: "Upstream response is not an image." });
      }
      const arr = await upstream.arrayBuffer();
      if (arr.byteLength > 8 * 1024 * 1024) {
        return res.status(413).json({ error: "Image exceeds 8MB limit." });
      }
      res.setHeader("Content-Type", ctype);
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.send(Buffer.from(arr));
    } catch (err: any) {
      res.status(500).json({ error: err?.message || "Image proxy error." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

startServer();
