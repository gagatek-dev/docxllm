# Launch checklist and communications

Prepared for Rafał Gagatek, 2026-12-07. This file is a release planning resource, not a record that publication has occurred.

## Before public disclosure

If patent protection or exclusive licensing is important, consult a qualified patent professional **before** making the repository or website public. European Patent Convention Article 54 generally includes pre-filing public disclosures in the state of the art: https://www.epo.org/en/legal/epc/2020/a54.html. A GitHub timestamp or DOI is not a patent, proof of global novelty or ownership of an abstract idea. This is not a legal opinion.

- Confirm MIT licensing of the entire initial release, including the specification (the source draft had conflicting MIT/CC0 wording). Confirm the contact mailbox and the actual GitHub owner name. If desired, obtain a prior-art search and review name/trademark availability.
- Preserve the original dated CPX prototype privately with SHA-256, source history and development notes; do not publish proprietary CPX sources. Record the actual first public release date in CITATION.cff (`date-released: YYYY-MM-DD`), CHANGELOG.md and SPEC.md, if desired.
- Create a public GitHub repository `docxllm` only after deciding on IP strategy. Add the actual repository URL to README, CITATION.cff (`repository-code`) and the website navigation. Enable Issues and Discussions; keep permissions minimal.

## Release commands

Run in the unzipped directory, after review and creating an empty repository. Replace `YOUR_GITHUB_OWNER` with the actual owner. Use your normal verified Git identity.

```sh
python -m unittest discover -s tests -v
python -O -m unittest discover -s tests -v
python reference/docxllm_pack.py verify examples/demo-project.llm.docx
python benchmarks/measure.py
git init -b main
git add .
git commit -m "Introduce DOCXLLM 1.0 specification and reference tools"
git remote add origin git@github.com:YOUR_GITHUB_OWNER/docxllm.git
git push -u origin main
git tag -a v1.0.0 -m "DOCXLLM 1.0.0 initial public release"
git push origin v1.0.0
```

Create a GitHub Release from the tag after CI passes. Attach the example container and release archive; publish their SHA-256 checksums. Enable Zenodo GitHub integration before creating the release, if using it; confirm the archived DOI and metadata, and link it on the website. Do not invent a DOI or backdate publication. See https://docs.github.com/en/repositories/archiving-a-github-repository/referencing-and-citing-content and https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-citation-files.

## Website

Publish `web/` to the HTTPS document root on docxllm.com. Keep the four JS/CSS/HTML assets and profile.js together (package.json is optional for static hosting). Configure an explicit repository URL, test the domain and contact, and download and verify a browser-produced bundle. For local testing run `python -m http.server 8000 --directory web`, then open `http://localhost:8000`. Configure appropriate security headers (for example a CSP allowing local scripts/styles only and no external connections for the packer); do not add third-party analytics to a privacy-oriented packer without disclosure.

## GitHub repository description

Open progressive context container for AI: an explicit manifest, indexed archive, and selective reading in a single Word-compatible package.

Suggested topics: `llm`, `context-engineering`, `ooxml`, `docx`, `ai-agents`, `open-specification`, `python`, `developer-tools`.

## GitHub Release notes

DOCXLLM 1.0 introduces a minimal packaging profile and a reference implementation for progressive context reading. The release includes a Python CLI, browser producer, metadata schema, example bundle, security tests and a reproducible synthetic benchmark. Host interoperability and actual token savings are open evaluation questions. Independent implementations and feedback are welcome.

## Hacker News / Show HN

Title: Show HN: DOCXLLM – a progressive context container for LLMs

Body:

I'm Rafał Gagatek, a software developer from Poland. I built DOCXLLM while experimenting with ways to transfer project snapshots to file-capable AI assistants without putting every source file into the initial prompt. It uses a declared OPC package: a visible manifest, JSON metadata and an indexed ZIP archive. Readers can validate the original file and then select the relevant content.

The project includes a spec, zero-dependency Python reference implementation, local browser packer and synthetic benchmark. The byte reduction is large for the synthetic flat-text baseline, but actual token usage and host support still need independent testing. I'm especially interested in comparisons with ordinary ZIP and existing agent file tools, and in feedback on the format and security model.

Project: https://docxllm.com

## Short LinkedIn / X announcement

I’m publishing DOCXLLM, an open progressive context container for AI workflows. The idea is simple: separate the bytes you transport from the context the model actually needs. Specification, reference tools, tests and a reproducible demo at https://docxllm.com. I welcome independent compatibility reports and benchmark results.

## Targeted outreach email

Subject: Open context container format — request for technical feedback

Hello,

I'm Rafał Gagatek, the author of DOCXLLM, an open format for progressive access to multi-file AI context snapshots. It separates a visible manifest from a declared, integrity-checked archive and an index for selective reading. The reference implementation is local-first and has no Python dependencies.

I'd appreciate technical feedback on interoperability, secure file handling, and whether this approach complements existing file-aware AI tools. The specification, demo and reproducible benchmark are at https://docxllm.com. I can share a short demonstration or discuss integration if useful.

Best regards,  
Rafał Gagatek  
rafal@docxllm.com

Personalize the first sentence to the recipient's relevant work. Contact a small number of appropriate public project maintainers or integration teams; do not mass-send or claim endorsement. Ask for feedback, not investment, until evidence supports it.
