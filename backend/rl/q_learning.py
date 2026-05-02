"""
Q-learning routing engine.
Each node is a state and each neighbor is an action.
Reward balances energy, trust, delay, and reaching the sink.
"""
import random
from typing import Dict, Optional


class QRouting:
    """Tabular Q-learning for WSN routing decisions."""

    def __init__(self, alpha: float = 0.5, gamma: float = 0.9, default_q: float = 1.0):
        self.alpha = alpha          # learning rate
        self.gamma = gamma          # discount factor
        self.default_q = default_q
        self.q_table: Dict[int, Dict[int, float]] = {}

    def init_states(self, node_ids):
        """Create empty Q-rows for every node state."""
        for nid in node_ids:
            if nid not in self.q_table:
                self.q_table[nid] = {}

    def init_actions(self, state_id: int, action_ids):
        """Register available actions (neighbors) with default Q-value."""
        row = self.q_table.setdefault(state_id, {})
        for a in action_ids:
            if a not in row:
                row[a] = self.default_q

    def choose_action(self, state_id: int, nodes, epsilon: float = 0.1) -> Optional[int]:
        """Epsilon-greedy action selection among alive neighbors."""
        row = self.q_table.get(state_id, {})
        alive_actions = [
            a for a in row.keys()
            if nodes[a].is_alive
        ]
        if not alive_actions:
            # fallback to any alive neighbor even if not in Q-table
            alive_actions = [a for a in nodes[state_id].neighbors if nodes[a].is_alive]
            if not alive_actions:
                return None

        if random.random() < epsilon:
            return random.choice(alive_actions)
        # exploit
        return max(alive_actions, key=lambda a: row.get(a, self.default_q))

    def compute_reward(self, state_id: int, action_id: int, nodes, base_station_id: int) -> float:
        """
        Reward function:
        + large bonus for reaching base station
        - penalty for low residual energy of next hop
        - penalty for low trust score
        - small penalty for distance (delay proxy)
        + small bonus for moving closer to BS
        """
        s = nodes[state_id]
        a = nodes[action_id]

        if not a.is_alive:
            return -10.0

        reward = 0.0

        # Reward reaching BS
        if action_id == base_station_id:
            reward += 50.0
        else:
            # Proximity bonus: closer to BS is better
            dist_improvement = s.hop_distance - a.hop_distance
            reward += dist_improvement * 2.0

        # Energy penalty
        reward -= (1.0 - a.residual_energy_ratio) * 5.0

        # Trust penalty
        reward -= (1.0 - a.trust_score) * 20.0

        # General alive bonus
        reward += 1.0

        return reward

    def update(self, state_id: int, action_id: int, reward: float, nodes, base_station_id: int):
        """Bellman equation Q-update."""
        row = self.q_table.get(state_id, {})
        old_q = row.get(action_id, self.default_q)

        # Estimate best next Q from action_id's neighbors
        next_state_id = action_id
        next_row = self.q_table.get(next_state_id, {})
        alive_next = [nid for nid in next_row.keys() if nodes[nid].is_alive]
        if alive_next:
            max_next_q = max(next_row.get(a, self.default_q) for a in alive_next)
        elif next_state_id == base_station_id:
            max_next_q = 0.0
        else:
            max_next_q = 0.0

        target = reward + self.gamma * max_next_q
        row[action_id] = old_q + self.alpha * (target - old_q)
