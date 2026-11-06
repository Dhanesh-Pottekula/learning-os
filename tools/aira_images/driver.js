// AIRA picture-run driver. Runs INSIDE the signed-in AIRA API page (http://localhost:8000), so every
// request carries the user's session cookie, and sends exactly what the mobile app sends:
//   1. POST /v1/omni/sessions {t}                      -> one chat session per chapter per lane
//   2. ws /v2/ws  omni.send_user_query {sId, trans, audio:false}   (a real typed chat turn)
//   3. the main model's screen holds `id = GeneratedImage("description")`
//   4. ws omni.resolve_slot {line: `id = GeneratedImage("description", <<slot>>)`, name: generate_image,
//      args: {prompt}}  -> lang.delta with the filled statement carrying the signed image URL
//   5. POST helper /result -> the helper downloads and saves <name>.webp
//
// Load and start from the AIRA page (javascript tool):
//   (0, eval)(await (await fetch('http://127.0.0.1:8790/driver.js')).text());
//   await window.__airaRun.start({ label: 'DDIA', lanes: 2 });
// Status: window.__airaRun.state  ·  Stop after the current jobs: window.__airaRun.stop()
//
// Gotchas baked in:
// - omni.process_end can arrive BEFORE the last lang.delta: wait for the statement, then fall back to the
//   stored turn of THIS prompt (matched by its query text; never "the last turn", which can be the previous one).
// - The statement may not start its line; match it anywhere and take the last one.
// - The model sometimes answers in plain text ("I can't generate the image directly…") after loading its
//   writing skill: retry that job once in a fresh session.
(() => {
  const HELPER = 'http://127.0.0.1:8790';
  const STMT = /(\w+) = GeneratedImage\(("(?:[^"\\\n]|\\.)*")\)/g;
  const run = (window.__airaRun = window.__airaRun || {});
  const bySid = {};
  const waiters = new Set();
  let ws;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const post = (path, body) =>
    fetch(HELPER + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

  function connect() {
    return new Promise((ok, bad) => {
      ws = new WebSocket('ws://localhost:8000/v2/ws');
      ws.onmessage = (e) => {
        const o = JSON.parse(e.data);
        if (o.sId) (bySid[o.sId] ||= []).push(o);
        for (const w of waiters) w();
      };
      ws.onopen = ok;
      ws.onerror = bad;
      ws.onclose = () => { run.state && (run.state.wsClosed = (run.state.wsClosed || 0) + 1); };
    });
  }
  async function send(obj) {
    if (!ws || ws.readyState !== 1) await connect();
    ws.send(JSON.stringify(obj));
  }
  function waitFor(test, ms) {
    return new Promise((res) => {
      const check = () => { const v = test(); if (v) { waiters.delete(check); clearTimeout(t); res(v); } };
      const t = setTimeout(() => { waiters.delete(check); res(null); }, ms);
      waiters.add(check);
      check();
    });
  }
  async function newSession(title) {
    const r = await fetch('/v1/omni/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: title }) });
    if (!r.ok) throw new Error('session ' + r.status + ' (signed out?)');
    return (await r.json()).sId;
  }
  function lastStmt(text) {
    let m, last = null;
    STMT.lastIndex = 0;
    while ((m = STMT.exec(text))) last = { id: m[1], desc: JSON.parse(m[2]) };
    return last;
  }
  const strings = (v, out = []) => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
    return out;
  };
  function langSince(sid, from) {
    let p = '';
    for (const o of (bySid[sid] || []).slice(from))
      if (o.event_type === 'live_event') for (const m of o.message) if (m.op === 'lang.delta') p += m.text;
    return p;
  }
  async function storedStmt(sid, query) {
    const t = await (await fetch(`/v1/omni/sessions/${sid}/turns`)).json();
    const turn = [...t.turns].reverse().find((tr) => tr.parts.some((p) => p.type === 'user_query' && (p.query || '').includes(query.slice(0, 160))));
    return turn ? lastStmt(strings(turn).join('\n')) : null;
  }

  async function one(job, sid) {
    const query = 'Generate an image of this scene for me: ' + job.scene;
    const from = (bySid[sid] ||= []).length;
    await send({ fn: 'omni.send_user_query', sId: sid, trans: query, audio: false });
    if (!(await waitFor(() => bySid[sid].slice(from).some((o) => o.event_type === 'omni.process_end'), 240000)))
      throw new Error('reply timed out');
    let s = await waitFor(() => lastStmt(langSince(sid, from)), 20000);
    if (!s) { await sleep(4000); s = await storedStmt(sid, query); }
    if (!s) throw Object.assign(new Error('no GeneratedImage in reply'), { refused: true });

    const from2 = bySid[sid].length;
    await send({ fn: 'omni.resolve_slot', sId: sid, line: `${s.id} = GeneratedImage(${JSON.stringify(s.desc)}, <<slot>>)`, name: 'generate_image', args: { prompt: s.desc } });
    const got = await waitFor(() => {
      for (const o of bySid[sid].slice(from2)) {
        const text = JSON.stringify(o);
        if (text.includes('slot_failed')) return { fail: text.slice(0, 200) };
        if (o.event_type === 'live_event')
          for (const m of o.message)
            if (m.op === 'lang.delta' && m.text.includes(s.id + ' = GeneratedImage') && /https?:\/\//.test(m.text))
              return { url: m.text.match(/https?:\/\/[^"]+/)[0] };
      }
      return null;
    }, 240000);
    if (!got) throw new Error('picture timed out');
    if (got.fail) throw new Error('slot failed ' + got.fail);
    if (!(await post('/result', { name: job.name, url: got.url, desc: s.desc })).ok) throw new Error('save failed');
  }

  async function lane(k, list, label) {
    const st = run.state;
    const sessions = {};
    for (const job of list) {
      if (st.stopping) break;
      const ch = job.page.slice(0, 4);
      st.active[k] = job.name;
      try {
        sessions[ch] ||= await newSession(`${label} ${ch} pictures ${k + 1}`);
        try {
          await one(job, sessions[ch]);
        } catch (e) {
          if (!e.refused) throw e;
          sessions[ch] = await newSession(`${label} ${ch} pictures ${k + 1}b`);
          await one(job, sessions[ch]);
        }
        st.done++;
      } catch (e) {
        st.failed++;
        st.fails.push(job.name + ': ' + e.message);
        await post('/fail', { name: job.name, reason: e.message }).catch(() => {});
      }
    }
    st.active[k] = 'finished';
  }

  run.start = async ({ label = 'Book', lanes = 2 } = {}) => {
    const jobs = await (await fetch(HELPER + '/jobs')).json();
    run.state = { total: jobs.length, done: 0, failed: 0, fails: [], active: {}, stopping: false };
    try { ws && ws.close(); } catch {}
    await connect();
    const split = Array.from({ length: lanes }, () => []);
    jobs.forEach((j, i) => split[i % lanes].push(j));
    run.promise = Promise.all(split.map((l, k) => lane(k, l, label)));
    return { jobs: jobs.length, lanes };
  };
  run.stop = async () => { if (run.state) run.state.stopping = true; await (run.promise || Promise.resolve()); return run.state; };
})();
