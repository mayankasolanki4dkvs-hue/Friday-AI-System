import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(bodyParser.json());

app.post("/fusion", async (req, res) => {
  const { userPrompt, memory } = req.body;

  try {
    // STEP 1: Send prompt to GPT
    const gptRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are FRIDAY, an advanced emotional AI assistant of Mayank Solanki. Speak in Hinglish tone, with calm and human-like emotion." },
          { role: "user", content: userPrompt },
        ],
      }),
    }).then((r) => r.json());

    const gptOutput = gptRes?.choices?.[0]?.message?.content || "";

    // STEP 2: Send to Gemini
    const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + process.env.GEMINI_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: userPrompt + " in Hinglish tone" }] }],
      }),
    }).then((r) => r.json());

    const geminiOutput = geminiRes?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // STEP 3: DeepSeek response
    const deepseekRes = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: userPrompt }],
      }),
    }).then((r) => r.json());

    const deepseekOutput = deepseekRes?.choices?.[0]?.message?.content || "";

    // STEP 4: Combine all 3 outputs
    const combinedResponse = `
🧠 FUSION MODE ACTIVE
-----------------------------------
💬 GPT: ${gptOutput}

🔮 Gemini: ${geminiOutput}

⚡ DeepSeek: ${deepseekOutput}

🤖 Final Friday Response (Balanced + Emotional):
${mergeOutputs(gptOutput, geminiOutput, deepseekOutput, memory)}
`;

    res.json({ output: combinedResponse });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Function to merge AI outputs naturally
function mergeOutputs(gpt, gemini, deepseek, memory = "") {
  const text = `${gpt} ${gemini} ${deepseek}`;
  let final = text.slice(0, 600);
  if (memory) final += `\n🧩 Memory Context: ${memory}`;
  return `Haan Mayank, ${final}`;
}

app.listen(3000, () => console.log("🚀 Friday Fusion Core Online on port 3000"));
