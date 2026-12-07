# Contributing

We welcome reproducible compatibility reports, alternate implementations, performance studies and security reviews.

1. Discuss wire changes before implementing them; state compatibility and security effects.
2. Keep changes small, document the rationale, and add tests for positive and negative cases.
3. Run `python -m unittest discover -s tests -v` and `python benchmarks/measure.py` from the repository root.
4. Never submit secrets, private repositories or real personal data. Use generated fixtures.

For host reports, follow `docs/COMPATIBILITY.md`. Report original-byte access separately from parser behavior and measured token use. For security issues, use SECURITY.md, not a public issue. Contributions are provided under the repository's MIT license.
