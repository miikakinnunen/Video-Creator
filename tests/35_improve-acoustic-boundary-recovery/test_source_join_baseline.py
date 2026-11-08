"""Portable native-frame regression; uses installed pinned Python, no model/cache.

The disposable WAV supplies exact sample-clock ownership, not speech labels.
"""
import importlib.util
from pathlib import Path
import tempfile
import unittest
import wave

spec = importlib.util.spec_from_file_location(
    'acoustic_worker', Path(__file__).resolve().parents[2] / 'scripts/acoustic_boundary_worker.py')
worker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(worker)


class NativeJoinBaseline(unittest.TestCase):
    def test_13_ms_overrun_at_native_wav_join_retains_source_bytes(self):
        with tempfile.TemporaryDirectory(prefix='acoustic-source-join-') as root:
            path = Path(root) / 'source.wav'
            pcm = b'\x00\x20' * 16000
            with wave.open(str(path), 'wb') as wav:
                wav.setnchannels(1)
                wav.setsampwidth(2)
                wav.setframerate(16000)
                wav.writeframes(pcm)
            before = path.read_bytes()
            with wave.open(str(path), 'rb') as wav:
                duration = wav.getnframes() / wav.getframerate()
            self.assertEqual(worker.bound_source_interval(.9, duration + .013, duration), (.9, duration))
            self.assertEqual(worker.bound_source_interval(-.013, .1, duration), (0, .1))
            self.assertEqual(path.read_bytes(), before)

    def test_one_window_limit_and_numerical_tolerance(self):
        for start, end in [(-.025, .1), (-.02500009, .1), (.9, 1.025), (.9, 1.02500009)]:
            with self.subTest(start=start, end=end):
                self.assertEqual(worker.bound_source_interval(start, end, 1), (max(0, start), min(1, end)))

    def test_rejects_larger_empty_reversed_and_nonfinite_support(self):
        for start, end, duration in [(-.0250002, .1, 1), (.9, 1.0250002, 1),
                                     (-.013, -.001, 1), (1.001, 1.013, 1),
                                     (.4, .2, 1), (float('nan'), .2, 1),
                                     (.1, float('inf'), 1), (.1, .2, float('inf')),
                                     (.1, .2, 0)]:
            with self.subTest(start=start, end=end, duration=duration), self.assertRaises(ValueError):
                worker.bound_source_interval(start, end, duration)


if __name__ == '__main__':
    unittest.main()
