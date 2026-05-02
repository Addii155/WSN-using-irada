export default function NodeInspector({ graph }) {
  if (!graph || !graph.nodes) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center text-slate-400">
        Initialize simulation to view nodes.
      </div>
    );
  }

  const sensors = graph.nodes
    .filter((n) => !n.is_base_station)
    .sort((a, b) => b.trust_score - a.trust_score);

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
      <h3 className="text-lg font-semibold mb-3">Node Inspector</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300 min-w-[600px]">
          <thead className="text-xs text-slate-400 uppercase bg-slate-900">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Energy</th>
              <th className="px-3 py-2">Trust</th>
              <th className="px-3 py-2">Drop Rate</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {sensors.map((n) => (
              <tr
                key={n.id}
                className="border-b border-slate-700 hover:bg-slate-700 transition-colors"
              >
                <td className="px-3 py-2 font-mono">{n.id}</td>
                <td className="px-3 py-2">
                  {n.is_malicious ? (
                    <span className="text-red-400 font-semibold">Malicious</span>
                  ) : (
                    <span className="text-emerald-400">Normal</span>
                  )}
                </td>
                <td className="px-3 py-2">{n.energy.toFixed(1)}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-14 h-2 bg-slate-600 rounded-full overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${n.trust_score * 100}%`,
                          backgroundColor:
                            n.trust_score > 0.7
                              ? "#22c55e"
                              : n.trust_score > 0.4
                              ? "#f59e0b"
                              : "#ef4444",
                        }}
                      />
                    </div>
                    <span className="text-xs whitespace-nowrap">{n.trust_score}</span>
                  </div>
                </td>
                <td className="px-3 py-2">{n.drop_rate.toFixed(2)}</td>
                <td className="px-3 py-2">
                  {n.is_alive ? (
                    <span className="text-emerald-400">Alive</span>
                  ) : (
                    <span className="text-slate-500">Dead</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
