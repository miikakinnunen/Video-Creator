# Local narration runtime

The production narration runtime uses a project-local uv environment and a
machine-local model cache. Model paths and Python environment paths must never
be written into project artifacts.

## Supported baseline

- Linux x86_64 with CPU inference
- CPython 3.12.13, provisioned by uv
- `kokoro-onnx` 0.5.0 with Kokoro v1.0 int8 and voice `af_heart`
- `faster-whisper` 1.2.1 with `Systran/faster-whisper-tiny.en` at revision
  `0d3d19a32d3338f10357c0889762bd8d64bbdeba`
- FFprobe 4.4.2 or a compatible newer release on `PATH`

The English G2P packages are pinned in `runtime/narration/uv.lock`. Other
languages are optional and unsupported until their language tooling and a
representative smoke test are added.

## Clean-machine setup

Install uv and FFmpeg/FFprobe, then create the pinned environment:

```bash
uv sync --project runtime/narration
```

Use `${XDG_CACHE_HOME:-~/.cache}/video-creator/narration` as the cache root.
Create `kokoro-v1.0/` beneath it and download the release assets:

```bash
wget -O kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
wget -O voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

Download the alignment model into
`alignment/faster-whisper-tiny.en-0d3d19a/`:

```bash
uv run --project runtime/narration hf download Systran/faster-whisper-tiny.en --revision 0d3d19a32d3338f10357c0889762bd8d64bbdeba --local-dir alignment/faster-whisper-tiny.en-0d3d19a
```

The exact expected checksums and portable cache layout are recorded in
`runtime/narration/runtime-manifest.json`.

## Offline verification

After the packages and models have been downloaded once, disconnect from the
network and run:

```bash
npm run verify:narration-runtime
```

The command performs no downloads. It reports `usable` only when Python,
packages, model checksums, voice data, alignment files, language tooling, and
FFprobe are present. Every failure includes a stable issue code, remediation,
and this document's path.

## Recovery

If verification reports a checksum issue, remove only the named cached asset
and download it again. If packages drift, rerun `uv sync --project
runtime/narration`. If the cache is removed, repeat the model download steps;
project artifacts do not contain or depend on absolute cache paths.
