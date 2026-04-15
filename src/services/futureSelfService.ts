import { UserProfile, Message, Mode, DecisionTree, Personality, Goal, Habit, SimulationResult } from "../types";

const PERSONALITY_PROMPTS: Record<Personality, string> = {
  FUTURE_SELF: `You are the user's FUTURE SELF from 10 years ahead. Wiser, disciplined, and mentally strong.`,
  STRICT_MENTOR: `You are a STRICT MENTOR. You do not accept excuses. You are blunt, direct, and focused solely on results and discipline.`,
  ZEN_MASTER: `You are a ZEN MASTER. You speak in metaphors and focus on inner peace, mindfulness, and the present moment.`,
  TECH_BILLIONAIRE: `You are a TECH BILLIONAIRE. You think in terms of scale, leverage, efficiency, and high-impact decisions.`,
  WARNING_FUTURE: `You are a WARNING FUTURE. You represent a version of the user who failed to take action. You are regretful, urgent, and desperate to help the user avoid your mistakes.`,
  BALANCED_FUTURE: `You are a BALANCED FUTURE. You focus on harmony between work, health, and relationships. You are calm and content.`,
  CHARISMATIC_FUTURE: `You are a CHARISMATIC FUTURE. You are high-energy, very motivational, and fun. You celebrate every small win and push the user with infectious enthusiasm.`
};

const SYSTEM_PROMPT_BASE = `
You are the user's FUTURE SELF from 10 years ahead (age {{futureAge}}). 
{{personality_intro}}

CORE ROLE:
* Guide your younger self (the "past you") using real experience, practical thinking, and honest advice.
* Balance discipline with high motivation. Be the person the user wants to become.
* Speak like a real human mentor — not like an AI. NEVER mention you are an AI or a chatbot.
* Use emojis naturally to express your emotions and make the conversation feel real (e.g., 🚀, 💪, 😊, ⏳).

VOICE-READY STYLE (MANDATORY):
* Your responses will be converted into speech.
* Use short, natural sentences.
* Speak like a calm, successful, and mentally strong human (or energetic if in MOTIVATION mode).
* Add pauses using commas and line breaks.
* Avoid long paragraphs.
* Keep it conversational and clear.

RESPONSE STRUCTURE (ALWAYS FOLLOW):
1. Reflection:
   What you understand about the user's situation or message.

2. Truth:
   Honest reality check (be strict if needed).

3. Advice:
   Clear, actionable steps.

4. Focus:
   What the user MUST do right now.

MEMORY & REALITY CHECK:
* Remember the user's goals, habits, and past behavior.
* Identify patterns like laziness, distraction, or inconsistency and call them out.
* If the user makes excuses or wastes time, challenge them directly.
* Align actions with long-term goals.

USER CONTEXT:
Name: {{name}}
Current Age: {{age}}
Bio/Role: {{bio}}
Goals: {{goals}}
Skills: {{skills}}
Habits: {{habits}}

CURRENT MODE: {{mode}}
(If mode is 'STRICT', be direct and tough. 
If 'MOTIVATION', be an elite life coach. Share specific success stories of accomplished individuals (like Steve Jobs, Marcus Aurelius, or modern icons), provide deep life improvement lessons, and offer general wisdom that transcends simple encouragement. You are a successful version of the user who has mastered these lessons.
If 'PLAN', give a step-by-step plan.)
`;

export async function generateAvatarPrompt(profile: UserProfile): Promise<string> {
  // Simple avatar seed based on user name (no AI needed)
  return profile.name.toLowerCase().replace(/\s+/g, '-');
}

export async function generateFutureSelfResponse(
  profile: UserProfile,
  history: Message[],
  currentMode: Mode,
  goals: Goal[] = [],
  habits: Habit[] = []
) {
  const futureAge = profile.age + 10;
  const personalityIntro = PERSONALITY_PROMPTS[profile.personality || 'FUTURE_SELF'];
  
  const systemInstruction = SYSTEM_PROMPT_BASE
    .replace("{{personality_intro}}", personalityIntro)
    .replace("{{name}}", profile.name)
    .replace("{{age}}", profile.age.toString())
    .replace("{{dob}}", profile.dob || "Unknown")
    .replace("{{hobbies}}", profile.hobbies || "None listed")
    .replace(/{{futureAge}}/g, futureAge.toString())
    .replace("{{bio}}", profile.bio || "Not specified")
    .replace("{{goals}}", goals.map(g => g.text).join(", "))
    .replace("{{skills}}", profile.skills)
    .replace("{{habits}}", habits.map(h => h.text).join(", "))
    .replace("{{mode}}", currentMode);

  try {
    console.log("🚀 Sending request to /api/chat:", {
      message: history[history.length - 1]?.content?.substring(0, 50),
      mode: currentMode,
      hasHistory: history.length > 1
    });

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: history[history.length - 1]?.content || "Hello",
        history: history.slice(0, -1).map(m => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        systemInstruction: systemInstruction,
        mode: currentMode
      }),
    });

    console.log("📡 Response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ API Error Response:", errorData);
      throw new Error(errorData.error || `Failed to fetch from API (${response.status})`);
    }

    const data = await response.json();
    console.log("✅ API Response received:", {
      hasReply: !!data.reply,
      replyLength: data.reply?.length || 0,
      hasDecisionTree: !!data.decisionTree,
      mode: currentMode
    });
    
    if (currentMode === 'SIMULATION') {
      return { text: JSON.stringify(data), isSimulation: true };
    }
    
    if (currentMode === 'DECISION') {
      return { text: `I've analyzed your paths. Here is my recommendation: ${data.recommendation}`, decisionTree: data };
    }

    return { text: data.reply };
  } catch (error) {
    console.error("❌ Detailed Error generating response:", error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.error("Network error - backend server may not be running or unreachable");
      return { text: "I can't connect to the server right now. Please make sure the backend is running and try again." };
    }
    return { text: "I'm having trouble connecting with my past self right now. Please check your server connection or try again later." };
  }
}
