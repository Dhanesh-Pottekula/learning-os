---
name: aira-pictures
description: Generate the "Picture it" illustrations of a book's study pages through Dhanesh's own AIRA account (local AIRA backend, real chat turns exactly like the mobile app sends, Gemini via AIRA's generate_image tool), download them as .webp and put them into the pages, replacing SVGs. Use when the user asks to make or replace pictures "using AIRA" / "through my AIRA account" for a book (e.g. "do it for Database Internals").
---

# AIRA pictures for a book

The images come from AIRA itself: each scene is sent as a **real typed chat turn** to AIRA's main model, signed in
as the user, with the same websocket commands the mobile app sends. When the model's screen asks for a
`GeneratedImage("…")`, we ask for it the way the app does (`omni.resolve_slot` → `generate_image`), and AIRA's
backend draws it with Gemini in AIRA's fixed house style (square, watercolour, torn paper edge). Nothing is
generated outside AIRA. Tools: `tools/aira_images/` (see `tools/AGENTS.md`).

Paths: AIRA backend `/Users/dhanesh/Desktop/airaai/aira_temp/aira-api`; `S` = the session scratchpad.

## Steps

1. **Scenes first.** `python3 Notes/tools/illus_status.py <book>` — boxes with no scene get none from AIRA; run
   the `scene-writer` agent for them first if the user wants every box filled.
2. **Job list.** `python3 tools/aira_images/make_jobs.py <book> $S/aira_jobs.json --replace-svg`
   (drop `--replace-svg` to only fill boxes with no picture).
3. **Backend.** `preview_start {name: "aira-api"}` (entry in `.claude/launch.json`, port 8000). Wait for startup
   in `preview_logs`. The "Opera sync … HTTP 400" warnings are normal noise.
4. **Sign-in (the user does it).** Navigate the browser tab to
   `http://localhost:8000/v1/auth/google/login?tz=Asia/Kolkata`, show the Browser pane, ask the user to sign in.
   Never type their password. The link expires after **10 minutes** ("Hands up! Something doesn't look right")
   — just load it again. Check: `fetch('/v1/omni/sessions')` returns 200 in that tab.
5. **Helper.** In the background: `python3 tools/aira_images/helper.py $S/aira_jobs.json $S/aira_out 8790`.
6. **Test one, then run.** In the AIRA tab (javascript tool):
   ```js
   (0, eval)(await (await fetch('http://127.0.0.1:8790/driver.js')).text());
   await window.__airaRun.start({ label: 'DDIA', lanes: 2 });
   ```
   Wait for the first `"ok": true` line in `$S/aira_out/log.jsonl`, Read that webp and show it to the user before
   letting the rest run. Lanes = 2 (the app's own limit for drawn pictures); ~2 images a minute.
7. **Watch** with a background until-loop on `$S/aira_out/*.webp` count and the log (stop it when nothing new is
   logged for 20 min). Never navigate or reload the AIRA tab while the driver runs: it lives in that page. Use a
   second tab to look at pages. Status: `window.__airaRun.state`; stop: `await window.__airaRun.stop()`.
8. **Failures.** `"no GeneratedImage in reply"` = the model answered in text (often after `load_skills` loads its
   writing skill); the driver already retried once in a fresh session. Re-run step 6: `/jobs` only hands out
   jobs without a saved webp, so it is a clean retry. Check the reply via `GET /v1/omni/sessions/{sId}/turns` if
   a pattern appears.
9. **Install.** `python3 tools/aira_images/install.py $S/aira_out <book>` (copies webps, skips any whose
   description repeats another's, runs `illus_insert.py`; `.webp` wins over `.svg`, SVG files stay on disk).
10. **Check** with the `page-checker` agent per chapter, look at a few pictures in the browser, report counts
    (saved / failed / still SVG), then commit in `Notes` only if the user asks.

## Tell the user
- Every turn creates chat sessions in their AIRA account ("<label> chNN pictures 1/2") and images in AIRA's blob
  storage under their user. Generation is billed to AIRA's Gemini usage.
- The style is AIRA's house style, not the old flat-vector Style A; labels in the scene are drawn in.
