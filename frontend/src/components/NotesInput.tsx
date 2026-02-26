import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";

interface NotesInputProps {
  onSubmit: (notes: string) => void;
  loading: boolean;
}

const SAMPLE_NOTES = `Data Structures and Algorithms

Arrays are contiguous blocks of memory that store elements of the same type. They provide O(1) random access but O(n) insertion and deletion.

Linked Lists consist of nodes where each node contains data and a pointer to the next node. They allow O(1) insertion/deletion at the head but O(n) random access.

Stacks follow Last-In-First-Out (LIFO) principle. They support push and pop operations. Used in function call management, expression evaluation, and backtracking.

Queues follow First-In-First-Out (FIFO) principle. They support enqueue and dequeue operations. Used in BFS, scheduling, and buffering.

Binary Trees are hierarchical structures where each node has at most two children. Binary Search Trees maintain the property that left < root < right.

Hash Tables use a hash function to map keys to indices. They provide average O(1) lookup, insertion, and deletion. Collisions are handled through chaining or open addressing.

Graphs consist of vertices and edges. They can be directed or undirected, weighted or unweighted. Represented using adjacency matrices or adjacency lists.

Sorting algorithms include Bubble Sort O(n²), Merge Sort O(n log n), and Quick Sort O(n log n) average case. The choice depends on data size and constraints.

Tree traversals include Inorder, Preorder, Postorder (DFS) and Level-order (BFS). Each serves different purposes in tree processing.

Dynamic Programming breaks complex problems into overlapping subproblems. It uses memoization (top-down) or tabulation (bottom-up) to avoid redundant computation.`;

export default function NotesInput({ onSubmit, loading }: NotesInputProps) {
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    const text = notes.trim();
    if (text.length > 0) {
      onSubmit(text);
    }
  };

  const loadSample = () => {
    setNotes(SAMPLE_NOTES);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
          <FileText size={20} />
          Paste Your Notes
        </h2>
        <button
          onClick={loadSample}
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          disabled={loading}
        >
          Load Sample (Data Structures)
        </button>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste your study notes here..."
        className="w-full h-48 bg-gray-800 border border-gray-700 rounded-lg p-4 text-gray-200 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        disabled={loading}
      />
      <button
        onClick={handleSubmit}
        disabled={loading || notes.trim().length === 0}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Extracting Concepts...
          </>
        ) : (
          <>
            <FileText size={18} />
            Extract Knowledge Graph
          </>
        )}
      </button>
    </div>
  );
}
