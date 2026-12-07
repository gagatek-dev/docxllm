# Design note: transport is not ingestion

A transport format carries the complete authorized artifact; an ingestion policy selects the subset a model needs. These are separate concerns. Compression reduces network and disk bytes, not necessarily model tokens. DOCXLLM combines a short visible notice, a machine-readable integrity manifest, and an indexed archive with a progressive reading convention. The reference verifier validates all payload bytes but does not insert them into an LLM prompt.

## Related work and limitations

- OPC and ZIP already support multipart containers and compression. See ECMA-376: https://ecma-international.org/publications-and-standards/standards/ecma-376/.
- Repository-to-prompt tools such as Repomix (https://github.com/yamadashy/repomix) and code2prompt (https://github.com/mufeedvh/code2prompt) combine and select source context for AI.
- ContextPack (https://github.com/wojons/ContextPack) is an example of a client-side file-to-context workflow. Native coding agents already read selected files; RAG and context compression are related but distinct approaches.

DOCXLLM's proposed contribution is the particular declared OPC profile, metadata contract and L0/L1/L2 reading convention. We do not assert novelty of the constituent techniques or global first invention. This list is introductory, not a systematic prior-art or patent search. Contributions documenting earlier equivalent work are welcome.

## Why a narrow outer profile?

The five-part allowlist and canonical XML reduce parser and policy ambiguity for a first implementation. This is intentionally more restrictive than general OOXML. The trade-off is that an editor may produce a valid Word document that is no longer a valid reference DOCXLLM bundle. Keep original bytes; future revisions may introduce semantic XML validation and broader interoperable profiles.

## Future research

Evaluate interoperability, token billing and task completion against ordinary ZIP and native file-aware agents before optimizing index generation. Consider a neutral transport outside OOXML if data demonstrate advantages; the progressive context convention can be reused independently of the packaging profile.
