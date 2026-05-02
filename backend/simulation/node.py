"""
Node module for the WSN simulation.
Each sensor node has properties like energy, position, transmission rate, and behavior flags.
"""
import random
from typing import List, Tuple, Optional

class Node:
    """Represents a single sensor node in the Wireless Sensor Network."""

    def __init__(self, node_id: int, x: float, y: float,
                 initial_energy: float = 100.0,
                 comm_range: float = 50.0,
                 is_base_station: bool = False,
                 is_malicious: bool = False):
        self.node_id = node_id
        self.x = x
        self.y = y
        self.initial_energy = initial_energy
        self.energy = initial_energy
        self.comm_range = comm_range
        self.is_base_station = is_base_station
        self.is_malicious = is_malicious

        # Metrics for simulation and ML
        self.packets_sent = 0
        self.packets_dropped = 0
        self.packets_received = 0
        self.total_tx_energy = 0.0
        self.hop_distance = 0  # computed by routing
        self.neighbors: List[int] = []

        # Behavioral features
        self.tx_rate = 0.0
        self.drop_rate = 0.0
        self.residual_energy_ratio = 1.0

        # Trust score from Autoencoder
        self.trust_score = 1.0
        self.reconstruction_error = 0.0

        # Routing state
        self.is_alive = True

    def distance_to(self, other: 'Node') -> float:
        """Euclidean distance to another node."""
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

    def update_features(self):
        """Update behavioral features used by the autoencoder."""
        total = self.packets_sent + self.packets_received
        self.tx_rate = self.packets_sent / max(total, 1)
        self.drop_rate = self.packets_dropped / max(self.packets_sent + self.packets_dropped, 1)
        self.residual_energy_ratio = self.energy / max(self.initial_energy, 1)

    def get_feature_vector(self) -> List[float]:
        """Return feature vector for autoencoder input."""
        self.update_features()
        # [tx_rate, drop_rate, residual_energy, hop_distance]
        return [
            self.tx_rate,
            self.drop_rate,
            self.residual_energy_ratio,
            self.hop_distance / 10.0  # normalize roughly
        ]

    def consume_energy(self, amount: float):
        """Deduct energy and mark dead if depleted."""
        self.energy -= amount
        self.energy = max(0.0, self.energy)
        self.is_alive = self.energy > 0

    def reset_metrics(self):
        """Reset per-round packet metrics."""
        self.packets_sent = 0
        self.packets_dropped = 0
        self.packets_received = 0

    def to_dict(self) -> dict:
        """Serialize node state to a dictionary for API."""
        self.update_features()
        return {
            "id": self.node_id,
            "x": self.x,
            "y": self.y,
            "energy": round(self.energy, 2),
            "initial_energy": self.initial_energy,
            "is_base_station": self.is_base_station,
            "is_malicious": self.is_malicious,
            "is_alive": self.is_alive,
            "trust_score": round(self.trust_score, 3),
            "reconstruction_error": round(self.reconstruction_error, 6),
            "tx_rate": round(self.tx_rate, 3),
            "drop_rate": round(self.drop_rate, 3),
            "neighbors": self.neighbors,
            "hop_distance": self.hop_distance,
        }
