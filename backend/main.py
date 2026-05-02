"""
FastAPI application for the IRADA WSN simulation.
Provides REST endpoints to control simulation, fetch graph/metrics, and run rounds.
"""
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict

from backend.simulation.network import Network

app = FastAPI(title="IRADA WSN Backend", version="1.0.0")

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global simulation instance (simple singleton for this project)
sim: Optional[Network] = None

class SimConfig(BaseModel):
    num_nodes: int = 60
    attack_percent: float = 10.0
    use_irada: bool = True

class StepResponse(BaseModel):
    status: str
    round: int
    metrics: dict
    graph: dict

@app.post("/init")
def init_simulation(config: SimConfig):
    global sim
    sim = Network(
        num_nodes=config.num_nodes,
        attack_percent=config.attack_percent,
        use_irada=config.use_irada,
    )
    return {"status": "initialized", "config": config.model_dump()}

@app.post("/step")
def step_simulation():
    global sim
    if sim is None:
        raise HTTPException(status_code=400, detail="Simulation not initialized. Call /init first.")
    metrics = sim.step()
    graph = sim.get_graph()
    return {
        "status": "ok",
        "round": sim.round,
        "metrics": metrics,
        "graph": graph,
    }

@app.post("/run/{rounds}")
def run_multiple(rounds: int):
    global sim
    if sim is None:
        raise HTTPException(status_code=400, detail="Simulation not initialized. Call /init first.")
    for _ in range(rounds):
        sim.step()
    return {
        "status": "ok",
        "completed_rounds": rounds,
        "current_round": sim.round,
        "metrics": sim.get_metrics(),
        "graph": sim.get_graph(),
    }

@app.get("/graph")
def get_graph():
    global sim
    if sim is None:
        raise HTTPException(status_code=400, detail="Simulation not initialized. Call /init first.")
    return sim.get_graph()

@app.get("/metrics")
def get_metrics():
    global sim
    if sim is None:
        raise HTTPException(status_code=400, detail="Simulation not initialized. Call /init first.")
    return sim.get_metrics()

@app.get("/nodes")
def get_nodes():
    global sim
    if sim is None:
        raise HTTPException(status_code=400, detail="Simulation not initialized. Call /init first.")
    return [n.to_dict() for n in sim.nodes.values()]

@app.post("/reset")
def reset_simulation(config: SimConfig):
    global sim
    sim = Network(
        num_nodes=config.num_nodes,
        attack_percent=config.attack_percent,
        use_irada=config.use_irada,
    )
    return {"status": "reset", "config": config.model_dump()}
