#!/usr/bin/env python3
"""Extract an explicitly selected DOCXLLM bundle using the shared verifier."""
import sys
from docxllm_pack import main
if __name__ == '__main__':
    raise SystemExit(main(['extract', *sys.argv[1:]]))
