export default function LegendPanel() {
  const steps = [
    {
      num: 1,
      title: "Network Topology",
      desc: "40-100 sensor nodes randomly placed in a 2D field. Each node has energy, transmission rate, drop rate, and neighbors.",
      color: "bg-blue-500",
    },
    {
      num: 2,
      title: "Attack Simulation",
      desc: "Some nodes are randomly marked as malicious. They perform blackhole attacks (drop packets) or fake routing.",
      color: "bg-red-500",
    },
    {
      num: 3,
      title: "Autoencoder",
      desc: "An unsupervised autoencoder is trained on normal node behavior. It takes the vector [tx_rate, drop_rate, residual_energy, hop_distance] and outputs a reconstruction error.",
      color: "bg-purple-500",
    },
    {
      num: 4,
      title: "Trust Score",
      desc: "Higher reconstruction error means suspicious behavior. We convert it into a trust score: trust = 1 - min(error / threshold, 1).",
      color: "bg-amber-500",
    },
    {
      num: 5,
      title: "Q-Learning Routing",
      desc: "Each node is a state. Neighbors are actions. The reward function penalizes low energy and low trust, rewards reaching the Base Station. Uses the Bellman equation.",
      color: "bg-emerald-500",
    },
    {
      num: 6,
      title: "Performance",
      desc: "Metrics tracked: Packet Delivery Ratio (PDR), alive nodes, energy consumption, and detection accuracy.",
      color: "bg-cyan-500",
    },
  ];

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8">
      <h2 className="text-xl font-bold text-white mb-4">How IRADA Works</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {steps.map((s) => (
          <div key={s.num} className="bg-slate-900 rounded-lg p-4 border border-slate-700 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${s.color}`} />
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-7 h-7 rounded-full ${s.color} flex items-center justify-center text-white font-bold text-sm`}>
                {s.num}
              </div>
              <h3 className="text-white font-semibold">{s.title}</h3>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
