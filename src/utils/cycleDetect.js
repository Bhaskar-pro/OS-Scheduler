// Detect cycle in a directed graph using DFS
// graph: { nodeId: [neighborId, ...], ... }
export function detectCycle(graph) {
  const visited = new Set();
  const stack = new Set();
  const cycleNodes = new Set();

  function dfs(node) {
    if (stack.has(node)) {
      // Found a cycle, mark this node (we'll expand later)
      cycleNodes.add(node);
      return true;
    }
    if (visited.has(node)) return false;

    visited.add(node);
    stack.add(node);

    const neighbors = graph[node] || [];
    for (const nb of neighbors) {
      if (dfs(nb)) {
        cycleNodes.add(node);
        return true;
      }
    }

    stack.delete(node);
    return false;
  }

  Object.keys(graph).forEach((node) => {
    if (!visited.has(node)) {
      dfs(node);
    }
  });

  return {
    hasCycle: cycleNodes.size > 0,
    cycleNodes: Array.from(cycleNodes),
  };
}
