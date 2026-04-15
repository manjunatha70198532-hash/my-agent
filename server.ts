import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";
import Groq from "groq-sdk";
import net from "net";

// ============================================================================
// CONFIGURATION
// ============================================================================

// Load environment variables (prioritize .env.local over .env)
dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Port fallback sequence
const PORT_SEQUENCE = [5000, 5001, 5002, 3000];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if a port is available
 */
function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, "0.0.0.0", () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

/**
 * Find the first available port from the sequence
 */
async function findAvailablePort(): Promise<number> {
  for (const port of PORT_SEQUENCE) {
    const available = await isPortAvailable(port);
    if (available) {
      return port;
    }
    console.log(`⚠️  Port ${port} is busy, trying next...`);
  }
  // If all predefined ports are busy, use random available port
  return 0; // 0 means OS will assign a random available port
}

/**
 * Generate fallback AI response when API is unavailable
 */
function getFallbackResponse(message: string): string {
  const responses = [
    "I'm your future self. Even without AI connection, I believe you can improve. Keep pushing forward! 💪",
    "Future Self here. The fact that you're trying to connect shows you're on the right path. Trust the process. 🚀",
    "Hey, it's you from the future. While I can't connect right now, remember: discipline beats motivation. Stay focused! ⏳",
    "Your future self speaking. Every small step counts. Don't wait for perfect conditions - start now! 🔥",
    "I'm you, 10 years ahead. The struggle you're facing now is building the strength you'll need tomorrow. Keep going! ✨"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

// ============================================================================
// SERVER SETUP
// ============================================================================

async function startServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // ============================================================================
  // API ROUTES
  // ============================================================================

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      apiConfigured: !!process.env.GROQ_API_KEY
    });
  });

  // Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, systemInstruction, mode } = req.body;

      // Validate message
      if (!message || typeof message !== "string") {
        return res.status(400).json({ 
          reply: "Please provide a valid message.",
          error: "Message is required" 
        });
      }

      // Check API key
      if (!process.env.GROQ_API_KEY) {
        console.warn("⚠️  GROQ_API_KEY not configured - using fallback response");
        return res.json({ 
          reply: getFallbackResponse(message),
          fallback: true,
          note: "AI API not configured. Using fallback response."
        });
      }

      // Initialize Groq client
      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

      // Build messages array
      const messages = [
        {
          role: "system",
          content: systemInstruction || 
            "You are the user's future self from 10 years ahead. Give motivational, wise, and realistic advice. Speak like a human mentor, not an AI."
        },
        ...(history || []).map((msg: any) => ({
          role: msg.role === 'model' ? 'assistant' : 'user',
          content: msg.parts?.[0]?.text || msg.content || ''
        })),
        { role: "user", content: message }
      ];

      // Call Groq API with current recommended model
      const completion = await groq.chat.completions.create({
        messages,
        model: "llama-3.3-70b-versatile", // Updated: llama3-70b-8192 is decommissioned
        temperature: 0.8,
        max_tokens: 1024,
      });

      const aiResponse = completion.choices[0]?.message?.content || "";

      if (!aiResponse) {
        throw new Error("Empty response from Groq API");
      }

      // Success response
      res.json({ reply: aiResponse });

    } catch (error: any) {
      console.error("❌ Chat API Error:", error.message);
      
      // Return fallback response instead of crashing
      res.json({ 
        reply: getFallbackResponse(req.body.message || ""),
        fallback: true,
        error: error.message || "AI service temporarily unavailable"
      });
    }
  });

  // ============================================================================
  // VITE MIDDLEWARE (DEV MODE)
  // ============================================================================

  if (process.env.NODE_ENV !== "production") {
    try {
      const vite = await createViteServer({
        server: { 
          middlewareMode: true,
          // Fix WebSocket port conflict by using dynamic port
          hmr: {
            port: 0, // OS assigns random port
          },
        },
        appType: "spa",
        clearScreen: false,
      });
      app.use(vite.middlewares);
    } catch (error: any) {
      console.error("⚠️  Vite server warning:", error.message);
    }
  } else {
    // Production mode - serve static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // ============================================================================
  // START SERVER WITH PORT FALLBACK
  // ============================================================================

  const finalPort = await findAvailablePort();
  
  const server = app.listen(finalPort, "0.0.0.0", () => {
    const actualPort = (server.address() as any)?.port || finalPort;
    console.log("");
    console.log("═".repeat(60));
    console.log("🚀 FUTURE SELF SERVER");
    console.log("═".repeat(60));
    console.log(`📡 Server running on: http://localhost:${actualPort}`);
    console.log(`🔑 Groq API: ${process.env.GROQ_API_KEY ? "✅ Loaded" : "⚠️  Not configured (using fallback)"}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`📖 Setup: Copy .env.example to .env.local and add your GROQ_API_KEY`);
    console.log("═".repeat(60));
    console.log("");
  });

  // Handle server errors gracefully
  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.error(`❌ Port ${finalPort} is in use. Please try a different port.`);
      console.error("💡 Tip: Close other applications or restart your computer.");
    } else {
      console.error("❌ Server error:", err.message);
    }
    // Don't crash - keep server running
  });

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("\n👋 Shutting down gracefully...");
    server.close(() => {
      console.log("✅ Server closed");
      process.exit(0);
    });
  });

  process.on("SIGINT", () => {
    console.log("\n👋 Shutting down gracefully...");
    server.close(() => {
      console.log("✅ Server closed");
      process.exit(0);
    });
  });
}

// ============================================================================
// START APPLICATION
// ============================================================================

startServer().catch((err) => {
  console.error("💥 Failed to start server:");
  console.error(err.message);
  console.error("\n💡 This is a non-critical error. The server may still function.");
  // Don't exit - try to keep running
});
