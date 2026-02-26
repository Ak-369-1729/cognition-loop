require("dotenv").config();
const express = require("express");
const cors = require("cors");
const graphStore = require("./graphStore");
const { extractConcepts, generateScenario, evaluateAnswer } = require("./gemini");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// POST /extract - Extract concepts from notes
app.post("/extract", async (req, res) => {
  try {
    const { notes } = req.body;
    if (!notes || typeof notes !== "string" || notes.trim().length === 0) {
      return res.status(400).json({ error: "Notes text is required" });
    }

    const result = await extractConcepts(notes);

    if (!result.nodes || !Array.isArray(result.nodes)) {
      return res.status(500).json({ error: "Invalid response from AI: missing nodes" });
    }
    if (!result.edges || !Array.isArray(result.edges)) {
      result.edges = [];
    }

    // Ensure all nodes have mastery 0.5
    result.nodes = result.nodes.map((n) => ({
      id: String(n.id),
      mastery: 0.5,
    }));

    // Validate edges reference existing node ids
    const nodeIds = new Set(result.nodes.map((n) => n.id));
    result.edges = result.edges.filter(
      (e) => nodeIds.has(String(e.source)) && nodeIds.has(String(e.target))
    );
    result.edges = result.edges.map((e) => ({
      source: String(e.source),
      target: String(e.target),
    }));

    graphStore.setGraph(result.nodes, result.edges);

    res.json(graphStore.getGraph());
  } catch (err) {
    console.error("Extract error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /scenario - Generate scenario for weakest node
app.post("/scenario", async (req, res) => {
  try {
    const { nodeId } = req.body;
    let targetNode;

    if (nodeId) {
      targetNode = graphStore.getNode(nodeId);
      if (!targetNode) {
        return res.status(404).json({ error: `Node "${nodeId}" not found` });
      }
    } else {
      targetNode = graphStore.getWeakestNode();
      if (!targetNode) {
        return res.status(400).json({ error: "No nodes in graph. Extract concepts first." });
      }
    }

    const scenario = await generateScenario(targetNode.id, targetNode.mastery);

    res.json({
      nodeId: targetNode.id,
      mastery: targetNode.mastery,
      ...scenario,
    });
  } catch (err) {
    console.error("Scenario error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /evaluate - Evaluate answer and update mastery
app.post("/evaluate", async (req, res) => {
  try {
    const { nodeId, scenario, question, answer } = req.body;
    if (!nodeId || !answer) {
      return res.status(400).json({ error: "nodeId and answer are required" });
    }

    const node = graphStore.getNode(nodeId);
    if (!node) {
      return res.status(404).json({ error: `Node "${nodeId}" not found` });
    }

    const evaluation = await evaluateAnswer(
      nodeId,
      scenario || "",
      question || "",
      answer
    );

    // Validate score
    let score = parseFloat(evaluation.score);
    if (isNaN(score)) score = 0.5;
    score = Math.min(1, Math.max(0, score));

    // Update mastery
    const updatedNode = graphStore.updateMastery(nodeId, score);

    res.json({
      score,
      feedback: evaluation.feedback || "No feedback provided.",
      misconceptions: Array.isArray(evaluation.misconceptions)
        ? evaluation.misconceptions
        : [],
      updatedMastery: updatedNode.mastery,
      graph: graphStore.getGraph(),
    });
  } catch (err) {
    console.error("Evaluate error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /graph - Get current graph state
app.get("/graph", (req, res) => {
  res.json(graphStore.getGraph());
});

// GET /history - Get mastery history
app.get("/history", (req, res) => {
  res.json(graphStore.getMasteryHistory());
});

app.listen(PORT, () => {
  console.log(`CognitionLoop backend running on http://localhost:${PORT}`);
});
