// naukri.js — helpers for Naukri job pages, search pages and the apply chatbot.
// RUNS ON: naukri.com (job page /job-listings-..., search pages, /mnjuser/recommendedjobs).
// PASTE ORDER: answers.js first, then this file, inline in javascript_tool. Re-paste after each navigation
//              (or keep both in window.name — it survives Naukri navigations — and eval it; do NOT use localStorage,
//              the extension blocks reading it).
//
// It NEVER clicks Apply and NEVER clicks Save. On Naukri a job with no questions is applied by the Apply click
// itself, and a chat submits itself after its last answer — so those two clicks are always yours, made on purpose.
//   __nkJob()      read the open job page: id, title, company, experience, pay, location, and the apply type
//   __nkCards()    list job cards on a search / recommended page (id, title, company, exp, location, flags)
//   __nkAnswer()   in an open chat: read the current question, put the answer in (radio ticked / text typed),
//                  and report it. Then YOU real-click Save (.sendMsg, bottom right of the chat).
//   __nkState()    confirmation / quota / chat-open state of the page
(function () {
  const A = window.__JA; if (!A) { window.__nkErr = 'paste answers.js first'; return; }
  const san = s => String(s).replace(/https?:\/\/\S+/g, '<url>').replace(/[=&?@%]/g, ' ').replace(/\s+/g, ' ').trim();
  const txt = sel => { const e = document.querySelector(sel); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
  // Ids shaped DDMMYY5xxxxx or DDMMYY9xxxxx are company-site postings (seen on every one so far).
  const csId = id => /^\d{6}[59]/.test(id || '');

  window.__nkJob = function () {
    const id = (location.pathname.match(/(\d{12})(?:$|[^\d])/) || [])[1] || '';
    const btns = [...document.querySelectorAll('button,a')].map(b => (b.innerText || '').trim()).filter(Boolean);
    const body = document.body.innerText;
    let type = 'NONE';
    if (btns.some(t => /^apply on company site/i.test(t)) || /apply on company site/i.test(body.slice(0, 3000))) type = 'COMPANY_SITE (skip)';
    else if (/\bApplied\b/.test(txt('[class*=apply-button-container], [class*=applyButton], #job_header') || '') || btns.includes('Applied')) type = 'ALREADY_APPLIED';
    else if (btns.includes('Apply')) type = 'APPLY (one click may apply at once)';
    const head = txt('#job_header') || txt('[class*=jd-header]') || body.slice(0, 600);
    const flags = [];
    if (/walk.?in/i.test(head + document.title)) flags.push('WALK-IN (skip)');
    if (csId(id)) flags.push('company-site id pattern');
    if (/contract|c2h|freelance|part.?time|internship/i.test(head)) flags.push('contract/part-time wording in header');
    if (/immediate joiner/i.test(head + document.title)) flags.push('immediate joiner asked');
    const jd = txt('[class*=job-desc-container]') || txt('[class*=JDC]') || body.slice(0, 9000);
    if (/forms\.gle|docs\.google\.com\/forms|fill (the|this) form/i.test(jd)) flags.push('JD asks to fill an EXTERNAL FORM (needs-action)');
    if (/night shift|us shift|uk shift|rotational shift/i.test(jd)) flags.push('shift wording in JD');
    if (/face.?to.?face|\bf2f\b|in.?person (interview|round)|interview (date|drive)/i.test(jd)) flags.push('F2F / interview-date wording in JD');
    if (/\bcontract\b|c2h|\d+.month (contract|project)/i.test(jd)) flags.push('contract wording in JD');
    const lacks = (jd.match(/fine.?tun\w*|kubernetes|\bjava\b|spring boot|\.net\b|golang|pytorch|tensorflow|mlops|kafka|angular/gi) || []).map(x => x.toLowerCase());
    if (lacks.length) flags.push('JD mentions: ' + [...new Set(lacks)].join(', ') + ' (skip if the job is built around them)');
    return san('id ' + id + ' | type ' + type + ' | ' + (flags.join(', ') || 'no flags') + ' | title ' + document.title.slice(0, 90) + ' | header ' + head.slice(0, 260));
  };

  window.__nkCards = function (from, n) {
    const seen = (window.name || '').split('\u0001')[0].split(',');
    const cards = [...document.querySelectorAll('[data-job-id]')];
    const rows = cards.map(c => {
      const id = c.getAttribute('data-job-id'); const t = c.innerText.replace(/\s+/g, ' ');
      const title = (c.querySelector('a.title, [class*=title]') || {}).innerText || t.slice(0, 60);
      const comp = (c.querySelector('a.comp-name, [class*=comp-name], [class*=companyName], [class*=subTitle]') || {}).innerText || '';
      const exp = (c.querySelector('.expwdth') || {}).innerText || (t.match(/(\d+\s*-\s*\d+)\s*Yrs/i) || [])[1] || '';
      const sal = ((c.querySelector('.sal-wrap') || {}).innerText || '').trim().slice(0, 18);
      const loc = (c.querySelector('.locWdth, [class*=loc]') || {}).innerText || '';
      const flag = seen.includes(id) ? 'SEEN' : csId(id) ? 'CS' : /walk.?in/i.test(t) ? 'WALKIN' : '';
      return [id, title.trim().slice(0, 55), comp.trim().slice(0, 30), exp.trim(), sal, loc.trim().slice(0, 30), flag].join(' ; ');
    });
    from = from || 0; n = n || 8;                      // keep results small: the extension truncates long output
    return 'cards ' + rows.length + ' showing ' + from + '-' + (from + n) + ' || ' + san(rows.slice(from, from + n).join(' || '));
  };

  const chat = () => document.querySelector('[class*=chatbot_Drawer], [class*=chatbot]');
  window.__nkAnswer = function () {
    const C = chat(); if (!C) return 'NO CHAT ' + window.__nkState();
    // the question is the LAST bot bubble, not the last line (option labels come after it)
    const bubbles = [...C.querySelectorAll('[class*=botMsg], [class*=botItem]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const lines = C.innerText.split('\n').map(x => x.trim()).filter(Boolean);
    const radios = [...C.querySelectorAll('input[type=radio],input[type=checkbox]')];
    const opts = radios.map(r => { const l = C.querySelector('label[for="' + CSS.escape(r.id) + '"]'); return { r, l, t: ((l && l.innerText) || r.value || '').trim() }; });
    let q = bubbles.length ? bubbles[bubbles.length - 1] : '';
    if (!q) { let i = lines.length - 1; while (i > 0 && (opts.some(o => o.t === lines[i]) || /^(save|skip this question|type message here\.*)$/i.test(lines[i]))) i--; q = lines[i] || ''; }
    const ed = C.querySelector('[contenteditable=true]');
    if (opts.length) {
      const multi = radios[0].type === 'checkbox';
      if (multi) return san('MISS (tick-boxes: choose by hand from profile.md, tick only true ones) Q: ' + q + ' [' + opts.map(o => o.t).join(' | ') + ']');
      const r = A.answer(q, 'choice', opts.map(o => o.t));
      if (r.stop) return san('STOP ' + r.stop + ' :: Q: ' + q + ' — close the chat, do not Save');
      const o = r.v && opts.find(o => o.t === r.v);
      if (!o) return san('MISS Q: ' + q + ' [' + opts.map(o => o.t).join(' | ') + ']' + (r.note ? ' :: ' + r.note : ''));
      (o.l || o.r).click();
      return san('PICKED ' + o.t + ' :: Q: ' + q + ' — now real-click Save');
    }
    if (ed) {
      const numeric = /how many|years|notice|ctc|salary|compensation|\brate\b|rating|how soon|experience/i.test(q) && !/describe|explain|tell|which|what (projects|tools)/i.test(q);
      const r = A.answer(q, numeric ? 'num' : 'text');
      if (r.stop) return san('STOP ' + r.stop + ' :: Q: ' + q + ' — close the chat, do not Save');
      if (r.write) return san('WRITE (compose from writing.md, usually max 100 chars here; type with real keystrokes) Q: ' + q);
      if (!r.v) return san('MISS Q: ' + q + (r.note ? ' :: ' + r.note : ''));
      ed.focus(); document.execCommand('selectAll', false, null); document.execCommand('insertText', false, r.v);
      return san((r.guess ? 'GUESS typed ' : 'TYPED ') + r.v + ' :: Q: ' + q + ' — read the box, then real-click Save');
    }
    return san('NO INPUT (maybe an upload prompt: click "I will do it later") last lines: ' + lines.slice(-4).join(' / '));
  };

  window.__nkState = function () {
    const b = document.body.innerText;
    if (/daily quota has been expired|quota.*expired/i.test(b)) return 'HARD STOP: Naukri daily quota — stop Naukri for the day';
    if (/error while processing your request/i.test(b)) return 'HARD STOP if it repeats on a second job: old-style Naukri daily cap';
    if (/Apply Confirmation/i.test(document.title) || /saveApply/.test(location.pathname)) return 'CONFIRMED ' + san((b.match(/Applied to[^\n]*|successful(ly)? for \d+ out of \d+[^\n]*/i) || ['(read the page)'])[0]);
    if (/login|sign in/i.test(document.title) && !/mnjuser/.test(location.pathname)) return 'LOGIN PAGE: stop and report';
    return chat() ? 'chat open' : 'job/search page, no chat';
  };
})();
'naukri helpers ready: ' + (window.__nkErr || typeof window.__nkAnswer);
