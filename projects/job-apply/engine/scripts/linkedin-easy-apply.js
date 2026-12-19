// linkedin-easy-apply.js — fills ONE page of an open LinkedIn Easy Apply form from the answer rules.
// RUNS ON: linkedin.com/jobs/... with the Easy Apply dialog already open (opened by a REAL click).
// PASTE ORDER: answers.js first, then this file, as inline text in javascript_tool (LinkedIn's CSP blocks eval).
//              Re-paste both after any full page navigation; they survive in-page (pushState) navigation.
//
// It NEVER clicks Submit and never ticks agree/terms boxes. You drive the form:
//   await __liFill()      fill empty fields on the current page; returns a report (read it!)
//   __liNext()            click Next / Review / Continue only (refuses if a Submit button is the only way on)
//   __liUnfollow()        untick "Follow <company>" on the review page
//   __liState()           what the dialog shows now: step buttons, errors, sent / paused / limit notices
// Then read the review page yourself and click "Submit application" with a real click.
//
// Report lines:  FILLED label : value | PREFILLED label : value (LinkedIn's saved answer — check it against profile.md)
//                PREFILLED-WRONG (saved answer disagrees with the rule: fix it before going on)
//                GUESS (unknown tech = 2) | WRITE (needs a hand-written answer, see writing.md)
//                STOP reason (leave the job for candidate review) | MISS (not covered: harmless default or skip the job)
(function () {
  const A = window.__JA; if (!A) { window.__liErr = 'paste answers.js first'; return; }
  const san = s => String(s).replace(/https?:\/\/\S+/g, '<url>').replace(/[=&?@%]/g, ' ').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const roots = () => [document, ...[...document.querySelectorAll('*')].filter(e => e.shadowRoot).map(e => e.shadowRoot)];

  // The Easy Apply form is a <dialog> in the current UI; older UI used a div under an "Apply to <company>" heading.
  function dlg() {
    for (const R of roots()) {
      const d = [...R.querySelectorAll('dialog[open], dialog, [role=dialog]')].find(e => e.offsetParent !== null && /apply to |application|submit|review|next/i.test(e.innerText || ''));
      if (d) return d;
      const hs = [...R.querySelectorAll('h1,h2,h3,header,span,div')].filter(e => e.children.length === 0 && /^Apply to /.test((e.innerText || '').trim()) && e.offsetParent !== null).reverse();
      for (const h of hs) { let e = h; for (let k = 0; k < 6 && e; k++) { if ([...e.querySelectorAll('button')].some(b => /^(next|review|submit application|done)/i.test((b.innerText || '').trim()))) return e; e = e.parentElement; } }
    }
    return null;
  }
  const setVal = (el, v) => { const p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(el, v); for (const t of ['input', 'change', 'blur']) el.dispatchEvent(new Event(t, { bubbles: true })); };
  const lab = (D, el) => { const l = el.id && D.querySelector('label[for="' + CSS.escape(el.id) + '"]'); return ((l && l.innerText.trim()) ? l.innerText : (el.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim(); };
  const note = (out, tag, L, r) => out.push(tag + ' ' + L.slice(0, 90) + (r && (r.stop || r.note) ? ' :: ' + (r.stop || r.note) : ''));

  window.__liFill = async function () {
    const D = dlg(); if (!D) return 'NO DIALOG (open Easy Apply with a real click first)';
    const out = [];
    for (const el of D.querySelectorAll('input[type=text],input[type=number],input[type=tel],input[type=email],input:not([type]),textarea')) {
      const L = lab(D, el); if (!L) continue;
      const numeric = el.type === 'number' || /how many|years|notice|ctc|salary|compensation|\brate\b|rating|how soon/i.test(L);
      const r = A.answer(L, numeric ? 'num' : 'text');
      if (el.value && el.value.trim()) {
        // LinkedIn's saved answer. Compare it with the rule: stale saved answers are common (AI years saved as 1, rule says 2).
        const wrong = r.v && !r.guess && numeric && String(r.v) !== el.value.trim();
        out.push((wrong ? 'PREFILLED-WRONG ' : 'PREFILLED ') + L.slice(0, 70) + ' : ' + el.value.slice(0, 40) + (wrong ? ' (rule says ' + r.v + ' — retype it with real keystrokes)' : '') + (r.stop ? ' (STOP question: ' + r.stop + ')' : ''));
        continue;
      }
      if (r.stop) { note(out, 'STOP', L, r); continue; }
      if (r.write) { note(out, 'WRITE', L); continue; }
      if (!r.v) { note(out, 'MISS', L, r); continue; }
      let v = r.v; const ml = +el.getAttribute('maxlength') || 0; if (ml && v.length > ml) v = v.slice(0, ml);
      if (el.getAttribute('role') === 'combobox') { el.focus(); setVal(el, v); await sleep(1200); const o = document.querySelector('[role=listbox] [role=option]'); if (o) o.click(); } else setVal(el, v);
      out.push((r.guess ? 'GUESS ' : 'FILLED ') + L.slice(0, 70) + ' : ' + v.slice(0, 40));
    }
    for (const s of D.querySelectorAll('select')) {
      const L = lab(D, s); const cur = s.options[s.selectedIndex]; const opts = [...s.options].map(o => o.text.trim());
      if (cur && s.selectedIndex > 0 && !/select an option/i.test(cur.text)) { out.push('PREFILLED ' + L.slice(0, 70) + ' : ' + cur.text.trim()); continue; }
      const r = A.answer(L, 'choice', opts.filter(t => !/select an option/i.test(t)));
      if (r.stop) { note(out, 'STOP', L, r); continue; }
      const i = r.v ? opts.indexOf(r.v) : -1;
      if (i < 0) { out.push('MISS ' + L.slice(0, 90) + ' [' + opts.join('|').slice(0, 120) + ']'); continue; }
      s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); out.push('FILLED ' + L.slice(0, 70) + ' : ' + opts[i]);
    }
    for (const f of D.querySelectorAll('fieldset')) {
      const rs = [...f.querySelectorAll('input[type=radio]')]; if (!rs.length) continue;
      const oL = r => { let t = (D.querySelector('label[for="' + CSS.escape(r.id) + '"]') || {}).innerText || ''; let p = r.parentElement; for (let k = 0; k < 4 && !t.trim() && p; k++) { t = p.innerText || ''; p = p.parentElement; } return t.replace(/\s+/g, ' ').trim(); };
      const opts = rs.map(oL); let L = ((f.querySelector('legend') || f).innerText || '').replace(/\s+/g, ' ').trim();
      let st = L; opts.forEach(o => st = st.split(o).join(''));
      if (st.trim().length >= 8) L = st.trim();
      else { // the legend holds only the options: the question text sits in a parent
        let p = f.parentElement; let t = '';
        for (let k = 0; k < 4 && p && p !== D; k++) { t = (p.innerText || '').replace(/\s+/g, ' ').trim(); opts.forEach(o => t = t.split(o).join('')); if (t.trim().length >= 8) break; p = p.parentElement; }
        if (t.trim().length >= 8) L = t.trim();
      }
      const on = rs.findIndex(r => r.checked);
      const r = A.answer(L, 'choice', opts);
      if (on >= 0) { const wrong = r.v && r.v !== opts[on]; out.push((wrong ? 'PREFILLED-WRONG ' : 'PREFILLED ') + L.slice(0, 70) + ' : ' + opts[on] + (wrong ? ' (rule says ' + r.v + ')' : '') + (r.stop ? ' (STOP question: ' + r.stop + ')' : '')); continue; }
      if (r.stop) { note(out, 'STOP', L, r); continue; }
      const i = r.v ? opts.indexOf(r.v) : -1;
      if (i < 0) { out.push('MISS ' + L.slice(0, 110) + ' [' + opts.join('|').slice(0, 100) + ']'); continue; }
      (D.querySelector('label[for="' + CSS.escape(rs[i].id) + '"]') || rs[i].closest('label') || rs[i]).click(); out.push('FILLED ' + L.slice(0, 70) + ' : ' + opts[i]);
    }
    for (const c of D.querySelectorAll('input[type=checkbox]')) {
      const L = lab(D, c);
      if (/agree|terms|consent|acknowledge|privacy|policy/i.test(L)) out.push('STOP checkbox (not ticked, accepting terms is his to do): ' + L.slice(0, 80));
      else if (/follow/i.test(L) && c.checked) out.push('NOTE follow box is ticked — run __liUnfollow()');
    }
    const files = [...D.querySelectorAll('label,span,h3')].map(e => (e.innerText || '').trim()).filter(t => /\.pdf$/i.test(t));
    if (files.length) out.push('RESUME shown: ' + [...new Set(files)].join(', ') + ' (must be the newest; a cover letter here must not be an old saved one)');
    return san(out.join(' || ')) + ' ## ' + window.__liState();
  };

  window.__liNext = function () {
    const D = dlg(); if (!D) return 'NO DIALOG';
    const btns = [...D.querySelectorAll('button')];
    const b = btns.find(b => /^(next|review|continue)/i.test((b.innerText || b.getAttribute('aria-label') || '').trim()));
    if (!b) return 'NO NEXT BUTTON. ' + window.__liState();
    b.scrollIntoView({ block: 'center' }); b.click(); return 'clicked ' + san(b.innerText.trim());
  };

  window.__liUnfollow = function () {
    const D = dlg(); if (!D) return 'NO DIALOG';
    const c = [...D.querySelectorAll('input[type=checkbox]')].find(c => /follow/i.test(lab(D, c) + ' ' + (c.id || '')));
    if (!c) return 'no follow box on this page';
    if (c.checked) (D.querySelector('label[for="' + CSS.escape(c.id) + '"]') || c).click();
    return 'follow box checked now: ' + c.checked;
  };

  window.__liState = function () {
    const page = document.body.innerText;
    if (/temporarily paused|automation tools|applying at a fast pace/i.test(page)) return 'HARD STOP: LinkedIn pause / automation warning — stop LinkedIn for the day';
    if (/reached today.s easy apply limit|daily (application )?limit/i.test(page)) return 'HARD STOP: daily Easy Apply limit';
    const D = dlg(); if (!D) return 'no dialog';
    const t = D.innerText;
    if (/application was sent|application submitted/i.test(t)) return 'SENT (site confirms)';
    const btns = [...D.querySelectorAll('button')].map(b => (b.innerText || '').trim()).filter(x => /^(next|review|continue|submit application|done|back)/i.test(x));
    const err = t.match(/(Invalid input|Enter a (whole|decimal|valid)[^\n]*|Please (enter|make|select)[^\n]*)/i);
    const step = t.match(/(\d+)%/);
    return 'buttons: ' + btns.join(',') + (step ? ' | progress ' + step[1] + ' pct' : '') + (err ? ' | ERROR ' + san(err[0]) : '') + (/submit application/i.test(btns.join(',')) ? ' | LAST STEP: read the review page before submitting' : '');
  };
})();
'linkedin driver ready: ' + (window.__liErr || typeof window.__liFill);
