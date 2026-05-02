"""
Network simulation orchestrator.
Creates the topology, runs packet transmission rounds,
triggers autoencoder and Q-learning updates.
"""
import random
from typing import Dict, List, Optional, Tuple

from backend.simulation.node import Node
from backend.ml.autoencoder import Autoencoder
from backend.ml.trust import TrustManager
from backend.rl.q_learning import QRouting
from backend.utils.metrics import MetricsCollector


class Network:
    """Manages the WSN topology, simulation rounds, and IRADA pipeline."""

    def __init__(self,
                 num_nodes: int = 60,
                 field_size: Tuple[float, float] = (500, 500),
                 comm_range: float = 80.0,
                 attack_percent: float = 10.0,
                 initial_energy: float = 100.0,
                 packets_per_round: int = 200,
                 use_irada: bool = True):
        self.num_nodes = num_nodes
        self.field_size = field_size
        self.comm_range = comm_range
        self.attack_percent = attack_percent
        self.initial_energy = initial_energy
        self.packets_per_round = packets_per_round
        self.use_irada = use_irada

        self.nodes: Dict[int, Node] = {}
        self.base_station_id: int = -1
        self.round = 0

        # IRADA modules
        self.autoencoder = Autoencoder()
        self.trust_manager = TrustManager(threshold=0.15)
        self.router = QRouting()
        self.metrics = MetricsCollector()

        self._init_topology()

    # ------------------------------------------------------------------
    # Topology creation
    # ------------------------------------------------------------------
    def _init_topology(self):
        """Create nodes and base station, assign neighbors."""
        w, h = self.field_size
        # sensor nodes
        for i in range(self.num_nodes):
            x = random.uniform(0, w)
            y = random.uniform(0, h)
            self.nodes[i] = Node(
                node_id=i,
                x=x,
                y=y,
                initial_energy=self.initial_energy,
                comm_range=self.comm_range,
                is_base_station=False,
                is_malicious=False,
            )

        # base station placed at center
        bs_id = self.num_nodes
        self.base_station_id = bs_id
        self.nodes[bs_id] = Node(
            node_id=bs_id,
            x=w / 2,
            y=h / 2,
            initial_energy=1000.0,
            comm_range=1000.0,  # effectively global
            is_base_station=True,
            is_malicious=False,
        )
        self.num_nodes += 1  # include BS in count for loops

        self._assign_neighbors()
        self._mark_malicious()
        self._compute_hop_distances()

        # Initialize Q-table with all node IDs as states and neighbors as actions
        all_ids = list(self.nodes.keys())
        self.router.init_states(all_ids)
        for nid, node in self.nodes.items():
            if not node.is_base_station:
                self.router.init_actions(nid, node.neighbors)

        # Pre-train autoencoder on normal benign node profiles (before attacks)
        self._pretrain_autoencoder()

    def _assign_neighbors(self):
        """Build adjacency list based on Euclidean distance."""
        ids = list(self.nodes.keys())
        for i in ids:
            node = self.nodes[i]
            for j in ids:
                if i == j:
                    continue
                other = self.nodes[j]
                if node.distance_to(other) <= node.comm_range:
                    node.neighbors.append(j)
            # Ensure each non-BS node has at least one neighbor toward BS
            if not node.is_base_station and len(node.neighbors) == 0:
                closest = min(
                    (k for k in ids if k != i),
                    key=lambda k: node.distance_to(self.nodes[k])
                )
                node.neighbors.append(closest)

    def _mark_malicious(self):
        """Randomly mark a percentage of sensor nodes as malicious."""
        sensor_ids = [i for i, n in self.nodes.items() if not n.is_base_station]
        num_mal = max(1, int(len(sensor_ids) * self.attack_percent / 100.0))
        mal_ids = random.sample(sensor_ids, num_mal)
        for mid in mal_ids:
            self.nodes[mid].is_malicious = True

    def _compute_hop_distances(self):
        """BFS from base station to assign hop counts."""
        bs = self.nodes[self.base_station_id]
        bs.hop_distance = 0
        visited = {self.base_station_id}
        queue = [self.base_station_id]
        while queue:
            cur_id = queue.pop(0)
            cur = self.nodes[cur_id]
            for nb in cur.neighbors:
                if nb not in visited:
                    visited.add(nb)
                    self.nodes[nb].hop_distance = cur.hop_distance + 1
                    queue.append(nb)
        # Fallback for isolated sensors
        for node in self.nodes.values():
            if node.hop_distance == 0 and not node.is_base_station:
                node.hop_distance = 1

    def _pretrain_autoencoder(self):
        """Generate synthetic normal data and train the autoencoder."""
        normal_data = []
        for _ in range(500):
            tx = random.uniform(0.7, 1.0)
            drop = random.uniform(0.0, 0.05)
            energy = random.uniform(0.5, 1.0)
            hop = random.uniform(1, 10)
            normal_data.append([tx, drop, energy, hop / 10.0])
        self.autoencoder.train(normal_data, epochs=100)

    # ------------------------------------------------------------------
    # Simulation round
    # ------------------------------------------------------------------
    def step(self) -> dict:
        """Run one round of packet generation, routing, and metric collection."""
        self.round += 1
        alive_before = sum(1 for n in self.nodes.values() if n.is_alive and not n.is_base_station)

        # --- 1. Generate packets ---
        sensors = [n for n in self.nodes.values() if not n.is_base_station and n.is_alive]
        packets = []
        for _ in range(self.packets_per_round):
            if not sensors:
                break
            src = random.choice(sensors)
            packets.append(src.node_id)

        # --- 2. Route each packet ---
        delivered = 0
        dropped = 0
        for src_id in packets:
            success = self._route_packet(src_id)
            if success:
                delivered += 1
            else:
                dropped += 1

        # --- 3. Update features and autoencoder ---
        self._update_node_features()
        self._detect_anomalies()

        # --- 4. Update Q-learning ---
        if self.use_irada:
            self._update_q_routing()

        # --- 5. Collect metrics ---
        alive_after = sum(1 for n in self.nodes.values() if n.is_alive and not n.is_base_station)
        self.metrics.record_round(
            round_num=self.round,
            total_packets=len(packets),
            delivered=delivered,
            dropped=dropped,
            alive_nodes=alive_after,
            avg_energy=self._avg_energy(),
            malicious=[n.node_id for n in self.nodes.values() if n.is_malicious],
            trust_scores={n.node_id: n.trust_score for n in self.nodes.values() if not n.is_base_station},
        )

        return self.metrics.get_current_round()

    def _route_packet(self, src_id: int) -> bool:
        """
        Route a packet from src to base station.
        If use_irada is True, use Q-learning policy with trust scores.
        Otherwise use greedy shortest-hop path (baseline).
        """
        current = src_id
        visited = set()
        path = [current]
        max_hops = self.num_nodes * 2  # safety cap

        while current != self.base_station_id:
            if current in visited or len(path) > max_hops:
                return False
            visited.add(current)
            node = self.nodes[current]
            if not node.is_alive:
                # Node dead mid-route
                node.packets_dropped += 1
                return False

            # Decide next hop
            if self.use_irada:
                next_hop = self.router.choose_action(
                    current,
                    self.nodes,
                    epsilon=0.1
                )
            else:
                next_hop = self._greedy_next(current)

            if next_hop is None:
                node.packets_dropped += 1
                return False

            # Packet transmission energy cost
            node.consume_energy(0.05)
            node.packets_sent += 1
            self.nodes[next_hop].packets_received += 1

            # Malicious behavior at next_hop
            if self.nodes[next_hop].is_malicious:
                # Blackhole: chance to drop
                if random.random() < 0.6:
                    self.nodes[next_hop].packets_dropped += 1
                    return False
                # Fake routing: chance to send to bad neighbor
                if random.random() < 0.3:
                    bad = self._pick_bad_neighbor(next_hop)
                    if bad is not None:
                        current = bad
                        path.append(current)
                        continue

            current = next_hop
            path.append(current)

        return True

    def _greedy_next(self, node_id: int) -> Optional[int]:
        """Baseline greedy: choose neighbor with smallest hop_distance."""
        candidates = [
            nid for nid in self.nodes[node_id].neighbors
            if self.nodes[nid].is_alive
        ]
        if not candidates:
            return None
        return min(candidates, key=lambda nid: self.nodes[nid].hop_distance)

    def _pick_bad_neighbor(self, node_id: int) -> Optional[int]:
        """Used by malicious nodes to misroute."""
        bad = [nid for nid in self.nodes[node_id].neighbors
               if nid != self.base_station_id and self.nodes[nid].is_malicious]
        if bad:
            return random.choice(bad)
        all_nb = [nid for nid in self.nodes[node_id].neighbors if nid != self.base_station_id]
        if all_nb:
            return random.choice(all_nb)
        return None

    def _update_node_features(self):
        for node in self.nodes.values():
            if not node.is_base_station:
                node.update_features()

    def _detect_anomalies(self):
        """Run autoencoder on every node, update trust scores."""
        for node in self.nodes.values():
            if node.is_base_station:
                continue
            vec = node.get_feature_vector()
            err = self.autoencoder.reconstruction_error(vec)
            node.reconstruction_error = err
            node.trust_score = self.trust_manager.compute_trust(err)

    def _update_q_routing(self):
        """Train Q-table using recent per-node experience simulated here."""
        # We simulate mini-episodes: for each alive node, pick a neighbor,
        # estimate reward, and run a Q-update.
        for nid, node in self.nodes.items():
            if node.is_base_station or not node.is_alive:
                continue
            for act in node.neighbors:
                reward = self.router.compute_reward(nid, act, self.nodes, self.base_station_id)
                self.router.update(nid, act, reward, self.nodes, self.base_station_id)

    def _avg_energy(self) -> float:
        sensors = [n for n in self.nodes.values() if not n.is_base_station]
        if not sensors:
            return 0.0
        return sum(n.energy for n in sensors) / len(sensors)

    # ------------------------------------------------------------------
    # API helpers
    # ------------------------------------------------------------------
    def get_graph(self) -> dict:
        """Return nodes and edges for frontend graph visualization."""
        nodes = [n.to_dict() for n in self.nodes.values()]
        edges = []
        for n in self.nodes.values():
            for nb in n.neighbors:
                if n.node_id < nb:  # avoid duplicates
                    edges.append({"source": n.node_id, "target": nb})
        return {"nodes": nodes, "edges": edges}

    def get_metrics(self) -> dict:
        return self.metrics.get_summary()

    def reset(self):
        """Rebuild topology with current parameters."""
        self.nodes.clear()
        self.round = 0
        self.metrics = MetricsCollector()
        self.router = QRouting()
        self.autoencoder = Autoencoder()
        self._init_topology()

    def set_params(self, num_nodes=None, attack_percent=None, use_irada=None):
        if num_nodes is not None:
            self.num_nodes = num_nodes
        if attack_percent is not None:
            self.attack_percent = attack_percent
        if use_irada is not None:
            self.use_irada = use_irada
        self.reset()
