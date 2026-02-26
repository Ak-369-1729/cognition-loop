import { useState, useCallback } from "react";
import { Zap } from "lucide-react";
import KnowledgeGraph from "./components/KnowledgeGraph";
import NotesInput from "./components/NotesInput";
import ScenarioPanel from "./components/ScenarioPanel";
import MasteryHistory from "./components/MasteryHistory";
import {
  extractConcepts,
  generateScenario,
  evaluateAnswer,
  getMasteryHistory,
} from "./api";
import type {
  GraphNode,
  GraphEdge,
  ScenarioData,
  EvaluationResult,
  MasteryHistoryEntry,
} from "./types";

export default function App() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [scenario, setScenario] = useState<ScenarioData | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<MasteryHistoryEntry[]>([]);
  const [loadingExtract, setLoadingExtract] = useState(false);
  const [loadingScenario, setLoadingScenario] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = useCallback(async (notes: string) => {
    setLoadingExtract(true);
    setError(null);
    setScenario(null);
    setEvaluation(null);
    setSelectedNode(null);
    try {
      const graph = await extractConcepts(notes);
      setNodes(graph.nodes);
      setEdges(graph.edges);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to extract concepts";
      setError(message);
    } finally {
      setLoadingExtract(false);
    }
  }, []);

  const handleGenerateScenario = useCallback(async (nodeId?: string) => {
    setLoadingScenario(true);
    setError(null);
    setEvaluation(null);
    try {
      const data = await generateScenario(nodeId);
      setScenario(data);
      setSelectedNode(data.nodeId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate scenario";
      setError(message);
    } finally {
      setLoadingScenario(false);
    }
  }, []);

  const handleEvaluate = useCallback(
    async (answer: string) => {
      if (!scenario) return;
      setLoadingEvaluation(true);
      setError(null);
      try {
        const result = await evaluateAnswer(
          scenario.nodeId,
          scenario.scenario,
          scenario.question,
          answer
        );
        setEvaluation(result);
        if (result.graph) {
          setNodes(result.graph.nodes);
          setEdges(result.graph.edges);
        }
        const hist = await getMasteryHistory();
        setHistory(hist);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to evaluate answer";
        setError(message);
      } finally {
        setLoadingEvaluation(false);
      }
    },
    [scenario]
  );

  const handleNodeClick = useCallback(
    (nodeId: string) => {
      setSelectedNode(nodeId);
      if (nodes.length > 0 && !loadingScenario && !loadingEvaluation) {
        handleGenerateScenario(nodeId);
      }
    },
    [nodes.length, loadingScenario, loadingEvaluation, handleGenerateScenario]
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={24} className="text-blue-400" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              CognitionLoop
            </h1>
          </div>
          <p className="text-xs text-gray-500 hidden sm:block">
            AI-Powered Adaptive Learning Graph &amp; Simulator
          </p>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="max-w-screen-2xl mx-auto px-4 pt-3">
          <div className="bg-red-900/30 border border-red-800/50 rounded-lg px-4 py-2.5 flex items-center justify-between">
            <p className="text-red-300 text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-300 text-sm ml-4"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-80px)]">
          {/* Left Panel - Notes & History */}
          <div className="flex flex-col gap-4 overflow-y-auto">
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <NotesInput onSubmit={handleExtract} loading={loadingExtract} />
            </div>
            {history.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <MasteryHistory history={history} />
              </div>
            )}
            {nodes.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Mastery Legend</h3>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-gray-400">&lt; 40%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="text-gray-400">40-70%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-gray-400">&gt; 70%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Center - Knowledge Graph */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden min-h-96">
            <KnowledgeGraph
              nodes={nodes}
              edges={edges}
              onNodeClick={handleNodeClick}
              selectedNode={selectedNode}
            />
          </div>

          {/* Right Panel - Scenario & Evaluation */}
          <div className="overflow-y-auto">
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <ScenarioPanel
                scenario={scenario}
                evaluation={evaluation}
                onGenerateScenario={handleGenerateScenario}
                onEvaluate={handleEvaluate}
                loadingScenario={loadingScenario}
                loadingEvaluation={loadingEvaluation}
                selectedNode={selectedNode}
                hasGraph={nodes.length > 0}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
