#!/bin/bash
# setup.sh — One-command setup for job-apply-kit (for both you and your friends).
# Safe to re-run: never overwrites existing files in my-data/.
set -euo pipefail

ROOT="$(cd -P "$(dirname "$0")" && pwd -P)"
ENGINE="$ROOT/engine"
DATA="$ROOT/my-data"

echo "==> Setting up job-apply-kit in: $ROOT"

# 1. Ensure private my-data/ directory structure exists
mkdir -p "$DATA/resume/archive" "$DATA/state" "$DATA/logs" "$DATA/archive"

copy_if_missing() {
  local src="$1" dst="$2"
  if [ ! -f "$dst" ]; then
    cp "$src" "$dst"
    echo "  + Created $dst (edit with your real details)"
  else
    echo "  = Kept existing $dst"
  fi
}

copy_if_missing "$ENGINE/templates/profile.example.json"       "$DATA/profile.json"
copy_if_missing "$ENGINE/templates/profile.example.md"         "$DATA/profile.md"
copy_if_missing "$ENGINE/templates/quick-answers.example.md"   "$DATA/quick-answers.md"
copy_if_missing "$ENGINE/templates/writing-proofs.example.md"  "$DATA/writing-proofs.md"
copy_if_missing "$ENGINE/templates/resume/README.md"           "$DATA/resume/README.md"

touch "$DATA/state/seen.tsv"
if [ ! -f "$DATA/state/needs-action.md" ]; then
  cat > "$DATA/state/needs-action.md" <<'EOF'
# Needs Action

Items that hit a STOP rule (interview dates, assessments, pay negotiation, missing info) are appended below.
Tick `- [x]` once resolved.

## Open Items
EOF
  echo "  + Created $DATA/state/needs-action.md"
fi

# 2. Save pointer so scripts and skills always find my-data/ from any working directory
mkdir -p "$HOME/.config/job-apply"
printf '%s\n' "$DATA" > "$HOME/.config/job-apply/data-dir"
echo "  + Configured ~/.config/job-apply/data-dir -> $DATA"

# 3. Make scripts executable
chmod +x "$ENGINE/scripts/seen.sh" "$ENGINE/scripts/notify.sh" "$ENGINE/scripts/build-answers.js" "$ENGINE/scripts/test-answers.js" "$ENGINE/scripts/stats.py" 2>/dev/null || true

# 4. Wire single-source-of-truth symlinks for Antigravity and Claude Code
link_skill() {
  local target_dir="$1"
  mkdir -p "$(dirname "$target_dir")"
  if [ -L "$target_dir" ]; then
    rm "$target_dir"
  elif [ -d "$target_dir" ]; then
    local backup="${target_dir}.backup-$(date +%Y%m%d-%H%M%S)"
    mv "$target_dir" "$backup"
    echo "  ! Backed up previous non-symlink copy to $backup"
  fi
  ln -s "$ENGINE" "$target_dir"
  echo "  + Linked $target_dir -> $ENGINE"
}

if [ -d "$HOME/.gemini/config/plugins/migrated-settings/skills" ]; then
  link_skill "$HOME/.gemini/config/plugins/migrated-settings/skills/job-apply"
else
  link_skill "$HOME/.gemini/config/skills/job-apply"
fi
link_skill "$HOME/.claude/skills/job-apply"

# 5. Build browser-ready answers bundle (git-ignored) and run tests
if command -v node >/dev/null 2>&1; then
  node "$ENGINE/scripts/build-answers.js"
  node "$ENGINE/scripts/test-answers.js"
else
  echo "  ! Node.js not found — install Node.js to build answers.bundle.js and run unit tests."
fi

bash -n "$ENGINE/scripts/seen.sh" && echo "  + seen.sh syntax OK"

# 6. Check active resume & BrowserOS Neo status
if [ ! -f "$DATA/resume/Resume.pdf" ]; then
  echo ""
  echo "NEXT STEP 1: Drop your latest PDF resume at:"
  echo "  $DATA/resume/Resume.pdf"
else
  echo "  + Active resume found: $DATA/resume/Resume.pdf"
fi

if curl -s --max-time 2 http://127.0.0.1:9010/mcp >/dev/null 2>&1; then
  echo "  + BrowserOS Neo MCP detected on http://127.0.0.1:9010"
else
  echo "  ! BrowserOS Neo not reachable on port 9010 yet — launch BrowserOS Neo and sign into your job portals."
fi

echo ""
echo "Setup complete! See README.md for the 5-minute AI onboarding prompt."
