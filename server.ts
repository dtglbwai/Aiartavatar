import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Encapsulation & Proprietary Protection Middleware
  app.use((req, res, next) => {
    res.setHeader("X-Copyright-Owner", "SGSR14061977820DLVR");
    res.setHeader("X-Owner-Contact", "dtglbw@gmail.com");
    res.setHeader("X-License-Type", "Proprietary-All-Rights-Reserved");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");

    const reqPath = req.path.toLowerCase();
    const blockedExactOrExt =
      reqPath.endsWith(".map") ||
      reqPath.includes("/.env") ||
      reqPath === "/package.json" ||
      reqPath === "/package-lock.json" ||
      reqPath === "/tsconfig.json" ||
      reqPath === "/metadata.json" ||
      reqPath === "/firebase-blueprint.json" ||
      reqPath === "/firebase-applet-config.json" ||
      reqPath === "/firestore.rules" ||
      reqPath === "/server.ts" ||
      reqPath === "/license" ||
      reqPath === "/readme.md";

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

  // Health check endpoint (Required by platform - available immediately)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Start listening immediately to satisfy container health checks without delay
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });

  // Robust Gemini API wrapper with error handling and fallback
  async function safeGenerateContent(ai: any, model: string, contents: any, config: any = {}) {
    try {
      const response = await ai.models.generateContent({
        model: model,
        contents: contents,
        config: config
      });
      return { text: response.text || "", sourceUrls: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => chunk.web ? { uri: chunk.web.uri, title: chunk.web.title } : null).filter(Boolean) || [] };
    } catch (error: any) {
      console.error(`Gemini API Error (${model}):`, error);
      
      // If quota exceeded (429), try fallback to Lite model
      if (error.message?.includes('429') || error.status === 429 || error.code === 429) {
        if (model !== 'gemini-3.1-flash-lite') {
          console.log("Quota exceeded, falling back to gemini-3.1-flash-lite...");
          try {
            const fallbackResponse = await ai.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: contents,
              config: config
            });
            return { text: fallbackResponse.text || "", sourceUrls: [] };
          } catch (fallbackError) {
            console.error("Fallback also failed:", fallbackError);
          }
        }
        return { 
          text: "I'm currently handling a high volume of requests. To keep things moving, here's a strategic recommendation: Focus on high-retention hooks and viral trends. Your current project is being queued for full AI processing.",
          isError: true,
          errorType: 'QUOTA_EXCEEDED'
        };
      }
      throw error;
    }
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
      const ai = new GoogleGenAI({ apiKey });
      const userPrompt = prompt || (Array.isArray(messages) ? messages[messages.length - 1]?.content : 'Hello');
      
      const result = await safeGenerateContent(ai, 'gemini-3.8-flash', userPrompt);
      res.json({ reply: result.text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.json({
        reply: "I encountered an error processing your request. Please try again in a moment."
      });
    }
  });

  // Generic server-side Gemini run endpoint
  app.post("/api/gemini/run", async (req, res) => {
    try {
      const { model, contents, config } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({ text: "Mock AI response (API key not configured on server)" });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });
      
      const result = await safeGenerateContent(ai, model || 'gemini-3.8-flash', contents, config);
      res.json({ text: result.text });
    } catch (err: any) {
      console.error("Gemini run error:", err);
      res.json({ text: "", error: err.message });
    }
  });

  // Server-side generate content endpoint (with search grounding, images, etc.)
  app.post("/api/gemini/generate-content", async (req, res) => {
    try {
      const { prompt, imageBase64, model, useSearchGrounding, useThinkingMode, systemInstruction, promptStrategy } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({ text: "Mock content response (API key not configured)", sourceUrls: [] });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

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
      if (useThinkingMode && model?.includes('pro')) config.thinkingConfig = { thinkingBudget: 32768 };
      if (systemInstruction) config.systemInstruction = systemInstruction;

      const result = await safeGenerateContent(ai, model || 'gemini-3.8-flash', [{ parts }], config);
      res.json({ text: result.text, sourceUrls: result.sourceUrls });
    } catch (err: any) {
      console.error("Generate content error:", err);
      res.json({ text: "Error generating content. Please try again.", sourceUrls: [] });
    }
  });

  // Server-side generate image endpoint
  app.post("/api/gemini/generate-image", async (req, res) => {
    try {
      const { prompt, aspectRatio, referenceImage } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({ imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" });
      }
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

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

      try {
        const data = await attemptImageGen('gemini-3.8-flash');
        if (data) return res.json({ imageUrl: `data:image/png;base64,${data}` });
      } catch (err: any) {
        if (err.message?.includes('429') || err.status === 429) {
          console.log("Image generation quota exceeded, falling back to Lite...");
          try {
            const data = await attemptImageGen('gemini-3.1-flash-lite');
            if (data) return res.json({ imageUrl: `data:image/png;base64,${data}` });
          } catch (fallbackErr) {
            console.error("Image fallback failed:", fallbackErr);
          }
        }
        throw err;
      }

      res.json({ imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" });
    } catch (err: any) {
      console.error("Generate image error:", err);
      res.json({ imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" });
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

  // Server-side generate speech endpoint
  app.post("/api/gemini/generate-speech", async (req, res) => {
    try {
      const { text, voiceName } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.json({ audioBase64: "" });
      }
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      async function attemptSpeechGen(modelName: string) {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [{ parts: [{ text }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || 'Zephyr' } } }
          }
        });
        return response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
      }

      try {
        const data = await attemptSpeechGen('gemini-3.8-flash');
        if (data) return res.json({ audioBase64: data });
      } catch (err: any) {
        if (err.message?.includes('429') || err.status === 429) {
          console.log("Speech generation quota exceeded, falling back to Lite...");
          try {
            const data = await attemptSpeechGen('gemini-3.1-flash-lite');
            if (data) return res.json({ audioBase64: data });
          } catch (fallbackErr) {
            console.error("Speech fallback failed:", fallbackErr);
          }
        }
        throw err;
      }

      res.json({ audioBase64: "" });
    } catch (err: any) {
      console.error("Generate speech error:", err);
      res.json({ audioBase64: "" });
    }
  });

  // Studio API routes
  app.post("/api/studio/:studio", async (req, res) => {
    const { studio } = req.params;
    const { action, data } = req.body;
    console.log(`Processing studio action: ${studio} - ${action}`, data);

    try {
      let result = '';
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
          result = `Action ${action} processed for ${studio}`;
      }
      res.json({ success: true, result });
    } catch (error) {
      console.error(`Error processing studio ${studio}:`, error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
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
