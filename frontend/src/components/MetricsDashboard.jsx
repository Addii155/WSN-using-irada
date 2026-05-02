import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

export default function MetricsDashboard({ metrics }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    if (metrics && metrics.rounds) {
      setData(metrics.rounds);
    }
  }, [metrics]);

  if (!metrics || data.length === 0) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center text-slate-400">
        <p className="text-lg font-semibold">Run simulation steps to see metrics.</p>
        <p className="text-sm mt-2">Click Initialize, then Step or Run to begin.</p>
      </div>
    );
  }

  const latest = data[data.length - 1];
  const deliveryData = [
    { name: "Delivered", value: metrics.total_delivered || 0 },
    { name: "Dropped", value: metrics.total_dropped || 0 },
  ];
  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDR */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-semibold">Packet Delivery Ratio</h3>
            <span className="text-xs text-slate-400">Higher is better</span>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="pdr" stroke="#22c55e" strokeWidth={2} dot={false} name="PDR" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Round {latest.round}: PDR = {" "}
            <strong className="text-white">{(latest.pdr * 100).toFixed(1)}%</strong>
          </div>
        </div>

        {/* Alive Nodes */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-semibold">Network Lifetime</h3>
            <span className="text-xs text-slate-400">Network health</span>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAlive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="alive_nodes"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAlive)"
                  name="Alive Nodes"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Round {latest.round}: <strong className="text-white">{latest.alive_nodes}</strong> nodes alive
          </div>
        </div>

        {/* Avg Energy */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-semibold">Avg Residual Energy</h3>
            <span className="text-xs text-slate-400">Energy efficiency</span>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="avg_energy"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEnergy)"
                  name="Avg Energy"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Round {latest.round}: <strong className="text-white">{latest.avg_energy}</strong> avg energy
          </div>
        </div>

        {/* Packet Delivery Breakdown */}
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-semibold">Delivery Breakdown</h3>
            <span className="text-xs text-slate-400">Cumulative totals</span>
          </div>
          <div className="w-full h-[220px] flex items-center justify-center gap-4">
            <div className="h-full w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deliveryData}
                    cx="50%"
                    cy="50%"
                    innerRadius="50%"
                    outerRadius="80%"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {deliveryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend fontSize={12} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-3 w-1/2">
              <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                <p className="text-xs text-slate-400">Delivered</p>
                <p className="text-2xl font-bold text-emerald-400">{metrics.total_delivered}</p>
              </div>
              <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                <p className="text-xs text-slate-400">Dropped</p>
                <p className="text-2xl font-bold text-red-400">{metrics.total_dropped}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
