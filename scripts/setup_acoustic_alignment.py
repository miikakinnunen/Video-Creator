#!/usr/bin/env python3
"""Explicit, hash-verified installation of the optional acoustic-refinement model."""
import argparse
import hashlib
import json
import os
import shutil
import tempfile
import urllib.request
from pathlib import Path


def digest(path):
    value = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            value.update(chunk)
    return value.hexdigest()


def main():
    manifest = json.loads((Path(__file__).resolve().parent.parent / 'runtime/narration/runtime-manifest.json').read_text())
    selected = manifest['acousticAlignment']
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model-directory', type=Path)
    parser.add_argument('--source-directory', type=Path, help='Use an already downloaded directory; still verifies all pinned hashes')
    args = parser.parse_args()
    cache = Path(os.environ.get('XDG_CACHE_HOME', str(Path.home() / '.cache'))) / 'video-creator/narration'
    destination = args.model_directory or cache / manifest['cacheLayout']['acousticAlignment']
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists():
        if all((destination / name).is_file() and digest(destination / name) == expected for name, expected in selected['files'].items()):
            print('Pinned acoustic model is already verified: ' + str(destination))
            return
        raise RuntimeError('Existing acoustic cache has invalid bytes. Preserve/rename it, then rerun setup with a fresh destination.')
    temporary = Path(tempfile.mkdtemp(prefix=destination.name + '.partial-', dir=destination.parent))
    try:
        for name, expected in selected['files'].items():
            target = temporary / name
            if args.source_directory:
                shutil.copyfile(args.source_directory / name, target)
            else:
                remote = 'onnx/' + name if name.endswith('.onnx') else name
                url = f"https://huggingface.co/{selected['model']}/resolve/{selected['revision']}/{remote}"
                with urllib.request.urlopen(url, timeout=120) as response, target.open('xb') as stream:
                    shutil.copyfileobj(response, stream)
            if digest(target) != expected:
                raise RuntimeError('Pinned acoustic model hash mismatch: ' + name)
        # Do not overwrite a concurrently installed cache or an operator-owned directory.
        if destination.exists():
            raise RuntimeError('Acoustic cache appeared during setup; verify it and rerun.')
        temporary.rename(destination)
        print('Installed verified acoustic model: ' + str(destination))
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)


if __name__ == '__main__':
    main()
