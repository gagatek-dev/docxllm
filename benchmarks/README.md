# Benchmark: initial content, not billing

## Reproduce

From the repository root, using Python 3.10+:

```sh
python benchmarks/measure.py
python benchmarks/measure.py --source examples/demo-project
```

Optional: install `tiktoken` in a separate environment and run `python benchmarks/measure.py --encoding o200k_base`. This measures a named tokenizer only, not a particular provider's actual bill. The tokenizer may download its vocabulary; use an approved environment. The default benchmark requires no network or optional dependencies.

## Recorded synthetic result

The generator creates 80 deterministic Python modules with 30 small functions each and a pre-written entry point. The baseline concatenates all 81 UTF-8 files with filename delimiters; the other variants include the exact visible document text and the selected files, separated by newlines. The example task reads a single module. This corpus is deliberately synthetic and does not establish real-world task success, retrieval accuracy or comparable agent performance.

| Variant | Content bytes (UTF-8) | Reduction vs flat text |
| --- | ---: | ---: |
| All files + filename delimiters | 260,205 | baseline |
| L0 visible manifest | 951 | 99.635% |
| L0 + L1 index | 1,022 | 99.607% |
| L0 + L1 + one source file | 4,160 | 98.401% |

See `results.json` for machine-readable results from the preparation environment. ZIP byte sizes may differ across Python/zlib versions; manifest digits can therefore vary. No provider API was called, no actual token count was measured, and the synthetic result does **not** show 99% lower bills. A small project may see little or negative benefit. Larger tasks may require most or all files.

## Proposed independent evaluation

Compare DOCXLLM against (A) flat full-text upload, (B) a plain ZIP if the host supports it, (C) manual selective file upload, and (D) native agent repository tools. Use the same model, task, corpus and permissions. Run multiple independent trials with cold and warm caches; record model/tool version, initial input tokens, total input/output/cached tokens, tool read bytes, latency, success on objective tests and actual cost where available. Include failures, extraction overhead and unsupported hosts. Report medians and variability rather than selecting the best run. Do not treat logical layer sizes as provider billing data.
