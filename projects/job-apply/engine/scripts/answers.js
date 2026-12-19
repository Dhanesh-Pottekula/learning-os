// answers.js — generic candidate answer engine driven by my-data/profile.json. Pure functions, no page access.
// RUNS ON:
//   - Node.js (auto-loads profile.json from JOB_APPLY_DATA, ~/.config/job-apply/data-dir, or ../../my-data/profile.json)
//   - Any job site in BrowserOS Neo (run `node engine/scripts/build-answers.js` to create git-ignored answers.bundle.js,
//     or define window.__JA_PROFILE = <profile.json> before pasting this file).
//
// It never clicks anything. It only maps a question to one of:
//   {v:'...'}            answer to use
//   {v:'...', guess:1}   answer from the "unknown technology" default — report it as a guess
//   {stop:'reason'}      do NOT answer, do NOT submit; log the job as needs-action
//   {write:1}            free-text "why you / about you" — write it by hand using writing-guide.md + my-data/writing-proofs.md
//   {miss:1}             not covered. Harmless default? decide by my-data/profile.md; otherwise skip the job.
// If my-data/profile.md and my-data/profile.json ever disagree, profile.md wins: update profile.json and rerun test-answers.js.
(function (root) {
  function loadProfileNode() {
    if (typeof require === 'undefined') return null;
    const fs = require('fs');
    const path = require('path');
    const os = require('os');
    const candidates = [];
    if (process.env.JOB_APPLY_PROFILE) candidates.push(process.env.JOB_APPLY_PROFILE);
    if (process.env.JOB_APPLY_DATA) candidates.push(path.join(process.env.JOB_APPLY_DATA, 'profile.json'));
    const ptr = path.join(os.homedir(), '.config', 'job-apply', 'data-dir');
    try {
      if (fs.existsSync(ptr)) {
        const dir = fs.readFileSync(ptr, 'utf8').trim();
        if (dir) candidates.push(path.join(dir, 'profile.json'));
      }
    } catch (_) {}
    candidates.push(path.resolve(__dirname, '../../my-data/profile.json'));
    candidates.push(path.resolve(__dirname, '../templates/profile.example.json'));
    for (const p of candidates) {
      if (p && fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
    throw new Error('No profile.json found. Run ./setup.sh or create my-data/profile.json.');
  }

  function createEngine(profile) {
    const A = {};
    const P = profile || {};
    const F = P.facts || {};
    const PREF = P.preferences || {};
    const SK = P.skills || {};

    A.PROFILE = P;
    A.FACTS = F;

    const minLpa = Number(PREF.minExpectedLpa || (F.expected && F.expected.lakh) || 0);
    const preferredCities = (PREF.preferredCities || ['remote']).map(s => String(s).toLowerCase());
    const disallowedCities = (PREF.disallowedCities || []).map(s => String(s).toLowerCase());
    const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const prefCityRe = new RegExp(preferredCities.map(escapeRe).join('|') || '$^');
    const disCityRe = disallowedCities.length ? new RegExp('\\b(' + disallowedCities.map(escapeRe).join('|') + ')\\b') : null;

    // Leave these for the candidate. Never answer, never submit past them.
    A.STOP = [
      [/walk.?in|face.?to.?face|\bf2f\b|in.?person (interview|round)|interview (drive|on|scheduled|slot)|\bdrive\b.*(interview|hiring)|available (for|on).*(interview|\d{1,2}(st|nd|rd|th)?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))|virtual interview/, 'interview date / walk-in / face-to-face commitment'],
      [/assessment|online test|coding test|autoproctor|hackerrank|take.*test|complete the (test|assignment)/, 'test or assessment commitment'],
      [/date of birth|\bdob\b|birth ?date|your age\b/, 'date of birth'],
      [/\bpf\b|provident fund|form.?16|\buan\b|payslip|salary slip|bank statement/, 'PF / Form 16 / financial document'],
      [/aadhaa?r|\bpan\b( card| number)?|passport (no|number)|driving licen|voter id|national id|\bssn\b/, 'government ID number'],
      [/covenant|non.?compete|\bbond\b|service agreement|arbitrat|restrictive/, 'legal agreement / covenant'],
      [/terms (and|&) conditions|terms of (use|service)|privacy policy|i agree to|accept the terms/, 'accepting terms in candidate name'],
      [/relative|family member|friend.*work(s|ing)? (at|in|with)/, 'relatives at the company'],
      [/forms\.gle|google form|fill (the|this|out the) form|filled the form/, 'external form to fill first'],
      [/voice (note|record)|record (a|your) (video|audio|voice)|video (intro|resume)/, 'voice or video recording'],
      [/gender|marital|caste|category \(|religion|pronoun/, 'personal demographic question (decline if optional, else leave)'],
      [/negotiable|lowest (ctc|salary)|minimum (ctc|salary) you|can you (accept|work for)|is (this|the) (salary|ctc|budget).*(ok|fine|acceptable)/, 'salary negotiation'],
      [/applied (to|with|at|for) .*(before|earlier|previously|last \d+)|have you applied/, 'applied-before question'],
    ];

    A.ZERO = SK.zeroPattern ? new RegExp(SK.zeroPattern) : /$^/;
    A.KNOWN = SK.knownPattern ? new RegExp(SK.knownPattern) : /$^/;
    A.GENERIC = /information technology|\bit\b(?= (experience|industry))|software (engineering|development|industry)|as an? (software )?(engineer|developer)|work experience|professional|industry|relevant|total|overall|working/g;

    const has = (re, q) => re.test(q);
    A.isZero = q => {
      const cleaned = SK.aiMlCountsAsKnown ? q.replace(/\bai ?\/ ?ml\b|\bai\s*(&|and)\s*ml\b|\bai ml\b/g, 'ai') : q;
      return has(A.ZERO, cleaned);
    };

    A.stopReason = function (q) {
      q = q.toLowerCase();
      // Percentage marks: allow 10th/12th if provided in profile.json, otherwise STOP on percentage/aggregate.
      if (/percentage|% (marks|in)|marks in (10th|12th|x|xii|highest)|aggregate/.test(q)) {
        if (/\b(10th|tenth|ssc|class\s*x\b|\bx\b)/.test(q) && F.marks10th) return null;
        if (/\b(12th|twelfth|hsc|intermediate|class\s*xii\b|\bxii\b)/.test(q) && F.marks12th) return null;
        return 'percentage marks (only CGPA / configured board marks are known)';
      }
      for (const [re, why] of A.STOP) if (re.test(q)) return why;
      return null;
    };

    A.money = function (q) {
      const who = /expect|desired|asking/.test(q) ? 'expected' : /current|present|last drawn|existing/.test(q) ? 'current' : null;
      if (!who || !F[who]) return null;
      if (!/ctc|salary|compensation|package|pay\b|in.?hand|remuneration|lpa|lakh/.test(q)) return null;
      const f = F[who];
      if (/month|in.?hand|per mo/.test(q)) return String(f.monthly);
      if (/lakh|lpa|lacs|lac\b|in l\b/.test(q)) return String(f.lakh);
      return String(f.rupees);
    };

    // kind 'num': the field wants a number (years, days, money, rating, marks)
    A.num = function (q) {
      q = q.toLowerCase();
      if (/current and expected|current\s*(&|\/|and)\s*expected|cctc.*ectc/.test(q)) {
        return { miss: 1, note: 'asks both CTCs in one field: text -> ctcCombinedText; number-only -> expected' };
      }
      if (/\b(10th|tenth|ssc|class\s*x\b|\bx\b)/.test(q) && /mark|percent|%|score/.test(q) && F.marks10th) return { v: String(F.marks10th) };
      if (/\b(12th|twelfth|hsc|intermediate|class\s*xii\b|\bxii\b)/.test(q) && /mark|percent|%|score/.test(q) && F.marks12th) return { v: String(F.marks12th) };
      const m = A.money(q); if (m) return { v: m };
      if (/notice|how soon|when can you (join|start)|days to join|joining (time|period)|last working da/.test(q)) return { v: String(F.noticeDays) };
      if (/out of 5|1 ?- ?5|1 to 5|scale of 5/.test(q)) return { v: String(F.selfRatingOutOf5 || '4') };
      if (/\brate\b|rating|scale of|out of 10|1 ?- ?10|1 to 10/.test(q)) return { v: String(F.selfRatingOutOf10 || '7') };
      if (/cgpa|gpa/.test(q)) return { v: String(F.cgpa) };
      if (/year of (passing|graduation)|graduat(ed|ion) year|passed out/.test(q)) return { v: String(F.gradYear) };
      if (/team size|how many (people|engineers|developers)/.test(q)) return { v: String(F.teamSize || '4') };
      if (!/year|experience|how long|how many|exp\b/.test(q)) return { miss: 1 };
      const t = q.replace(A.GENERIC, ' ');
      if (A.isZero(t)) return { v: '0' };
      if (has(A.KNOWN, t)) return { v: String(F.defaultKnownYears || '2') };
      const bare = t.replace(/\b(how|many|much|long|years?|yrs?|of|experience|exp|do|does|you|your|have|has|had|currently|current|in|with|using|on|the|a|an|is|are|what|number|no|months?|and|please|enter|specify)\b|[?*:().,\-\/]/g, ' ').trim();
      if (bare.length < 3) return { v: String(F.totalYears) };
      return { v: String(F.unknownSkillGuess || '2'), guess: 1 };
    };

    // kind 'yn': the field offers Yes / No
    A.yn = function (q) {
      q = q.toLowerCase();
      const noticeNum = Number(F.noticeDays || 30);
      const authCountry = String(PREF.authorizedCountry || 'india').toLowerCase();
      const abroadList = ['usa', 'u.s.a', 'u.s.', 'united states', 'uk', 'united kingdom', 'canada', 'europe', 'eu', 'australia', 'singapore', 'uae', 'dubai', 'germany', 'netherlands']
        .filter(c => c !== authCountry);
      const abroadRe = new RegExp('\\b(' + abroadList.map(escapeRe).join('|') + ')\\b|\\bin the us\\b|\\bus (citizen|work|person|resident)');
      const abroad = abroadRe.test(q);

      if (/authori[sz]|legally|eligible to work|right to work|work permit|citizen/.test(q)) return { v: abroad ? 'No' : 'Yes' };
      if (/sponsor|visa/.test(q)) return { v: PREF.requiresVisaSponsorship ? 'Yes' : 'No' };
      if (/notice period/.test(q) && !/serving|within|less than|\d/.test(q)) return { stop: 'notice period offered only as Yes/No' };
      if (/serving.*notice|on notice|resigned|last working day/.test(q)) return { v: F.servingNotice ? 'Yes' : 'No' };
      if (/immediate|start immediately|join immediately|within (7|a week|one week|1 week)|7 days/.test(q)) return { v: noticeNum <= 7 ? 'Yes' : 'No' };
      const withinMatch = q.match(/(?:within|in|less than)\s*(\d+)\s*days|(\d+)\s*days\s*or\s*less/);
      if (withinMatch) {
        const days = Number(withinMatch[1] || withinMatch[2]);
        return { v: noticeNum <= days ? 'Yes' : 'No' };
      }
      if (/night shift|us shift|uk shift|rotational shift|graveyard|24.?x.?7/.test(q)) return { v: PREF.nightShiftOk ? 'Yes' : 'No' };
      if (/contract|freelance|part.?time|c2h|temporary|internship|unpaid/.test(q)) return { v: PREF.contractOk ? 'Yes' : 'No' };
      if (/ex.?employee|former employee|previously (worked|employed)|worked (with|for|at) (us|this|our)|interviewed (with|at|here)|ever (worked|interviewed)|associated with/.test(q)) return { v: 'No' };
      if (/currently (employed|working)|are you employed/.test(q)) return { v: F.currentlyEmployed !== false ? 'Yes' : 'No' };
      if (/military|veteran|armed forces/.test(q)) return { v: 'No' };
      if (/disab/.test(q)) return { v: 'No' };
      if (/master|phd|post.?grad|\bm\.?tech\b|\bmba\b/.test(q)) return { v: F.hasMastersOrPhd ? 'Yes' : 'No' };
      if (/tier.?1|\biit\b|\bnit\b|\bbits\b|premier institute/.test(q)) return { v: F.tier1Institute ? 'Yes' : 'No' };
      if (/bachelor|degree|graduat|b\.?tech|b\.?e\b/.test(q)) {
        const asksCS = /computer|\bcs\b|\bcse\b|\bit\b|information tech|electronics|\bece\b|\beee\b|math/.test(q);
        return { v: asksCS ? (F.degreeIsCS ? 'Yes' : 'No') : 'Yes' };
      }
      if (/background (check|verification)|bgv/.test(q)) return { v: 'Yes' };
      if (/relocat|based (in|out of)|residing|located in|commut|on.?site|work from office|\bwfo\b|hybrid|days? (a|per) week|5 days|in.?office|\boffice\b|comfortable (working|with) (from|in)|current location/.test(q)) {
        const other = disCityRe ? q.match(disCityRe) : null;
        const ours = prefCityRe.test(q);
        if (other && !ours) return { stop: 'location is ' + other[0] + ' (outside preferred cities: ' + preferredCities.join(', ') + ')' };
        if (/saturday|6 days|six days/.test(q) && !PREF.saturdayOk) return { stop: 'six-day week / Saturday working' };
        return { v: 'Yes' };
      }
      if (/travel/.test(q)) return { miss: 1 };
      if (A.isZero(q)) return { v: 'No' };
      if (has(A.KNOWN, q)) return { v: 'Yes' };
      return { miss: 1 };
    };

    // kind 'text': a free text box
    A.text = function (q) {
      q = q.toLowerCase();
      if (/ex.?(infosys|employee)|employee (id|number|code)/.test(q)) return { v: 'NA' };
      if (/linkedin/.test(q)) return { v: F.linkedin };
      if (/github/.test(q)) return { v: F.github };
      if (/portfolio|website|personal (site|url)|\burl\b/.test(q)) return { v: F.portfolio };
      if (/first name/.test(q)) return { v: F.first };
      if (/last name|surname|family name/.test(q)) return { v: F.last };
      if (/full name|your name|^name\b|legal name/.test(q)) return { v: F.name };
      if (/e-?mail/.test(q)) return { v: F.email };
      if (/phone|mobile|contact number|whatsapp/.test(q)) return { v: F.phone };
      if (/preferred location/.test(q)) return { v: F.preferredLocation || F.city };
      if (/city|current location|where.*(based|located|live)|location/.test(q)) return { v: F.city };
      if (/country/.test(q)) return { v: F.country };
      if (/current (company|employer|organi[sz]ation)|present (company|employer)/.test(q)) return { v: F.company };
      if (/current (title|designation|role)|job title|designation/.test(q)) return { v: F.title };
      if (/university|college|institute|school/.test(q)) return { v: F.university };
      if (/degree|qualification|education/.test(q)) return { v: F.degree };
      if (/current and expected|current\s*(&|\/|and)\s*expected|cctc.*ectc/.test(q)) return { v: F.ctcCombinedText };
      if (/notice|last working da|when can you (join|start)|how soon|earliest.*start/.test(q)) return { v: F.noticeText };
      if (/reason for (job )?change|why.*(leaving|looking|change)|reason for leaving/.test(q)) return { v: F.reasonForChange };
      if (/holding.*offer|other offers|offer in hand/.test(q)) return { v: F.holdingOffers };
      const n = A.num(q); if (n.v && !n.guess) return n;
      if (/cover letter|why (should|do|are)|describe|tell us|about (yourself|you)|summary|additional|anything else|highlight|project|achievement|proud|interest|motivat|what makes|headline|message|note to/.test(q)) return { write: 1 };
      if (n.v) return n;
      return { miss: 1 };
    };

    // kind 'choice': pick one of the offered option labels. Returns {v: <exact option text>}.
    A.choice = function (q, opts) {
      q = q.toLowerCase();
      const find = re => opts.find(o => re.test(o));
      const yn = opts.length <= 3 && opts.some(o => /^yes\b/i.test(o.trim())) && opts.some(o => /^no\b/i.test(o.trim()));
      if (yn) {
        const r = A.yn(q); if (!r.v) return r;
        return { v: opts.find(o => new RegExp('^' + r.v + '\\b', 'i').test(o.trim())) };
      }
      let o;
      if (/notice|how soon|join|start/.test(q)) {
        const nd = Number(F.noticeDays || 30);
        const re = nd <= 15
          ? /15 days|^15$|0 ?- ?15|less than (15|30)|within (15|30)|15 days or less|2 weeks|<\s*30/i
          : /30 days|^30$|1 month|15 ?- ?30|within 30|less than 30|1 month or less/i;
        o = find(re);
        return o ? { v: o } : { miss: 1 };
      }
      if (/ctc|salary|compensation|pay|budget/.test(q)) {
        return { stop: 'pay question with options — check figure against minExpectedLpa (' + minLpa + ' LPA) in profile.md' };
      }
      if (/location|city|relocat|based/.test(q)) {
        o = opts.find(x => (new RegExp('currently in this location|' + prefCityRe.source, 'i').test(x)) && (!disCityRe || !disCityRe.test(x.toLowerCase())));
        return o ? { v: o } : { stop: 'location options do not include preferred cities (' + preferredCities.join(', ') + ')' };
      }
      if (/total|overall/.test(q) && /experience|year/.test(q)) {
        const ty = Number(F.totalYears || 3);
        const re = new RegExp(`(${ty - 1}|${ty}) ?(-|to) ?(${ty}|${ty + 1}|${ty + 2})|more than ${ty - 1}|^${ty} years?$|<\\s*${ty}|less than ${ty}`, 'i');
        o = find(re);
        return o ? { v: o } : { miss: 1, note: 'no range containing totalYears=' + ty };
      }
      if (/experience|year|proficien|how (well|much)/.test(q)) {
        if (A.isZero(q)) { o = find(/^0|none|no experience|not much|never|less than 1|<\s*1/i); return o ? { v: o } : { miss: 1 }; }
        if (has(A.KNOWN, q)) {
          const ky = Number(F.defaultKnownYears || 2);
          const re = new RegExp(`(${ky - 1}|${ky}) ?(-|to) ?(${ky}|${ky + 1}|${ky + 2})|^${ky} years?$|more than ${ky - 1}`, 'i');
          o = find(re);
          return o ? { v: o } : { miss: 1, note: 'no range containing knownYears=' + ky };
        }
        return { miss: 1 };
      }
      if (/employment (status|type)|currently/.test(q)) { o = find(/currently employed|full.?time|employed/i); return o ? { v: o } : { miss: 1 }; }
      if (/english|language proficien/.test(q)) { o = find(/professional|fluent|advanced/i); return o ? { v: o } : { miss: 1 }; }
      if (/education|qualification|degree/.test(q)) { o = find(/bachelor|b\.?tech|graduate/i); return o ? { v: o } : { miss: 1 }; }
      if (/veteran|military|disab|ethnic|hispanic|race/.test(q)) { o = find(/decline|prefer not|don.?t wish|do not (wish|want)/i) || find(/never served|not a/i); return o ? { v: o } : { miss: 1 }; }
      return { miss: 1 };
    };

    // One entry point. kind: 'num' | 'yn' | 'text' | 'choice'. STOP patterns are checked first, always.
    A.answer = function (question, kind, options) {
      const q = String(question || '').replace(/\s+/g, ' ').trim();
      if (!q) return { miss: 1 };
      const why = A.stopReason(q);
      if (why && /demographic/.test(why) && kind === 'choice') {
        const d = (options || []).find(o => /decline|prefer not|don.?t wish|do not (wish|want)/i.test(o));
        if (d) return { v: d };
      }
      if (why) return { stop: why };
      if (kind === 'num') return A.num(q);
      if (kind === 'yn') return A.yn(q);
      if (kind === 'choice') return A.choice(q, options || []);
      return A.text(q);
    };

    return A;
  }

  const profile = (root && root.__JA_PROFILE) || loadProfileNode();
  const A = createEngine(profile);
  A.createEngine = createEngine;
  root.__JA = A;
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
