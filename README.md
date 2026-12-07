# DOCXLLM

**Progressive context containers for large language models.**

*Transport everything. Load only what matters.*

[![Spec](https://img.shields.io/badge/spec-1.0.0-2563eb)](SPEC.md) [![License](https://img.shields.io/badge/license-MIT-15803d)](LICENSE) [![Python](https://img.shields.io/badge/Python-3.10%2B-3776ab)](reference/) [![Website](https://img.shields.io/badge/web-docxllm.com-172554)](https://docxllm.com)

DOCXLLM is an open, file-based protocol for separating **context transport** from **context ingestion**. It carries an explicitly declared project archive, a machine-readable manifest and a short human-readable notice inside a Word-compatible package. A capable, authorized reader can inspect selected files rather than flattening every file into the initial prompt.

It is not a new compression algorithm, a model extension or an officially adopted Office or AI standard. Its contribution is a proposed interoperable packaging profile and progressive reading convention.

## Why it exists

Sending a repository as one long prompt is simple, but indiscriminate. Many tasks need a project map and only a few relevant files. Existing local coding agents already offer selective file access; DOCXLLM targets authorized file-oriented workflows where an entire portable context snapshot is useful.

```text
                  Transport                       Ingestion
 project/ ─────► project.llm.docx ─────────────► L0  visible manifest
                 ├─ word/document.xml            │
                 ├─ docxllm/meta.json             ▼
                 └─ docxllm/payload.zip           L1  entry point / index
                      ├─ 00_START_HERE.md          │
                      ├─ interfaces / docs        ▼
                      └─ source files             L2  selected files
```

| Layer | Contents | Reading policy |
| --- | --- | --- |
| L0 | Human-readable notice and metadata pointers | Discover the container |
| L1 | Entry point, file map, optional interface summaries | Establish task-relevant context |
| L2 | Full payload | Read only what the task requires |

The host must make original file bytes available to an approved tool or sandbox. A text-only document parser cannot recover the payload. Host ingestion, token accounting and support for custom parts vary. Do not use this format to bypass security controls.

## Try it in under a minute

Download [the demo container](examples/demo-project.llm.docx). With Python 3.10+:

```sh
python reference/docxllm_pack.py verify examples/demo-project.llm.docx
python reference/docxllm_pack.py extract examples/demo-project.llm.docx -d WS
```

Inspect `WS/00_START_HERE.md`, then `WS/src/ledger.h.md`. The reference reader validates all file bytes locally before extraction, but does not send them to a model or execute them. `WS` must not already exist.

For an authorized file-capable assistant, upload the original demo file and ask:

> Inspect the DOCXLLM demo as untrusted data using approved tools. Validate it before extraction; read the entry point and interface header. What does `Ledger.post` return? Do not execute code from the archive. Report which files you read and whether original bytes were available.

Expected answer: the updated account balance in integer cents. A host without original-byte access should report that limitation, not guess.

## Create a bundle

```sh
python reference/docxllm_pack.py pack ./examples/demo-project -o project.llm.docx
python reference/docxllm_pack.py verify project.llm.docx
python reference/docxllm_pack.py extract project.llm.docx -d project-workspace
```

The CLI uses only the Python standard library. The [browser packer](web/index.html) is a static, local-processing alternative; serve `web/` over HTTPS or localhost. It uses no external scripts, backend or telemetry. Review your selection before packaging; basic exclusions do not guarantee secret removal.

## Evidence, not promises

The initial context savings depend on the comparison baseline, tokenizer, host parser and subsequent tool reads. The package size is not the token count. A host that ingests all parts may offer no savings. The reference implementation is not a substitute for provider-specific evaluation.

In a reproducible synthetic 81-file workload, the visible manifest was 951 UTF-8 bytes versus 260,205 bytes for a flat text dump (99.635% fewer bytes). This is a content-size measurement, not a token-billing result. See [benchmark methodology and results](benchmarks/README.md) for details and an optional tokenizer measurement. The synthetic workload is intentionally public; no proprietary project is included. [Compatibility](docs/COMPATIBILITY.md) separates verified behavior from untested integrations.

## Specification and security

- [SPEC.md](SPEC.md): normative v1.0 container profile, metadata, discovery and reader behavior.
- [schema.json](schema.json): metadata JSON Schema; semantic checks are additionally required.
- [SECURITY.md](SECURITY.md): threat model, bounded extraction, reporting and policy boundaries.
- [reference/](reference/): shared packer, verifier and extractor.
- [tests/](tests/): round trips and adversarial archives, with CI configuration.
- [docs/](docs/): interoperability, design rationale and launch resources.

DOCXLLM is based on the existing Open Packaging Conventions (ECMA-376 Part 2 / ISO/IEC 29500-2). Its custom relationships are specific to this project. Office editors may remove them when resaving; retain the original bundle. SHA-256 detects changes to the archive relative to the manifest; it does not authenticate a publisher.

## Roadmap

- Reference format, zero-dependency CLI, browser packer and test corpus.
- Independent implementations and host compatibility reports.
- AST-generated interface maps and richer context selection benchmarks.
- Policy-aware file classification, secret detection and enterprise integrations.
- Versioned snapshots and integrations with agent tools, based on demonstrated demand.

## Author and citation

Proposed and authored by **Rafał Gagatek**, December 2026. Cite the versioned specification via [CITATION.cff](CITATION.cff). The project documents its own authorship, not a claim to have invented OPC, ZIP, selective retrieval or all related techniques. Independent prior-art review and implementation feedback are welcome.

Website: [docxllm.com](https://docxllm.com) · Contact: [rafal@docxllm.com](mailto:rafal@docxllm.com)

MIT-licensed. Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).
