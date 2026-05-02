# IRADA - Smart Secure WSN

A complete full-stack simulation and dashboard for a **Smart Secure Wireless Sensor Network (WSN)** using **IRADA** (Integrated Routing and Anomaly Detection Architecture).

This project demonstrates:
- **Autoencoder-based anomaly detection** (unsupervised ML)
- **Trust scoring** of sensor nodes with visual trust bars
- **Q-learning routing** to avoid malicious nodes and optimize energy
- **Interactive React dashboard** with live network graph, node inspector, metrics, and comparison tables

**[Live Preview]** Run the backend and frontend locally to see the full dashboard.

---

## Screenshot Overview

| Component | Description |
|-----------|-------------|
| **Pipeline Cards** | Visual 6-step pipeline showing how IRADA works |
| **Network Graph** | Interactive vis-network graph with click-to-inspect nodes |
| **Stats Cards** | Live counters for round, PDR, alive nodes, energy, etc. |
| **Metrics Charts** | Area charts for PDR, alive nodes, energy; pie chart for delivered vs dropped |
| **Node Inspector** | Tabular view of all nodes with trust-score color bars and live status |
| **Comparison Table** | Detailed side-by-side comparison of IRADA vs Baseline routing |

---

## Architecture Overview

```
Backend (Python + FastAPI)
  simulation/
    node.py          -> Node behavior, features, energy
    network.py       -> Topology, packet simulation, IRADA pipeline
  ml/
    autoencoder.py   -> NumPy autoencoder for anomaly detection
    trust.py         -> Trust score from reconstruction error
  rl/
    q_learning.py    -> Tabular Q-learning routing engine
  utils/
    metrics.py       -> Per-round PDR, energy, alive nodes tracking
  main.py            -> FastAPI REST server

Frontend (React + Tailwind + Recharts + vis-network)
  src/
    pages/Home.jsx
    components/
      NetworkGraph.jsx        -> Interactive graph with click-to-inspect
      MetricsDashboard.jsx    -> Area, line, and pie charts
      StatsCards.jsx          -> Live metric counters
      LegendPanel.jsx         -> 6-step IRADA pipeline explanation
      NodeInspector.jsx       -> Sortable node table with trust bars
      ComparisonTable.jsx     -> IRADA vs Baseline comparison
    api/simulation.js
```

---

## How IRADA Works (6 Steps)

1. **Network Topology**
   - 40-100 sensor nodes randomly placed in a 2D field
   - Each node has energy, transmission rate, drop rate, and neighbors

2. **Attack Simulation**
   - Some nodes are randomly marked as malicious
   - They perform blackhole attacks (drop packets) or fake routing

3. **Autoencoder**
   - An unsupervised autoencoder is trained on normal node behavior
   - It takes the vector `[tx_rate, drop_rate, residual_energy, hop_distance]` and outputs a reconstruction error

4. **Trust Score**
   - Higher reconstruction error means suspicious behavior
   - We convert it into a trust score: `trust = 1 - min(error / threshold, 1)`

5. **Q-Learning Routing**
   - Each node is a state, neighbors are actions
   - The reward function penalizes low energy and low trust, rewards reaching the Base Station
   - Uses the Bellman equation

6. **Performance**
   - Metrics tracked: Packet Delivery Ratio (PDR), alive nodes, energy consumption, and detection accuracy

---

## Setup Steps

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+

### Backend

```bash
cd backend
pip install -r requirements.txt
# Make sure no old uvicorn process is running
# Windows:
#   taskkill /F /IM python.exe
# Linux/macOS:
#   pkill -f uvicorn
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Usage

1. **Initialize** the network with your preferred settings (nodes, attack %)
2. **Toggle** between "With IRADA (Secure)" and "Without IRADA (Baseline)"
3. **Step** through rounds one at a time to observe gradual learning
4. **Run 10 / Run 50** to batch-run rounds quickly
5. **Click on nodes** in the graph to inspect their live stats
6. **Observe** the comparison table to see how IRADA beats baseline

### Node Colors in Graph

| Color | Meaning |
|-------|---------|
| 🔵 Blue | Base Station |
| 🟢 Green | Normal, Alive Node |
| 🔴 Red | Malicious Node |
| ⚪ Grey | Dead Node |

---

## Performance Metrics

- **Packet Delivery Ratio (PDR)**
- **Alive nodes over rounds** (network lifetime)
- **Average energy consumption**
- **Delivered vs Dropped packets**
- **Malicious node detection accuracy** (via trust scores)

---

## Project Structure

```
project/
├── backend/
│   ├── main.py                  # FastAPI REST server
│   ├── requirements.txt           # Python deps
│   ├── start.ps1                # Windows start script
│   ├── start.sh                 # Unix start script
│   ├── simulation/
│   │   ├── node.py              # Sensor node model
│   │   └── network.py           # WSN simulation engine
│   ├── ml/
│   │   ├── autoencoder.py       # NumPy autoencoder
│   │   └── trust.py             # Trust score calculator
│   ├── rl/
│   │   └── q_learning.py        # Tabular Q-learning
│   └── utils/
│       └── metrics.py           # Round metrics collector
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   └── Home.jsx         # Main dashboard page
│   │   ├── components/
│   │   │   ├── NetworkGraph.jsx
│   │   │   ├── MetricsDashboard.jsx
│   │   │   ├── StatsCards.jsx
│   │   │   ├── LegendPanel.jsx
│   │   │   ├── NodeInspector.jsx
│   │   │   └── ComparisonTable.jsx
│   │   ├── api/
│   │   │   └── simulation.js    # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Simulation | Python, NumPy, NetworkX |
| ML | NumPy autoencoder (no PyTorch/TF dependency) |
| RL | Custom Q-learning (tabular) |
| API | FastAPI + Uvicorn |
| Frontend | React 18 (Vite) + Tailwind CSS v4 |
| Charts | Recharts (Area, Line, Pie) |
| Graph Viz | vis-network |

---

## Future Enhancements

- WebSocket-based real-time simulation streaming
- CSV export of round metrics
- Dynamic node count during simulation
- More attack models (greyhole, selective forwarding)
- Trust-score distribution histogram
