# X (Twitter)

There is no Apply button. The work is: find hiring posts, **draft** a reply or a DM for each, **show the candidate the
drafts**, and send only the ones he approves **in this session**.

## Absolute limits on X

- Nothing is sent without his approval of that exact text, given in this session. "Send the good ones" is not approval
  of a text he has not seen.
- Never follow, like, repost, bookmark, quote, or post anything else. No profile edits. No "Message request" accepts.
- Replies are public under his name. No pay, no notice period, no phone number, no email in a public reply.
- If X shows "You are over the daily limit", "This request looks like it might be automated", a CAPTCHA / Arkose
  puzzle, or a login page → stop X for the day and report.

## Search

He is signed in at `https://x.com`. Use Latest (`&f=live`):

```
https://x.com/search?q=(hiring OR "we're hiring" OR "is hiring" OR "looking for") ("AI engineer" OR "founding engineer" OR "applied AI" OR "forward deployed" OR "backend engineer" OR "full stack engineer") (Bangalore OR Bengaluru OR Hyderabad OR "remote India" OR remote) -filter:replies min_faves:0&f=live
```
(URL-encode it.) Vary the role group; add `since:YYYY-MM-DD` for the last 7 days. Other useful queries:
`"founding engineer" (India OR Bengaluru) hiring`, `"hiring" "agents" (Bengaluru OR remote) (YC OR seed)`.

Posts are `article[data-testid=tweet]`; text in `[data-testid=tweetText]`; the permalink is the `a[href*="/status/"]`
(`/<handle>/status/<id>` — the id is the dedupe id). Read with `get_page_text` or small JS slices (strip `= & ? @`).

## Decide — most results are noise

Keep a post only when all of these hold:

- It is written by the **founder, a team member or the company account** about their own role. Skip job-aggregator
  and "🚨 X IS HIRING" repost accounts, engagement-bait ("comment 'interested'"), paid-course funnels, and crypto/Web3 lists.
- The role fits `profile.md` section 8 (AI / agents / backend / full stack / founding / FDE; Bengaluru, Hyderabad or remote).
- It is recent (about 7 days) and says how to apply (reply, DM, a link, an email).
- Open the author's profile to check they are who they say (bio, company link). Read only.

If the post links to a form: note the link. Greenhouse or a plain form → he can hand it to a Greenhouse session.
If it gives an email address: draft the email; it would go from his personal Gmail in the browser after approval.

## Draft

`seen.sh check x <statusId> "<company>" "<role>"` (do not draft for a company+role already applied elsewhere; say so instead).

For each kept post write, using `writing.md`:

- **Reply** (public, under 280 characters): one sentence that shows he read the post, one proof with a number, the
  portfolio link. Example shape: `Building <their problem> is what I do at <Current Company>: <1 concrete proof + metric>. <Title>, <City>. Work: <portfolio URL>`
- **DM** (only if the post says "DM me" and their DMs are open): the 60-word preset, first name, one link.
- Choose one channel per post: what the post asks for.
- "DM me your resume": X DMs get the portfolio and LinkedIn links, never a file. Say the PDF is available on request.

Show him a table and stop:

```
| # | Post (author, link, date) | Role / location | Why it fits | Channel | Draft text |
```
Log each row with status `draft`.

## Send (only after approval)

He answers with the numbers he approves (and any edits). For each approved one, and nothing else:

0. `seen.sh claim x <statusId> "<company>" "<role>"` → `CLAIMED`, else do not send (another session applied meanwhile).
1. Open the post. Click the **reply** icon (`[data-testid=reply]`) → type the approved text with real keystrokes →
   read it back against the approved text → click **Reply** (`[data-testid=tweetButton]`).
   For a DM: the envelope icon on the author's profile → type → read back → send.
2. **Proof:** the reply is visible under the post from his account (or the DM shows in the thread).
3. Log status `sent` with the reply's link; `seen.sh applied x <statusId> "<company>" "<role>"`.

Pace: at most 5 sends a session, a few minutes apart (our own default, not a site limit). If a send fails, do not retry more than once.

## Tested / untested (2026-11-25)

- **Tested live today (read-only):** signed-in state, the Latest search URL, reading `article[data-testid=tweet]`
  posts and their status links, the presence of reply / retweet / like test ids. In that one search about 1 of 8
  results was a real hiring post; the rest were aggregator accounts or unrelated.
- **Untested guesses:** everything about sending (reply box, `tweetButton`, DM flow, proof wording), the limit and
  automation warning texts, `min_faves` / `since:` operators on today's search. The first approved send is a slow
  manual run: confirm each selector from a screenshot.
