import { History } from "lucide-react";
import type { MasteryHistoryEntry } from "../types";

interface MasteryHistoryProps {
  history: MasteryHistoryEntry[];
}

export default function MasteryHistory({ history }: MasteryHistoryProps) {
  const evaluationEntries = history.filter((h) => h.event === "evaluation");

  if (evaluationEntries.length === 0) {
    return (
      <div className="text-gray-500 text-sm text-center py-4">
        No evaluation history yet
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-1.5">
        <History size={14} />
        Mastery History
      </h3>
      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
        {evaluationEntries
          .slice()
          .reverse()
          .map((entry, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-gray-800/50 rounded px-3 py-1.5 text-xs"
            >
              <span className="text-gray-300 font-medium">{entry.nodeId}</span>
              <div className="flex items-center gap-3">
                <span className="text-gray-500">
                  {Math.round((entry.oldMastery ?? 0) * 100)}% →{" "}
                  <span
                    className={
                      (entry.newMastery ?? 0) > (entry.oldMastery ?? 0)
                        ? "text-green-400"
                        : (entry.newMastery ?? 0) < (entry.oldMastery ?? 0)
                        ? "text-red-400"
                        : "text-gray-400"
                    }
                  >
                    {Math.round((entry.newMastery ?? 0) * 100)}%
                  </span>
                </span>
                <span className="text-gray-600">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
