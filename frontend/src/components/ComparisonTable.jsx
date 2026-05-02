export default function ComparisonTable() {
  const rows = [
    {
      feature: "Security Mechanism",
      irada: "Autoencoder anomaly detection + Q-learning secure routing",
      baseline: "None (naive shortest-hop routing)",
    },
    {
      feature: "Malicious Node Detection",
      irada: "Unsupervised autoencoder flags anomalies via reconstruction error",
      baseline: "No detection — malicious nodes remain undetected",
    },
    {
      feature: "Trust Score",
      irada: "Every node gets a [0,1] trust score based on behavior",
      baseline: "No trust information",
    },
    {
      feature: "Routing Decision",
      irada: "Q-learning picks next hop balancing trust, energy, and delay",
      baseline: "Greedy shortest-hop (vulnerable to blackhole attacks)",
    },
    {
      feature: "Packet Delivery Ratio",
      irada: "High — malicious nodes are avoided",
      baseline: "Low — packets routed through blackholes get dropped",
    },
    {
      feature: "Network Lifetime",
      irada: "Extended — energy-aware routing preserves node battery",
      baseline: "Shorter — no energy optimization",
    },
    {
      feature: "Energy Efficiency",
      irada: "Penalizes low-energy paths in reward function",
      baseline: "No energy awareness",
    },
    {
      feature: "Adaptability",
      irada: "Learns over time as Q-table updates per round",
      baseline: "Static routing policy",
    },
  ];

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 overflow-x-auto">
      <h3 className="text-xl font-bold text-white mb-4">IRADA vs Baseline Routing</h3>
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs uppercase bg-slate-900 text-slate-400">
          <tr>
            <th className="px-4 py-3 rounded-l-lg">Feature</th>
            <th className="px-4 py-3 text-emerald-400">With IRADA</th>
            <th className="px-4 py-3 rounded-r-lg text-red-400">Without IRADA</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={idx}
              className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors"
            >
              <td className="px-4 py-3 font-medium text-white">{row.feature}</td>
              <td className="px-4 py-3">{row.irada}</td>
              <td className="px-4 py-3 text-slate-400">{row.baseline}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
