#!/bin/bash
# notify.sh — raise a pop-up on macOS: a banner in Notification Centre plus a dialog that stays until clicked.
# RUNS ON: your Mac shell.
#   bash notify.sh "<title>" "<message>" ["<file to open>"]
# <message> may have several lines (one item per line); line breaks are kept in the dialog. No secrets in it.
# The banner can only show about two lines, so it gets the FIRST line of the message: put the most urgent item first.
# The dialog shows the whole message (up to 1800 characters). With a third argument, the dialog also gets an
# "Open the list" button that opens that file.
# Used by the 2-hourly Gmail check and the Cutshort session. The dialog is detached, so the caller never waits on it.
# NOTIFY_TIMEOUT=<seconds> changes how long the dialog stays (default 4 hours); used for testing.
title="${1:-Job search}"; msg="${2:-Something needs you.}"; file="${3:-}"
timeout="${NOTIFY_TIMEOUT:-14400}"
body="${msg:0:1800}"
banner="$(printf '%s\n' "$msg" | grep -v '^[[:space:]]*$' | head -n 1)"; banner="${banner:0:230}"
[ -n "$file" ] && [ ! -f "$file" ] && file=""

# Text goes in as arguments (argv), never pasted into the AppleScript, so quotes and apostrophes cannot break it.
osascript -e 'on run argv' \
  -e 'display notification (item 2 of argv) with title (item 1 of argv) sound name "Glass"' \
  -e 'end run' "$title" "$banner" >/dev/null 2>&1

nohup bash -c '
  btn=$(osascript -e "on run argv" \
    -e "set b to {\"OK\"}" \
    -e "if (item 3 of argv) is not \"\" then set b to {\"Open the list\", \"OK\"}" \
    -e "set r to display dialog (item 2 of argv) with title (item 1 of argv) buttons b default button \"OK\" giving up after ((item 4 of argv) as integer)" \
    -e "return button returned of r" \
    -e "end run" "$1" "$2" "$3" "$4" 2>/dev/null)
  [ "$btn" = "Open the list" ] && open "$3"
' _ "$title" "$body" "$file" "$timeout" >/dev/null 2>&1 &
echo "pop-up raised: $title"
