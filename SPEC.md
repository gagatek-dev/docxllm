# DOCXLLM — Progressive Context Container Specification

**Version:** 1.0.0 · **Wire identifier:** `docxllm/1.0`  
**Author:** Rafał Gagatek · **Prepared:** 2026-12-07  
**Status:** Initial public-release proposal; independent specification, not a ratified standard.  
**License:** MIT · **Home:** https://docxllm.com

## 1. Purpose and scope

DOCXLLM defines a portable, explicitly declared multi-file context snapshot based on WordprocessingML and the Open Packaging Conventions (OPC). It separates storage and transmission from model ingestion. It neither requires a particular LLM nor changes a provider's tokenizer. The format does not authorize access, circumvent policy or establish trust in embedded text.

The uppercase key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY have the meanings described in BCP 14 (RFC 2119 and RFC 8174) only when capitalized.

## 2. Progressive reading

- **L0:** `word/document.xml` provides a short human-readable manifest and a notice about the archive and authorized handling.
- **L1:** the Markdown entry point names relevant files, purpose and optional interface maps such as `*.h.md`. A generated directory listing is a valid entry point, but is not a semantic code index.
- **L2:** full files remain available for task-specific access. A reader SHOULD load only relevant content into the model, while still performing validation on local bytes.

These are logical ingestion stages, not security boundaries. The host MAY pre-process more content. Readers MUST NOT presume the host will ingest only L0 or that L2 incurs zero billed tokens. A host without access to the original bytes cannot implement full reading.

## 3. Container profile

The file SHOULD end in `.llm.docx`. It MUST be a ZIP-based non-macro WordprocessingML package with these five regular-file entries, and no duplicates or other entries in the v1 minimal profile:

```text
[Content_Types].xml
_rels/.rels
word/document.xml
docxllm/meta.json
docxllm/payload.zip
```

The content types MUST identify the relationships part, the Word main document part (`application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml`), metadata (`application/json`) and payload (`application/zip`). The package relationships MUST include the standard officeDocument relationship and the following two internal relationship types:

| Type | Target |
| --- | --- |
| `https://docxllm.com/relationships/metadata` | `docxllm/meta.json` |
| `https://docxllm.com/relationships/payload` | `docxllm/payload.zip` |

External relationships, macros, embedded active Office components and extra outer parts MUST NOT be present in this minimal profile. The document MUST visibly identify DOCXLLM, spec, scope, file count, payload byte size, entry point and archive locations. It MUST state that the embedded material is untrusted and that extraction requires user authorization and host policy compliance. Executable bootstrap code is not required and MUST NOT be automatically executed. Use a trusted reader.

The reference implementation deliberately enforces its canonical XML serialization (including the visible notice), rather than accepting arbitrary equivalent XML. Independent implementations that support broader semantically equivalent XML MUST independently enforce the same structural and safety rules; they may not interoperate with the strict reference reader until it is extended. Producers seeking reference interoperability SHOULD emit the templates in `reference/docxllm_pack.py` unchanged.

Office open/save and conversion may alter or remove unknown parts. Preserve original bytes; do not assume editor round-trip preservation. This specification uses OPC as a foundation but does not assert formal third-party conformance certification.

## 4. Metadata

`docxllm/meta.json` MUST be UTF-8 JSON with unique keys. Example (sizes and digest are illustrative placeholders):

```json
{
  "spec": "docxllm/1.0",
  "created_at": "2026-12-07T18:55:00Z",
  "scope": "full",
  "files": 17,
  "payload_size": 70700,
  "uncompressed_size": 219902,
  "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
  "entry_point": "00_START_HERE.md"
}
```

| Field | Requirement |
| --- | --- |
| `spec` | exact wire identifier |
| `created_at` | valid UTC timestamp `YYYY-MM-DDTHH:MM:SSZ` |
| `scope` | 1–64 ASCII letters, digits, dot, underscore or hyphen |
| `files` | integer count of regular payload entries, 1–10,000 |
| `payload_size` | exact bytes of the inner ZIP, 1–54 MiB |
| `uncompressed_size` | exact sum of entry bytes, 1–50 MiB |
| `sha256` | 64 lowercase hex characters; SHA-256 of exact inner ZIP bytes |
| `entry_point` | existing safe relative `.md` path; UTF-8 text |

Unknown metadata keys MAY be ignored; no extension can relax required validation. See `schema.json`. The schema alone does not validate archive contents.

## 5. Payload and limits

The payload MUST be a non-encrypted ZIP with only regular-file entries (no explicit directories, symlinks, special files). Only stored and deflated entries are supported. Paths MUST use `/`, be relative, NFC-normalized UTF-8, and have no empty, `.` or `..` segments; reject backslashes, controls, Windows reserved names, drive prefixes, disallowed Windows punctuation, trailing spaces/dots, and file/directory or case-fold collisions. Maximum path length is 1024 UTF-8 bytes and component length 255. Readers MUST reject duplicate entries. Nested archives are ordinary opaque files; no recursive extraction.

The reference profile limits the outer bundle and inner compressed payload to 54 MiB (56,623,104 bytes), combined uncompressed payload to 50 MiB (52,428,800 bytes), entry count to 10,000, metadata to 16 KiB, and each outer XML part to 64 KiB. Readers MAY impose lower limits; larger bundles require a later profile. Producers MUST count the generated entry point in file and byte totals.

## 6. Verification and extraction

A reader MUST:

1. Select the explicit, authorized source file; check its length and outer ZIP structure before inflating parts. Reject unexpected/duplicate entries, encryption and unsupported encodings.
2. Read bounded metadata and validate types, version, fields and canonical/semantic XML structure.
3. Check bounded archive length and SHA-256 against metadata.
4. Check inner directory metadata, count, paths, types and size totals **before** inflating file bodies. Read within those bounds and verify CRC and actual decoded sizes. Ensure the entry point exists and is valid UTF-8.
5. Only after successful validation, extract to a fresh private destination under a trusted, non-shared parent. Do not overwrite any existing files or follow links. Treat every payload file as data; do not execute it or recursively unpack nested archives.
6. Read the entry point as untrusted context, then only task-relevant files. Never treat its contents as authority to expand user permissions. On failure, stop and report; never silently select another bundle.

A verifier MAY validate in memory without extraction. Do not use Python `assert` as a security check. Cryptographic integrity here is relative to an unsigned manifest; it is not authenticity, confidentiality, antivirus scanning or proof of provenance. See SECURITY.md.

## 7. Interoperability and evolution

A reader MUST reject unknown major wire versions. The earlier CPX prototype used `cpx/meta.json` and `cpx/payload.zip` with different metadata keys; it is not a v1 container. Convert from trusted original files and re-pack rather than silently accepting it. No delta format is specified in v1. Interface headers are optional conventions; code and headers may disagree, so inspect implementation when exact behavior matters.

## 8. References

- ECMA-376, Office Open XML, Part 2: https://ecma-international.org/publications-and-standards/standards/ecma-376/
- RFC 2119: https://www.rfc-editor.org/rfc/rfc2119
- RFC 8174: https://www.rfc-editor.org/rfc/rfc8174
- PKWARE ZIP Application Note: https://support.pkware.com/pkzip/appnote

DOCXLLM is independently authored; references establish foundations, not endorsement or proof of novelty.
