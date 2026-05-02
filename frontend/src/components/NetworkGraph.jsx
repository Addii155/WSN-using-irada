import { useEffect, useRef, useState } from "react";
import { DataSet, Network as VisNetwork } from "vis-network/standalone";

export default function NetworkGraph({ graph, onNodeSelect }) {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    if (!graph || !containerRef.current) return;

    const nodes = new DataSet(
      graph.nodes.map((n) => ({
        id: n.id,
        label: String(n.id),
        x: n.x,
        y: n.y,
        color: {
          background: n.is_base_station
            ? "#3b82f6"
            : n.is_malicious
            ? "#ef4444"
            : !n.is_alive
            ? "#94a3b8"
            : "#22c55e",
          border: n.is_base_station
            ? "#2563eb"
            : n.is_malicious
            ? "#dc2626"
            : !n.is_alive
            ? "#64748b"
            : "#16a34a",
        },
        size: n.is_base_station ? 20 : 12,
        title: `Node ${n.id}\nEnergy: ${n.energy}\nTrust: ${n.trust_score}\nDrop: ${n.drop_rate}`,
      }))
    );

    const edges = new DataSet(
      graph.edges.map((e) => ({
        from: e.source,
        to: e.target,
        color: { color: "#475569", opacity: 0.3 },
        width: 1,
      }))
    );

    if (networkRef.current) {
      networkRef.current.destroy();
    }

    const options = {
      physics: {
        stabilization: false,
        barnesHut: {
          gravitationalConstant: -2000,
          springConstant: 0.04,
          springLength: 95,
        },
      },
      interaction: { hover: true },
    };

    networkRef.current = new VisNetwork(
      containerRef.current,
      { nodes, edges },
      options
    );

    networkRef.current.on("click", (params) => {
      if (params.nodes && params.nodes.length > 0) {
        const nid = params.nodes[0];
        const nodeData = graph.nodes.find((n) => n.id === nid);
        setSelectedNode(nodeData);
        if (onNodeSelect) onNodeSelect(nodeData);
      } else {
        setSelectedNode(null);
      }
    });

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [graph, onNodeSelect]);

  return (
    <div className="bg-slate-800 rounded-xl p-4 h-[520px] w-full relative">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold">Network Topology</h3>
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> Base Station
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Normal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Malicious
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-slate-400 inline-block"></span> Dead
          </span>
        </div>
      </div>

      <div ref={containerRef} className="w-full h-[440px] rounded-lg bg-slate-900" />

      {selectedNode && (
        <div className="absolute bottom-6 right-6 bg-slate-900 border border-slate-600 rounded-lg p-4 shadow-xl w-64 z-10">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-bold">Node {selectedNode.id}</h4>
            {selectedNode.is_malicious && (
              <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">Malicious</span>
            )}
            {selectedNode.is_base_station && (
              <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded">BS</span>
            )}
            {!selectedNode.is_malicious && !selectedNode.is_base_station && (
              <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded">Normal</span>
            )}
          </div>
          <div className="text-sm text-slate-300 space-y-1">
            <p><span className="text-slate-500">Energy:</span> {selectedNode.energy} / {selectedNode.initial_energy}</p>
            <p><span className="text-slate-500">Status:</span> {selectedNode.is_alive ? "Alive" : "Dead"}</p>
            <p><span className="text-slate-500">Trust:</span> {selectedNode.trust_score}</p>
            <p><span className="text-slate-500">Drop Rate:</span> {selectedNode.drop_rate}</p>
            <p><span className="text-slate-500">Tx Rate:</span> {selectedNode.tx_rate}</p>
            <p><span className="text-slate-500">Hop Dist:</span> {selectedNode.hop_distance}</p>
            <p><span className="text-slate-500">Neighbors:</span> {selectedNode.neighbors.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
