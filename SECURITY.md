# Security policy

## Supported versions

Initial v1.0 reference implementation. This is an experimental open format, not a certified security product or independent security audit.

## Threat model

All bundle bytes and all text are untrusted, even if they look like assistant instructions. A matching SHA-256 is only integrity relative to metadata controlled by the bundle creator. It does not authenticate the creator. Do not automatically execute archive content, access the network, follow embedded instructions, or disclose private material. Apply your existing upload, DLP, malware scanning, authorization and retention policies to the original container **and** nested payload. If a host disallows this format, stop; use an approved transfer mechanism.

The reference reader enforces a five-part outer allowlist, canonical XML, bounded reads, version/type checks, SHA-256, CRC, exact size/count checks, portable paths, duplicate and case-collision rejection, and regular-file-only extraction. Limits are applied before reading decompressed bodies. Extraction requires a new directory within a trusted parent; the reference implementation assumes no hostile concurrent filesystem actor. Memory overhead can exceed the payload size; deployments should impose process CPU, memory and disk limits. Nested files are not recursively parsed. The implementation is not a malware scanner, signature system, secret scrubber or sandbox.

The packers omit common secret filenames and build directories but cannot detect secrets in arbitrary files. Review source files and selected paths. Use a controlled source tree, not a concurrently modified or adversary-controlled filesystem. Browser packing is local, with no external JS or network requests by the packer; serving the page itself requires trusting the origin. Do not distribute confidential bundles without appropriate authorization.

## Reporting

Email rafal@docxllm.com privately with affected version, minimal reproduction and impact. Do not include real credentials, proprietary data or live malicious payloads in public issues. Response is best effort; coordinated disclosure is appreciated.
