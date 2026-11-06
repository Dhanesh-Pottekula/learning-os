// Run in the Gemini tab (javascript_tool) after the relay redirected it there with #job=...
// Sends the job's prompt, waits for a NEW generated image (a blob: <img> that was not on the page
// before sending), then hands it to the relay. Returns at once; the tab navigates by itself.
// To keep each call small, store this file once in Gemini's localStorage as "__relay" and run TICK:
//   (()=>{if(location.port==='8799'){if(/STOPPED|DONE/.test(document.title))throw Error(document.title);return 'relay '+document.title}return eval(localStorage.__relay)})()
(() => {
  const R = 'http://127.0.0.1:8799';
  const STYLE = 'Style: flat vector editorial illustration in the manner of a high-quality science magazine explainer. Clean rounded geometric shapes, no outlines, subtle paper-grain texture, soft drop-shadows only under objects. Limited palette: deep teal, warm amber, muted plum, soft coral accents, warm greys, on a plain warm off-white background that fills the whole frame edge to edge. Friendly, simply drawn Indian characters with minimal facial detail but expressive posture. Rich environmental detail in the props, but a calm, uncluttered composition with clear visual flow and generous margins. Labels in a clean bold geometric sans-serif, dark charcoal, spelled exactly as given, each appearing once. No other words, numbers only where specified, no watermark, no logos, no brand names. 3:2 landscape.';
  if (location.host !== 'gemini.google.com' || !location.hash.startsWith('#job=')) return 'idle ' + location.href.slice(0, 50);
  if (window.__job) return 'busy ' + window.__job.name;
  const job = window.__job = JSON.parse(decodeURIComponent(location.hash.slice(5)));
  history.replaceState(null, '', location.pathname);   // keep the long prompt out of the address bar
  const fail = msg => location.assign(R + '/fail?name=' + job.name + '&msg=' + encodeURIComponent(msg.slice(0, 200)));
  (async () => {
    let ed;
    for (let t = 0; t < 40 && !(ed = document.querySelector('.ql-editor')); t++) await new Promise(r => setTimeout(r, 250));
    if (!ed) return fail('no prompt box (signed out?)');
    // A reopened chat loads its old answers (and their images) late, so let it settle, then only
    // accept an image from a model-response that appears after this prompt is sent.
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const count = () => document.querySelectorAll('model-response').length;
    for (let t = 0, last = -1, same = 0; t < 40 && same < 4; t++) { const n = count() * 1000 + document.querySelectorAll('img').length; same = n === last ? same + 1 : 0; last = n; await sleep(500); }
    const before = count();
    ed.focus();
    document.execCommand('insertText', false, 'Generate an image. ' + job.scene + ' ' + STYLE);
    await sleep(600);
    const send = document.querySelector('button[aria-label*="Send"]');
    if (!send) return fail('no send button');
    send.click();
    for (let t = 0; t < 60; t++) {           // up to ~3 minutes
      await sleep(3000);
      const resp = [...document.querySelectorAll('model-response')].slice(before);
      const fresh = resp.flatMap(m => [...m.querySelectorAll('img')]).filter(i => i.src.startsWith('blob:') && i.complete && i.naturalWidth > 300);
      if (fresh.length) {
        const im = fresh[fresh.length - 1], c = document.createElement('canvas');
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        c.getContext('2d').drawImage(im, 0, 0);
        const b64 = c.toDataURL('image/webp', 0.85).split(',')[1];
        return location.assign(R + '/save?book=' + encodeURIComponent(job.book) + '&name=' + job.name +
          '&chat=' + encodeURIComponent(location.pathname) + '#' + b64);
      }
    }
    const replies = document.querySelectorAll('message-content, model-response');
    fail('no image after 3 min: ' + (replies.length ? replies[replies.length - 1].innerText : document.body.innerText.slice(-200)));
  })();
  return 'started ' + job.name;
})()
