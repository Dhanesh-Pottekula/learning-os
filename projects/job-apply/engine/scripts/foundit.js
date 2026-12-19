// foundit.js — helpers for Foundit search pages and for proving an application went through.
// RUNS ON: foundit.in (search results /srp/results..., job pages /job/<slug>-<id>).
// Needs no other script. Paste inline in javascript_tool. It never clicks anything.
//   __fdCards(from, n)   list result cards: id ; title ; company ; exp ; location   (the button is only in the detail pane)
//   await __fdStatus(id) ask Foundit itself whether job <id> was applied to. ONLY "APPLIED appliedAt ..." counts.
//   __fdJob()            after clicking a card (or on a job page): what the main button in the detail pane says
(function () {
  const san = s => String(s).replace(/https?:\/\/\S+/g, '<url>').replace(/[=&?@%]/g, ' ').replace(/\s+/g, ' ').trim();

  // Cards (left list) do not show the apply button. Click a card, then __fdJob() reads the detail pane on the right.
  window.__fdCards = function (from, n) {
    const rows = [...document.querySelectorAll('div.cardContainer')].map(c => {
      const g = sel => ((c.querySelector(sel) || {}).innerText || '').replace(/\s+/g, ' ').trim();
      const d = [...c.querySelectorAll('.bodyRow .details')].map(x => x.innerText.replace(/\s+/g, ' ').trim());
      return [c.id, g('.jobTitle').slice(0, 50), g('.companyName').slice(0, 28), (d[0] || '').slice(0, 14), (d[1] || '').slice(0, 28)].join(' ; ');
    });
    from = from || 0; n = n || 8;
    return 'cards ' + rows.length + ' showing ' + from + '-' + (from + n) + ' || ' + san(rows.slice(from, from + n).join(' || '));
  };

  window.__fdStatus = async function (id) {
    try {
      const r = await fetch('/job-detail/api/applicationStatus?start=0&limit=10&jobId=' + encodeURIComponent(id), { credentials: 'include' });
      const raw = await r.text(); let at = null;
      try { const j = JSON.parse(raw); const s = JSON.stringify(j); const m = s.match(/"appliedAt":("[^"]*"|\d+|null)/); at = m ? m[1].replace(/"/g, '') : null; } catch (e) { }
      if (r.status !== 200) return 'HTTP ' + r.status + ' (not proof either way)';
      return at && at !== 'null' ? 'APPLIED appliedAt ' + san(at) : 'NOT APPLIED (appliedAt is null or missing)';
    } catch (e) { return 'ERR ' + san(e.message); }
  };

  window.__fdJob = function () {
    const vis = e => e.offsetParent !== null && !e.closest('div.cardContainer');
    const btns = [...document.querySelectorAll('button,a,div[role=button]')].filter(vis).map(b => (b.innerText || '').trim()).filter(x => /^(quick apply|apply now|applied.*)$/i.test(x));
    const h = [...document.querySelectorAll('h1,h2,[class*=jdTitle],[class*=jobTitle]')].filter(vis).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)[0] || document.title;
    const id = (location.pathname.match(/-(\d{6,})\/?$/) || [])[1] || '(read the id from the card you clicked)';
    const main = btns[0] || 'none';
    return san('open job: ' + h.slice(0, 80) + ' | id ' + id + ' | main button: ' + main + ' | ' + (/quick apply/i.test(main) ? 'ONE-CLICK APPLY (the click applies at once)' : /apply now/i.test(main) ? 'EXTERNAL (opens LinkedIn or a company site) — skip' : /applied/i.test(main) ? 'label says applied — confirm with __fdStatus' : 'check the page'));
  };
})();
'foundit helpers ready: ' + typeof window.__fdStatus;
