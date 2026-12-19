// load-in-page.js — load the helper scripts into a page WITHOUT pasting them.
// RUNS ON: Naukri, Foundit, Cutshort (tested 2026-11-25 on Naukri and Foundit).
// DOES NOT WORK on LinkedIn: its CSP blocks eval. There, paste answers.js and linkedin-easy-apply.js inline instead.
//
// Step 1. Run this snippet in the page (javascript_tool). It adds a nearly invisible file input.
// Step 2. `find` "job-apply script loader file input", then `file_upload` to that ref with the script paths, e.g.
//           ["<JOB_APPLY_ROOT>/engine/scripts/answers.bundle.js", "<JOB_APPLY_ROOT>/engine/scripts/naukri.js"]      (never click the input)
// Step 3. Run __jaLoad() in the page. It evals answers.bundle.js first, then the rest, and keeps the code in window.name
//         so that after a navigation on the same site you only need:   (0,eval)(window.name.split('\u0001')[1])
//         (window.name also carries the seen ids before the \u0001: set them with __jaSeen('id1,id2,...')).
(function () {
  let i = document.getElementById('__jaLoader');
  if (!i) {
    i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.id = '__jaLoader';
    i.setAttribute('aria-label', 'job-apply script loader');
    i.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;opacity:0.01';
    document.body.appendChild(i);
  }
  window.__jaLoad = async function () {
    const isAns = n => n === 'answers.bundle.js' || n === 'answers.js';
    const fs = [...document.getElementById('__jaLoader').files].sort((a, b) => (isAns(a.name) ? -1 : isAns(b.name) ? 1 : 0));
    if (!fs.length) return 'no files uploaded yet';
    let code = ''; for (const f of fs) code += (await f.text()) + '\n;';
    let res; try { res = (0, eval)(code); } catch (e) { return 'EVAL ERR (CSP? paste inline instead): ' + e.message.slice(0, 80); }
    window.name = (window.name || '').split('\u0001')[0] + '\u0001' + code;
    return 'loaded ' + fs.map(f => f.name).join(', ') + ' -> ' + String(res);
  };
  window.__jaSeen = function (ids) { window.name = String(ids || '') + '\u0001' + ((window.name || '').split('\u0001')[1] || ''); return 'seen ids stored: ' + String(ids || '').split(',').filter(Boolean).length; };
})();
'loader input ready';
