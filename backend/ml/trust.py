"""
Trust score computation from autoencoder reconstruction error.
"""


class TrustManager:
    """Converts reconstruction error into a [0,1] trust score."""

    def __init__(self, threshold: float = 0.15):
        self.threshold = threshold

    def compute_trust(self, error: float) -> float:
        """
        Higher error = lower trust.
        trust = 1 - min(error / threshold, 1)
        """
        normalized = min(error / self.threshold, 1.0)
        return max(0.0, 1.0 - normalized)
