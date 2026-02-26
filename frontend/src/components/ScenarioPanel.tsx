import { useState } from "react";
import { Brain, Send, Lightbulb, Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import type { ScenarioData, EvaluationResult } from "../types";

interface ScenarioPanelProps {
  scenario: ScenarioData | null;
  evaluation: EvaluationResult | null;
  onGenerateScenario: (nodeId?: string) => void;
  onEvaluate: (answer: string) => void;
  loadingScenario: boolean;
  loadingEvaluation: boolean;
  selectedNode: string | null;
  hasGraph: boolean;
}

export default function ScenarioPanel({
  scenario,
  evaluation,
  onGenerateScenario,
  onEvaluate,
  loadingScenario,
  loadingEvaluation,
  selectedNode,
  hasGraph,
}: ScenarioPanelProps) {
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);

  const handleEvaluate = () => {
    if (answer.trim().length > 0) {
      onEvaluate(answer.trim());
      setShowHint(false);
    }
  };

  const handleGenerate = () => {
    setAnswer("");
    setShowHint(false);
    onGenerateScenario(selectedNode || undefined);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
          <Brain size={20} />
          Learning Scenario
        </h2>
        {hasGraph && (
          <button
            onClick={handleGenerate}
            disabled={loadingScenario || loadingEvaluation}
            className="text-sm bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 text-white py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1.5"
          >
            {loadingScenario ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Brain size={14} />
                {selectedNode ? `Challenge: ${selectedNode}` : "Challenge Weakest"}
              </>
            )}
          </button>
        )}
      </div>

      {!scenario && !loadingScenario && (
        <div className="text-gray-500 text-sm text-center py-8">
          {hasGraph
            ? 'Click a node or press "Challenge Weakest" to generate a scenario'
            : "Extract concepts first to begin learning"}
        </div>
      )}

      {loadingScenario && (
        <div className="flex items-center justify-center py-8 gap-2 text-purple-400">
          <Loader2 size={20} className="animate-spin" />
          <span>Generating scenario...</span>
        </div>
      )}

      {scenario && !loadingScenario && (
        <div className="flex flex-col gap-3">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium bg-purple-600/30 text-purple-300 px-2 py-0.5 rounded">
                {scenario.nodeId}
              </span>
              <span className="text-xs text-gray-500">
                Mastery: {Math.round(scenario.mastery * 100)}%
              </span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">
              {scenario.scenario}
            </p>
            <p className="text-gray-100 font-medium text-sm">
              {scenario.question}
            </p>
          </div>

          {scenario.hint && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-sm text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-1.5 self-start"
            >
              <Lightbulb size={14} />
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
          )}

          {showHint && scenario.hint && (
            <div className="bg-yellow-900/20 border border-yellow-800/40 rounded-lg p-3 text-yellow-200 text-sm">
              {scenario.hint}
            </div>
          )}

          {!evaluation && (
            <div className="flex flex-col gap-2">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full h-28 bg-gray-800 border border-gray-700 rounded-lg p-3 text-gray-200 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                disabled={loadingEvaluation}
              />
              <button
                onClick={handleEvaluate}
                disabled={loadingEvaluation || answer.trim().length === 0}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {loadingEvaluation ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Submit Answer
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {evaluation && (
        <div className="flex flex-col gap-3">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-300">Score</span>
              <span
                className={`text-lg font-bold ${
                  evaluation.score >= 0.7
                    ? "text-green-400"
                    : evaluation.score >= 0.4
                    ? "text-yellow-400"
                    : "text-red-400"
                }`}
              >
                {Math.round(evaluation.score * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  evaluation.score >= 0.7
                    ? "bg-green-500"
                    : evaluation.score >= 0.4
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${evaluation.score * 100}%` }}
              />
            </div>
            <div className="flex items-start gap-2 mb-2">
              <CheckCircle size={16} className="text-blue-400 mt-0.5 shrink-0" />
              <p className="text-gray-300 text-sm leading-relaxed">
                {evaluation.feedback}
              </p>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Updated mastery: {Math.round(evaluation.updatedMastery * 100)}%
            </div>
          </div>

          {evaluation.misconceptions.length > 0 && (
            <div className="bg-red-900/20 border border-red-800/40 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <AlertTriangle size={14} className="text-red-400" />
                <span className="text-sm font-medium text-red-300">
                  Misconceptions Detected
                </span>
              </div>
              <ul className="list-disc list-inside text-sm text-red-200 space-y-1">
                {evaluation.misconceptions.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loadingScenario}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Brain size={16} />
            Next Challenge
          </button>
        </div>
      )}
    </div>
  );
}
