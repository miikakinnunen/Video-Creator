"""Run with runtime/narration/.venv/bin/python -m unittest discover
-s tests/29_add-natural-scene-pauses -p test_acoustic_source_bounds.py.
"""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    'acoustic_worker', Path(__file__).resolve().parents[2] / 'scripts/acoustic_boundary_worker.py')
worker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(worker)


class SourceFrameBoundsTest(unittest.TestCase):
    def test_preserves_interior_interval(self):
        self.assertEqual(worker.bound_source_interval(.2, .4, 1), (.2, .4))

    def test_intersects_window_straddling_start(self):
        self.assertEqual(worker.bound_source_interval(-.0133333333, .1116666667, 1), (0, .1116666667))

    def test_intersects_window_straddling_end(self):
        self.assertEqual(worker.bound_source_interval(.9, 1.02, 1), (.9, 1))

    def test_rejects_large_overruns_and_missing_support(self):
        for start, end, duration in [(-.04, .2, 1), (.9, 1.04, 1), (-.02, -.01, 1), (1.01, 1.02, 1), (.4, .2, 1), (float('nan'), .2, 1)]:
            with self.subTest(start=start, end=end), self.assertRaises(ValueError):
                worker.bound_source_interval(start, end, duration)
