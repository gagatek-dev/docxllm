
#!/usr/bin/env bash
set -euo pipefail

ZIP="$(pwd)/docxllm-github-v1.0.0.zip"
OWNER="$(gh api user --jq .login)"
REPO="$OWNER/docxllm"

# Prepare local repository
powershell.exe -NoProfile -Command "Expand-Archive -LiteralPath 'docxllm-github-v1.0.0.zip' -DestinationPath 'docxllm' -Force"
cd docxllm
# Initialize Git
git init -b main

git config user.name "Rafa³ Gagatek"
git config user.email "rafal@docxllm.com"

# Initial commit
git add .
git commit -m "DOCXLLM v1.0.0: Initial open specification"

# Create public GitHub repository
gh repo create "$REPO" \
  --public \
  --source=. \
  --remote=origin \
  --push \
  --homepage "https://docxllm.com" \
  --description "DOCXLLM — Progressive Context Container for Large Language Models. Transport everything. Load only what matters."

# Configure repository
gh repo edit "$REPO" \
  --enable-issues \
  --enable-discussions \
  --add-topic llm \
  --add-topic artificial-intelligence \
  --add-topic context-engineering \
  --add-topic token-optimization \
  --add-topic docx \
  --add-topic ooxml \
  --add-topic open-specification \
  --add-topic ai-agents \
  --add-topic python \
  --add-topic developer-tools

# Create official version tag
git tag -a v1.0.0 -m "DOCXLLM v1.0.0 by Rafa³ Gagatek"
git push origin v1.0.0

# Publish official release
gh release create v1.0.0 \
  "$ZIP" \
  examples/demo-project.llm.docx \
  --repo "$REPO" \
  --verify-tag \
  --title "DOCXLLM v1.0.0 — Initial Public Specification" \
  --notes "Initial public release of DOCXLLM, the Progressive Context Container for Large Language Models, authored by Rafa³ Gagatek. Includes the open specification, reference implementation, reproducible benchmarks, security tests and demonstration bundle." \
  --latest

echo ""
echo "DOCXLLM successfully published!"
echo "https://github.com/$REPO"

gh repo view "$REPO" --web
