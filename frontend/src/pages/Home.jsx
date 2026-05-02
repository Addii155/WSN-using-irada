import { useState } from "react";
import NetworkGraph from "../components/NetworkGraph";
import MetricsDashboard from "../components/MetricsDashboard";
import StatsCards from "../components/StatsCards";
import LegendPanel from "../components/LegendPanel";
import NodeInspector from "../components/NodeInspector";
import ComparisonTable from "../components/ComparisonTable";
import {
  initSimulation,
  resetSimulation,
  stepSimulation,
  runRounds,
  getGraph,
  getMetrics,
} from "../api/simulation";

export default function Home() {
  const [graph, setGraph] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [useIrada, setUseIrada] = useState(true);
  const [numNodes, setNumNodes] = useState(60);
  const [attackPercent, setAttackPercent] = useState(10);
  const [currentRound, setCurrentRound] = useState(0);

  async function handleInit() {
    setStatus("Initializing...");
    const cfg = { num_nodes: numNodes, attack_percent: attackPercent, use_irada: useIrada };
    await initSimulation(cfg);
    const g = await getGraph();
    const m = await getMetrics();
    setGraph(g);
    setMetrics(m);
    setCurrentRound(0);
    setStatus("Initialized");
  }

  async function handleReset() {
    setStatus("Resetting...");
    const cfg = { num_nodes: numNodes, attack_percent: attackPercent, use_irada: useIrada };
    await resetSimulation(cfg);
    const g = await getGraph();
    const m = await getMetrics();
    setGraph(g);
    setMetrics(m);
    setCurrentRound(0);
    setStatus("Reset");
  }

  async function handleStep() {
    setRunning(true);
    setStatus("Stepping...");
    const res = await stepSimulation();
    setGraph(res.graph);
    setMetrics(res.metrics);
    setCurrentRound(res.round);
    setStatus(`Round ${res.round}`);
    setRunning(false);
  }

  async function handleRun(rounds) {
    setRunning(true);
    setStatus(`Running ${rounds} rounds...`);
    const res = await runRounds(rounds);
    setGraph(res.graph);
    setMetrics(res.metrics);
    setCurrentRound(res.current_round);
    setStatus(`Completed ${res.completed_rounds} rounds`);
    setRunning(false);
  }

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto">
      {/* Hero Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2">
          IRADA Smart Secure WSN
        </h1>
        <p className="text-slate-400 max-w-3xl">
          A complete simulation of a <strong className="text-white">Wireless Sensor Network</strong> that uses an <strong className="text-purple-400">Autoencoder</strong> to detect malicious nodes and <strong className="text-emerald-400">Q-Learning</strong> to route packets securely.
        </p>
      </header>

      {/* Pipeline Explanation */}
      <LegendPanel />

      {/* Controls */}
      <section className="bg-slate-800 rounded-xl p-5 border border-slate-700 mb-8">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Nodes</label>
            <input
              type="number"
              min={20}
              max={100}
              className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white w-28 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={numNodes}
              onChange={(e) => setNumNodes(Number(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Attack %</label>
            <input
              type="number"
              min={0}
              max={30}
              className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white w-28 focus:outline-none focus:ring-2 focus:ring-red-500"
              value={attackPercent}
              onChange={(e) => setAttackPercent(Number(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Routing Mode</label>
            <select
              className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white w-44 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={useIrada ? "irada" : "baseline"}
              onChange={(e) => setUseIrada(e.target.value === "irada")}
            >
              <option value="irada">With IRADA (Secure)</option>
              <option value="baseline">Without IRADA (Baseline)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Status</label>
            <div className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white font-mono w-40">{status}</div>
          </div>

          <div className="flex-1 flex flex-wrap justify-end gap-2">
            <button
              onClick={handleInit}
              disabled={running}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-40 transition"
            >
              Initialize
            </button>
            <button
              onClick={handleReset}
              disabled={running}
              className="bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-40 transition"
            >
              Reset
            </button>
            <button
              onClick={handleStep}
              disabled={running}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-40 transition"
            >
              Step
            </button>
            <button
              onClick={() => handleRun(10)}
              disabled={running}
              className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-40 transition"
            >
              Run 10
            </button>
            <button
              onClick={() => handleRun(50)}
              disabled={running}
              className="bg-emerald-800 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-40 transition"
            >
              Run 50
            </button>
          </div>
        </div>
      </section>

      {/* Live Stats */}
      <StatsCards metrics={metrics} currentRound={currentRound} />

      {/* Network Graph */}
      <section className="mb-8">
        <NetworkGraph graph={graph} />
      </section>

      {/* Two-column: Metrics + Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 min-w-0">
          <MetricsDashboard metrics={metrics} />
        </div>
        <div className="lg:col-span-1 min-w-0">
          <NodeInspector graph={graph} />
        </div>
      </section>

      {/* Bottom Explanation Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-3">What is IRADA?</h3>
          <p className="text-slate-300 leading-relaxed text-sm">
            <strong className="text-white">IRADA</strong> (Integrated Routing and Anomaly Detection Architecture) is a two-stage security framework for Wireless Sensor Networks. Stage 1 uses an <strong className="text-purple-400">Autoencoder</strong> to detect anomalies in node behavior. Stage 2 uses <strong className="text-emerald-400">Q-Learning</strong> to find routes that avoid suspicious nodes and conserve energy.
          </p>
        </div>
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-3">Why It Works</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold shrink-0">1</div>
              <p className="text-slate-300 leading-relaxed">
                The <span className="text-purple-400">Autoencoder</span> is trained only on normal node behavior (high TX rate, low drop rate, high energy). When a malicious node misbehaves, it produces a high reconstruction error.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold shrink-0">2</div>
              <p className="text-slate-300 leading-relaxed">
                The <span className="text-emerald-400">Q-Learning Router</span> gives a large negative reward to low-trust nodes. Over time, it learns paths that bypass malicious regions and favor high-energy nodes, increasing PDR and network lifetime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mb-8">
        <ComparisonTable />
      </section>
    </div>
  );
}
