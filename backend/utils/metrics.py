"""
Metrics collection and summary for the simulation.
"""
from typing import Dict, List


class MetricsCollector:
    """Tracks per-round performance and computes summary statistics."""

    def __init__(self):
        self.rounds: List[dict] = []
        self.total_packets = 0
        self.total_delivered = 0
        self.total_dropped = 0

    def record_round(self,
                     round_num: int,
                     total_packets: int,
                     delivered: int,
                     dropped: int,
                     alive_nodes: int,
                     avg_energy: float,
                     malicious: List[int],
                     trust_scores: Dict[int, float]):
        pdr = delivered / max(total_packets, 1)
        self.total_packets += total_packets
        self.total_delivered += delivered
        self.total_dropped += dropped
        self.rounds.append({
            "round": round_num,
            "total_packets": total_packets,
            "delivered": delivered,
            "dropped": dropped,
            "pdr": round(pdr, 4),
            "alive_nodes": alive_nodes,
            "avg_energy": round(avg_energy, 2),
            "malicious_count": len(malicious),
            "avg_trust": round(sum(trust_scores.values()) / max(len(trust_scores), 1), 3),
        })

    def get_current_round(self) -> dict:
        return self.rounds[-1] if self.rounds else {}

    def get_summary(self) -> dict:
        overall_pdr = self.total_delivered / max(self.total_packets, 1)
        return {
            "total_packets": self.total_packets,
            "total_delivered": self.total_delivered,
            "total_dropped": self.total_dropped,
            "overall_pdr": round(overall_pdr, 4),
            "rounds": self.rounds,
        }
