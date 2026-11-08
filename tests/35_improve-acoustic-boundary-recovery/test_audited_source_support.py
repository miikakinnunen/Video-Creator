"""Worker-output contract with deterministic external inference and PCM conversion.

Real source WAVs, hashes, CTC path and source intersection execute; fake ONNX
logits are transport/frame controls, never evidence of actual safe speech.
"""
import hashlib
import importlib.util
import json
from pathlib import Path
import platform
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch
import wave

import numpy as np
import onnxruntime as ort

spec = importlib.util.spec_from_file_location(
    'audited_acoustic_worker', Path(__file__).resolve().parents[2] / 'scripts/acoustic_boundary_worker.py')
worker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(worker)


class AuditedWorkerSupport(unittest.TestCase):
    def verify(self, labels, crop_start):
        with tempfile.TemporaryDirectory(prefix='audited-native-join-') as root:
            root = Path(root)
            model = root / 'model'
            model.mkdir()
            files = {'config.json': {'conv_stride': [5, 2, 2, 2, 2, 2, 2],
                                     'conv_kernel': [10, 3, 3, 3, 3, 2, 2]},
                     'vocab.json': {'<pad>': 0, 'A': 1, '|': 2, 'B': 3},
                     'preprocessor_config.json': {}}
            for name, value in files.items():
                (model / name).write_text(json.dumps(value))
            (model / 'model_quantized.onnx').write_bytes(b'controlled-external-inference')
            manifest = {'python': platform.python_version(),
                        'packages': {'numpy': np.__version__, 'onnxruntime': ort.__version__},
                        'acousticAlignment': {'files': {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                                                       for p in model.iterdir()}}}
            sources = []
            before = {}
            for index in range(2):
                path = root / f'source-{index}.wav'
                with wave.open(str(path), 'wb') as wav:
                    wav.setnchannels(1)
                    wav.setsampwidth(2)
                    wav.setframerate(16000)
                    wav.writeframes(b'\x00\x20' * 16000)
                before[path] = path.read_bytes()
                sources.append(dict(segmentId=f'source-{index}', audioFile=str(path),
                                    inputAudioHash='sha256:' + hashlib.sha256(before[path]).hexdigest(),
                                    sampleRate=16000, channels=1, frameCount=16000, offsetSeconds=index))
            groups = [dict(referenceText='A', wordIds=['out'], segmentId='source-0'),
                      dict(referenceText='B', wordIds=['in'], segmentId='source-1')]
            crops = [dict(paddingSeconds=padding, sourceStartSeconds=crop_start,
                          ranges=[dict(segmentId='source-0', startFrame=round(crop_start * 16000), endFrame=16000),
                                  dict(segmentId='source-1', startFrame=0, endFrame=1600)], groups=groups)
                     for padding in [.1, .18]]
            context = dict(outgoingSceneId='out-scene', incomingSceneId='in-scene',
                           outgoingWordId='out', incomingWordId='in',
                           outgoingSegmentId='source-0', incomingSegmentId='source-1', crops=crops)
            logits = np.full((1, len(labels), 4), -20, dtype=np.float32)
            for frame, label in enumerate(labels):
                logits[0, frame, label] = 20
            inference = SimpleNamespace(get_inputs=lambda: [SimpleNamespace(name='input_values')],
                                        run=lambda *_: [logits])
            original_read = Path.read_text

            def read_text(path, *args, **kwargs):
                if path.name == 'runtime-manifest.json':
                    return json.dumps(manifest)
                return original_read(path, *args, **kwargs)

            try:
                with patch.object(Path, 'read_text', read_text), \
                        patch.object(ort, 'InferenceSession', return_value=inference), \
                        patch.object(worker.subprocess, 'run', return_value=SimpleNamespace(
                            stdout=np.zeros(4096, dtype='<f4').tobytes())):
                    return worker.verify(dict(modelDirectory=str(model), sources=sources, contexts=[context]))
            finally:
                for path, content in before.items():
                    self.assertEqual(path.read_bytes(), content)

    def test_outgoing_window_overrun_retains_original_and_intersected_support(self):
        result = self.verify([1, 1, 1, 2, 3], .948)
        for crop in result['boundaries'][0]['crops']:
            word = crop['outgoing']
            self.assertAlmostEqual(word['originalSupport']['startSeconds'], .948)
            self.assertAlmostEqual(word['originalSupport']['endSeconds'], 1.013)
            self.assertEqual(word['intersectedSupport'], dict(startSeconds=.948, endSeconds=1.0))
            self.assertEqual((word['startSeconds'], word['endSeconds']), (.948, 1.0))
            self.assertEqual(word['wordId'], 'out')
            self.assertEqual(word['referenceText'], 'A')

    def test_incoming_window_overrun_retains_negative_model_clock_only_in_original(self):
        result = self.verify([1, 2, 3], .947)
        for crop in result['boundaries'][0]['crops']:
            word = crop['incoming']
            self.assertAlmostEqual(word['originalSupport']['startSeconds'], -.013)
            self.assertAlmostEqual(word['originalSupport']['endSeconds'], .012)
            self.assertEqual(word['intersectedSupport']['startSeconds'], 0)
            self.assertAlmostEqual(word['intersectedSupport']['endSeconds'], .012)
            self.assertEqual(word['startSeconds'], 0)

    def test_larger_overrun_and_empty_native_support_still_fail(self):
        for labels, crop_start in [([1, 1, 1, 1, 2, 3], .948), ([1, 2, 3], .9)]:
            with self.subTest(labels=labels, crop_start=crop_start), self.assertRaises(ValueError):
                self.verify(labels, crop_start)


if __name__ == '__main__':
    unittest.main()
