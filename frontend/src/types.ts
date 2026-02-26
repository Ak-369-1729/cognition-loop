export interface GraphNode {
  id: string;
  mastery: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphEdge {
  source: string | GraphNode;
  target: string | GraphNode;
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ScenarioData {
  nodeId: string;
  mastery: number;
  scenario: string;
  question: string;
  hint: string;
}

export interface EvaluationResult {
  score: number;
  feedback: string;
  misconceptions: string[];
  updatedMastery: number;
  graph: Graph;
}

export interface MasteryHistoryEntry {
  nodeId: string;
  mastery?: number;
  oldMastery?: number;
  newMastery?: number;
  score?: number;
  timestamp: string;
  event: string;
}
