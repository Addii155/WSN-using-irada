export default function StatsCards({ metrics, currentRound }) {
  const latest =
    metrics?.rounds?.length > 0
      ? metrics.rounds[metrics.rounds.length - 1]
      : null;

  const cardClass =
    "bg-slate-800 rounded-xl p-5 border border-slate-700 flex flex-col items-center justify-center";
  const labelClass = "text-sm text-slate-400 uppercase tracking-wider font-semibold";
  const valueClass = "text-3xl font-bold mt-1";

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div className={cardClass}>
        <div className={labelClass}>Round</div>
        <div className={`${valueClass} text-white`}>{currentRound || 0}</div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Overall PDR</div>
        <div
          className={`${valueClass} ${
            latest && latest.pdr > 0.5 ? "text-emerald-400" : "text-amber-400"
          }`}
        >
          {metrics?.overall_pdr ? (metrics.overall_pdr * 100).toFixed(1) : "0.0"}%
        </div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Alive Nodes</div>
        <div className={`${valueClass} text-blue-400`}>
          {latest?.alive_nodes ?? "-"}
        </div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Malicious Count</div>
        <div className={`${valueClass} text-red-400`}>
          {latest?.malicious_count ?? "-"}
        </div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Total Packets</div>
        <div className={`${valueClass} text-white`}>{metrics?.total_packets ?? 0}</div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Delivered</div>
        <div className={`${valueClass} text-emerald-400`}>{metrics?.total_delivered ?? 0}</div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Dropped</div>
        <div className={`${valueClass} text-red-400`}>{metrics?.total_dropped ?? 0}</div>
      </div>

      <div className={cardClass}>
        <div className={labelClass}>Avg Energy</div>
        <div className={`${valueClass} text-yellow-400`}>
          {latest?.avg_energy ? latest.avg_energy.toFixed(1) : "-"}
        </div>
      </div>
    </div>
  );
}
