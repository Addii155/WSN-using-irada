"""Quick test of the simulation backend."""
from backend.simulation.network import Network

n = Network(num_nodes=20, attack_percent=10)
m = n.step()
print('Round', n.round, 'PDR', m['pdr'], 'Alive', m['alive_nodes'])

for i in range(5):
    m = n.step()
    print('Round', n.round, 'PDR', m['pdr'], 'Alive', m['alive_nodes'])

print('Graph nodes:', len(n.get_graph()['nodes']))
print('Summary:', n.get_metrics()['overall_pdr'])
