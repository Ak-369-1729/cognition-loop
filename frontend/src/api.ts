import axios from "axios";
import type { Graph, ScenarioData, EvaluationResult, MasteryHistoryEntry } from "./types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 60000,
});

export async function extractConcepts(notes: string): Promise<Graph> {
  const { data } = await api.post<Graph>("/extract", { notes });
  return data;
}

export async function generateScenario(nodeId?: string): Promise<ScenarioData> {
  const { data } = await api.post<ScenarioData>("/scenario", { nodeId });
  return data;
}

export async function evaluateAnswer(
  nodeId: string,
  scenario: string,
  question: string,
  answer: string
): Promise<EvaluationResult> {
  const { data } = await api.post<EvaluationResult>("/evaluate", {
    nodeId,
    scenario,
    question,
    answer,
  });
  return data;
}

export async function getGraph(): Promise<Graph> {
  const { data } = await api.get<Graph>("/graph");
  return data;
}

export async function getMasteryHistory(): Promise<MasteryHistoryEntry[]> {
  const { data } = await api.get<MasteryHistoryEntry[]>("/history");
  return data;
}
