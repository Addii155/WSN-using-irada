const API_BASE = "https://wsn-using-irada.onrender.com";

export async function initSimulation(config) {
  const res = await fetch(`${API_BASE}/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  return res.json();
}

export async function resetSimulation(config) {
  const res = await fetch(`${API_BASE}/reset`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  return res.json();
}

export async function stepSimulation() {
  const res = await fetch(`${API_BASE}/step`, { method: "POST" });
  return res.json();
}

export async function runRounds(rounds) {
  const res = await fetch(`${API_BASE}/run/${rounds}`, { method: "POST" });
  return res.json();
}

export async function getGraph() {
  const res = await fetch(`${API_BASE}/graph`);
  return res.json();
}

export async function getMetrics() {
  const res = await fetch(`${API_BASE}/metrics`);
  return res.json();
}
