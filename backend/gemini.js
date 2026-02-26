const axios = require("axios");

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGemini(prompt, retries = 3) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY is not configured in .env");
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = Math.min(5000 * Math.pow(2, attempt - 1), 45000);
        console.log(`Waiting ${delay}ms before retry...`);
        await sleep(delay);
      }

      const model = MODELS[attempt % MODELS.length];
      const url = `${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`;
      console.log(`Attempting with model: ${model}`);
      const response = await axios.post(
        url,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json",
          },
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 60000,
        }
      );

      const text =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(text);
      return parsed;
    } catch (err) {
      const status = err.response?.status;
      if (status === 429 && attempt < retries) {
        console.warn(
          `Rate limited (429), retrying after delay (attempt ${attempt + 1})...`
        );
        continue;
      }
      if (attempt < retries) {
        console.warn(
          `Gemini call attempt ${attempt + 1} failed, retrying...`,
          err.message
        );
        continue;
      }
      throw new Error(
        `Gemini API call failed after ${retries + 1} attempts: ${err.message}`
      );
    }
  }
}

async function extractConcepts(notes) {
  const prompt = `You are a knowledge graph extraction engine. Given the following study notes, extract the key concepts and their relationships.

Return a JSON object with this exact structure:
{
  "nodes": [{ "id": "concept_name", "mastery": 0.5 }],
  "edges": [{ "source": "concept_a", "target": "concept_b" }]
}

Rules:
- Each node id should be a short, clear concept name (2-4 words max)
- Set all mastery values to 0.5
- Edges represent prerequisite or related-to relationships
- Extract 5-15 concepts depending on content density
- Make sure source and target in edges reference valid node ids

Study Notes:
${notes}`;

  return await callGemini(prompt);
}

async function generateScenario(concept, mastery) {
  const difficulty =
    mastery < 0.3
      ? "beginner"
      : mastery < 0.6
      ? "intermediate"
      : "advanced";

  const prompt = `You are an adaptive learning scenario generator. Create a real-world scenario-based question to test understanding of "${concept}" at a ${difficulty} level (current mastery: ${mastery}).

Return a JSON object with this exact structure:
{
  "scenario": "A detailed real-world scenario description (2-3 sentences)",
  "question": "A specific question about the scenario that tests understanding of ${concept}",
  "hint": "A brief hint to guide the student"
}

Make the scenario practical, engaging, and relevant to real-world applications.`;

  return await callGemini(prompt);
}

async function evaluateAnswer(concept, scenario, question, answer) {
  const prompt = `You are an expert evaluator for an adaptive learning system. Evaluate the student's answer to a scenario-based question.

Concept being tested: "${concept}"
Scenario: "${scenario}"
Question: "${question}"
Student's Answer: "${answer}"

Evaluate the answer and return a JSON object with this exact structure:
{
  "score": 0.0,
  "feedback": "Detailed constructive feedback explaining what was correct and what could be improved",
  "misconceptions": ["list", "of", "identified", "misconceptions"]
}

Rules:
- score must be a number between 0.0 and 1.0
- 0.0 = completely wrong, 0.5 = partially correct, 1.0 = perfect answer
- feedback should be constructive and educational
- misconceptions should be an array of strings (can be empty if no misconceptions)
- Be fair but thorough in evaluation`;

  return await callGemini(prompt);
}

module.exports = { extractConcepts, generateScenario, evaluateAnswer };
