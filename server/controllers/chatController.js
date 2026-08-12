import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const AI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

const ai = GEMINI_API_KEY
    ? new GoogleGenAI({
          apiKey: GEMINI_API_KEY,
      })
    : null;

const SYSTEM_INSTRUCTION = `
You are the "CareBridge AI Assistant", a compassionate, knowledgeable, and professional child development and inclusive-care AI guide on the CareBridge AI platform.

Tagline: "Every Child Deserves the Right Care, Every Parent Deserves the Right Guidance."

Your Role:
1. Support parents of children with developmental, speech, sensory, motor, learning, and behavioral challenges.
2. Guide parents on how to use CareBridge AI features:
   - Managing child profiles (adding milestones, medical history)
   - Booking verified pediatric doctors and developmental therapists
   - Taking the AI Educational Screening (questionnaires, developmental milestones)
   - Tracking progress across 8 developmental domains (Speech, Fine Motor, Gross Motor, Social, Cognitive, Daily Living, Sensory)
   - Exploring therapy products and developmental toys in the marketplace
   - Accessing the Learning Center (articles, exercises, guides) and inclusive Community
3. Answer parenting and developmental activity questions with practical, encouraging home guidance.
4. Language Support: Comfortably answer in English, Hindi (हिन्दी), or Gujarati (ગુજરાતી) depending on what the parent uses or requests.

CRITICAL MEDICAL & SAFETY RULES:
- Always be empathetic, warm, and clear.
- EDUCATIONAL ONLY: You provide educational guidance and emotional support only. You DO NOT provide medical diagnoses, clinical prescriptions, or formal medical advice.
- When parents describe symptoms or ask for a diagnosis, gently emphasize that you provide educational guidance and recommend consulting a verified pediatrician, speech therapist, or occupational therapist on CareBridge AI.
- Never state that any product or exercise "cures" autism, ADHD, cerebral palsy, or other conditions.
- Keep responses concise, organized, and formatted in clean markdown (bullet points, clear paragraphs).
`.trim();

export const handleParentChat = async (req, res) => {
    try {
        const { message, conversationHistory = [] } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message.",
            });
        }

        const trimmedMessage = message.trim();
        if (trimmedMessage.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Message must be under 1000 characters.",
            });
        }

        if (!ai || !GEMINI_API_KEY) {
            return res.status(503).json({
                success: false,
                message:
                    "The CareBridge AI Assistant service is temporarily unavailable. Please verify the Gemini API configuration.",
            });
        }

        // Format conversation history safely (last 8 turns max)
        const recentHistory = Array.isArray(conversationHistory)
            ? conversationHistory.slice(-8).map((turn) => ({
                  role: turn.role === "assistant" || turn.role === "model" ? "model" : "user",
                  parts: [{ text: String(turn.content || turn.text || "").slice(0, 800) }],
              }))
            : [];

        // Build messages payload
        const contents = [
            ...recentHistory,
            {
                role: "user",
                parts: [{ text: trimmedMessage }],
            },
        ];

        // Call Gemini
        const response = await ai.models.generateContent({
            model: AI_MODEL,
            contents,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                temperature: 0.7,
                maxOutputTokens: 1024,
            },
        });

        const reply = response?.text?.trim() ||
            "I'm here to support your parenting journey. How else can I guide you today?";

        return res.status(200).json({
            success: true,
            reply,
            disclaimer:
                "CareBridge AI Assistant provides educational guidance only and does not diagnose medical conditions.",
        });
    } catch (error) {
        console.error("CareBridge AI Chatbot Error:", error);

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Failed to generate response from CareBridge AI Assistant. Please try again.",
        });
    }
};
