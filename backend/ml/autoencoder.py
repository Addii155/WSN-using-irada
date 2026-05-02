"""
Autoencoder for anomaly detection using pure NumPy.
Trains on normal behavior to learn a compressed reconstruction.
"""
import numpy as np
from typing import List


class Autoencoder:
    """Simple dense autoencoder with one hidden layer."""

    def __init__(self, input_dim: int = 4, hidden_dim: int = 2, lr: float = 0.01):
        self.input_dim = input_dim
        self.hidden_dim = hidden_dim
        self.lr = lr

        # Xavier-like init
        self.W1 = np.random.randn(input_dim, hidden_dim) * np.sqrt(2.0 / input_dim)
        self.b1 = np.zeros((1, hidden_dim))
        self.W2 = np.random.randn(hidden_dim, input_dim) * np.sqrt(2.0 / hidden_dim)
        self.b2 = np.zeros((1, input_dim))
        self._trained = False

    def encode(self, x: np.ndarray) -> np.ndarray:
        """Sigmoid encoder."""
        return 1 / (1 + np.exp(-(x @ self.W1 + self.b1)))

    def decode(self, h: np.ndarray) -> np.ndarray:
        """Sigmoid decoder."""
        return 1 / (1 + np.exp(-(h @ self.W2 + self.b2)))

    def forward(self, x: np.ndarray) -> np.ndarray:
        self._last_x = x
        self._last_h = self.encode(x)
        self._last_y = self.decode(self._last_h)
        return self._last_y

    def backward(self, target: np.ndarray):
        """MSE backpropagation."""
        y = self._last_y
        h = self._last_h
        x = self._last_x
        m = x.shape[0]

        dy = (y - target) * y * (1 - y)  # sigmoid derivative
        dW2 = (h.T @ dy) / m
        db2 = np.sum(dy, axis=0, keepdims=True) / m

        dh = (dy @ self.W2.T) * h * (1 - h)
        dW1 = (x.T @ dh) / m
        db1 = np.sum(dh, axis=0, keepdims=True) / m

        self.W2 -= self.lr * dW2
        self.b2 -= self.lr * db2
        self.W1 -= self.lr * dW1
        self.b1 -= self.lr * db1

    def train(self, data: List[List[float]], epochs: int = 200, batch_size: int = 32):
        """Train on normal behavior data."""
        X = np.array(data, dtype=np.float32)
        n = X.shape[0]
        for epoch in range(epochs):
            indices = np.random.permutation(n)
            for start in range(0, n, batch_size):
                batch_idx = indices[start:start + batch_size]
                batch = X[batch_idx]
                out = self.forward(batch)
                self.backward(batch)
            # Optional early convergence break not implemented to keep it simple
        self._trained = True

    def reconstruction_error(self, x: List[float]) -> float:
        """Return MSE reconstruction error for a single input vector."""
        vec = np.array(x, dtype=np.float32).reshape(1, -1)
        out = self.forward(vec)
        return float(np.mean((vec - out) ** 2))
