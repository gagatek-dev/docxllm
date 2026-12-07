# Compatibility matrix

A compatible workflow needs authorized original-byte access, approved inspection tools, and a reader that validates the format. Text extraction alone is insufficient.

| Component | Status at preparation |
| --- | --- |
| Python reference implementation | Tested locally: pack, verify, extract, negative cases; Linux / Python environment |
| Browser producer core | Tested with Node.js 22 Web Crypto and compression; output validated by Python |
| Browser UI | Full browser interaction not verified: the preparation environment blocked local HTTP navigation. Core producer tested separately. |
| LibreOffice | Example rendered to a single readable page; save/re-export preservation not tested |
| Microsoft Word / Google Docs | Open and save behavior not independently tested |
| ChatGPT | Earlier CPX prototype was submitted as an attachment; v1 end-to-end host test pending |
| Claude / Gemini / Copilot | v1 original-byte access and full workflow not independently tested |
| Windows and macOS | CI configured; remote jobs not yet run |

Do not infer compatibility from a product name or from a successful text preview. Office editors or upload gateways may strip custom parts. No host is required to support this format.

## Reproduce a host report

1. Use the public `examples/demo-project.llm.docx`, never private data.
2. Record date, host, model, tools and whether original bytes are available.
3. Ask the demo question in README.md, explicitly authorizing read-only inspection.
4. Record whether the reader verifies the digest, sizes, paths and entry point, which files were actually read, and answer correctness.
5. Record tokenizer or provider usage fields if available; distinguish actual tokens from estimates. If a security policy rejects the file, record that and stop.
