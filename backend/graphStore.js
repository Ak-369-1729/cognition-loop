// In-memory graph store
class GraphStore {
  constructor() {
    this.nodes = [];
    this.edges = [];
    this.masteryHistory = [];
  }

  setGraph(nodes, edges) {
    this.nodes = nodes.map((n) => ({
      id: n.id,
      mastery: n.mastery ?? 0.5,
    }));
    this.edges = edges.map((e) => ({
      source: e.source,
      target: e.target,
    }));
    // Record initial mastery
    this.nodes.forEach((node) => {
      this.masteryHistory.push({
        nodeId: node.id,
        mastery: node.mastery,
        timestamp: new Date().toISOString(),
        event: "initial",
      });
    });
  }

  getGraph() {
    return { nodes: this.nodes, edges: this.edges };
  }

  getWeakestNode() {
    if (this.nodes.length === 0) return null;
    return this.nodes.reduce((min, node) =>
      node.mastery < min.mastery ? node : min
    );
  }

  updateMastery(nodeId, score) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return null;

    const oldMastery = node.mastery;
    const newMastery = Math.min(1, Math.max(0, oldMastery + (score - 0.5) * 0.2));
    node.mastery = parseFloat(newMastery.toFixed(4));

    this.masteryHistory.push({
      nodeId: node.id,
      oldMastery,
      newMastery: node.mastery,
      score,
      timestamp: new Date().toISOString(),
      event: "evaluation",
    });

    return node;
  }

  getMasteryHistory() {
    return this.masteryHistory;
  }

  getNode(nodeId) {
    return this.nodes.find((n) => n.id === nodeId) || null;
  }
}

module.exports = new GraphStore();
