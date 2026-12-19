#!/usr/bin/env node
// test-answers.js — regression test for answers.js, driven dynamically from your my-data/profile.json.
// RUNS ON: your Mac/Linux shell, not a web page.   node engine/scripts/test-answers.js
const A = require('./answers.js');
const F = A.FACTS;
const PREF = A.PROFILE.preferences || {};

const noticeNum = Number(F.noticeDays || 30);
const prefCity = (PREF.preferredCities && PREF.preferredCities[0]) || F.city || 'Bengaluru';
const badCity = (PREF.disallowedCities && PREF.disallowedCities[0]) || 'mumbai';
const knownY = String(F.defaultKnownYears || '2');
const guessY = String(F.unknownSkillGuess || '2');

// [question, kind, expected, options?]   expected: a value, 'STOP', 'WRITE', 'MISS', or 'GUESS:<n>'
const cases = [
  // --- answers that went wrong historically ---
  [`Are you based in ${prefCity} or willing to relocate?`, 'yn', 'Yes'],
  ['Are you available for a virtual interview on 21 Nov?', 'yn', 'STOP'],
  ['Do you have experience working with a marketing agency?', 'yn', 'MISS'],
  ['How many years of software engineering experience do you have?', 'num', String(F.totalYears)],
  ['What is your notice period?', 'yn', 'STOP'],
  ['Can you start immediately?', 'yn', noticeNum <= 7 ? 'Yes' : 'No'],
  ['How many years of Java experience?', 'num', '0'],
  ['How many years of Information Technology experience do you currently have?', 'num', String(F.totalYears)],
  ['How many years of professional experience do you have?', 'num', String(F.totalYears)],
  ['Overall experience - 7 Years', 'num', String(F.totalYears)],
  ['Total years of experience in Python', 'num', knownY],
  // --- loose word matching ---
  ['Are you interested in this opportunity?', 'yn', 'MISS'],
  ['Are you comfortable with a voice process?', 'yn', 'MISS'],
  ['Have you built microservices?', 'yn', 'MISS'],
  [`Are you authorized to work in ${F.country} without sponsorship?`, 'yn', 'Yes'],
  ['Why do you want to work with us? Are you legally eligible to work?', 'yn', 'Yes'],
  ['Do you have experience with REST APIs?', 'yn', 'Yes'],
  ['Do you have experience with Git?', 'yn', 'Yes'],
  // --- stop list ---
  ['Are you okay with a face to face interview at our office?', 'yn', 'STOP'],
  ['Walk-in drive on Saturday, will you attend?', 'yn', 'STOP'],
  ['Please enter your Date of Birth', 'text', 'STOP'],
  ['Do you have PF and form 16?', 'yn', 'STOP'],
  ['Do you have any restrictive covenants (noncompete/confidentiality) with current employer?', 'yn', 'STOP'],
  ['Percentage in highest qualification', 'choice', 'STOP', ['70+', '60-70']],
  ['Do you have any relative working at our company?', 'yn', 'STOP'],
  ['Please fill the form https://forms.gle/abc', 'choice', 'STOP', ['Yes - Filled the form', 'No-Not interested']],
  ['Kindly complete the online assessment (autoproctor link)', 'yn', 'STOP'],
  ['I agree to the Terms and Conditions and Privacy Policy', 'yn', 'STOP'],
  ['Aadhaar number', 'text', 'STOP'],
  ['Have you applied to this company before?', 'yn', 'STOP'],
  [`Are you willing to work from our ${badCity} office?`, 'yn', 'STOP'],
  ['Work from office Mon-Fri + alternate Saturdays?', 'yn', PREF.saturdayOk ? 'Yes' : 'STOP'],
  // --- board marks (when configured) ---
  ...(F.marks10th ? [['10th percentage marks', 'num', String(F.marks10th)]] : []),
  ...(F.marks12th ? [['12th percentage marks', 'num', String(F.marks12th)]] : []),
  // --- money, every format ---
  ['Current CTC (in LPA)', 'num', String(F.current.lakh)],
  ['Expected CTC in lakhs', 'num', String(F.expected.lakh)],
  ['What is your current CTC?', 'num', String(F.current.rupees)],
  ['Expected annual compensation', 'num', String(F.expected.rupees)],
  ['Expected monthly salary', 'num', String(F.expected.monthly)],
  ['Current in-hand salary per month', 'num', String(F.current.monthly)],
  ['Current and expected CTC', 'text', F.ctcCombinedText],
  // --- notice ---
  ['Notice period (in days)', 'num', String(F.noticeDays)],
  ['How soon can you join?', 'text', F.noticeText],
  ['Are you currently serving your notice period?', 'yn', F.servingNotice ? 'Yes' : 'No'],
  ['Can you join within 30 days?', 'yn', noticeNum <= 30 ? 'Yes' : 'No'],
  // --- years & ratings ---
  ['Total years of experience', 'num', String(F.totalYears)],
  ['How many years of work experience do you have with Python (Programming Language)?', 'num', knownY],
  ['How many years of experience with React.js?', 'num', knownY],
  ['Years of experience with TypeScript', 'num', knownY],
  ['Years of experience in Docker', 'num', knownY],
  ['Years of experience with Kubernetes', 'num', '0'],
  ['How many years of experience do you have with Figma?', 'num', `GUESS:${guessY}`],
  ['Rate your DSA skills out of 10', 'num', String(F.selfRatingOutOf10 || '7')],
  ['CGPA', 'num', String(F.cgpa)],
  // --- yes / no ---
  ['Will you now or in the future require visa sponsorship?', 'yn', PREF.requiresVisaSponsorship ? 'Yes' : 'No'],
  ['Are you authorized to work in the United States?', 'yn', 'No'],
  ['Are you open to night shift?', 'yn', PREF.nightShiftOk ? 'Yes' : 'No'],
  ['Are you okay with a 6 month contract role?', 'yn', PREF.contractOk ? 'Yes' : 'No'],
  ['Have you completed a Bachelor\'s degree?', 'yn', 'Yes'],
  ['Do you have a Bachelor\'s degree in Computer Science?', 'yn', F.degreeIsCS ? 'Yes' : 'No'],
  ['Are you from a Tier-1 institute (IIT/NIT)?', 'yn', F.tier1Institute ? 'Yes' : 'No'],
  ['Do you have experience with Kubernetes?', 'yn', 'No'],
  ['Do you have hands-on experience building RAG pipelines?', 'yn', 'Yes'],
  ['Do you have experience in the insurance domain?', 'yn', 'MISS'],
  // --- text ---
  ['Are you an ex-employee? If yes provide ID, if no mention NA', 'text', 'NA'],
  ['LinkedIn Profile URL', 'text', F.linkedin],
  ['GitHub URL', 'text', F.github],
  ['Current location', 'text', F.city],
  ['Why do you want to work here?', 'text', 'WRITE'],
  ['Tell us about a project you are proud of', 'text', 'WRITE'],
  // --- choices ---
  ['Gender', 'choice', 'Decline To Self Identify', ['Male', 'Female', 'Decline To Self Identify']],
  ['Gender', 'choice', 'STOP', ['Male', 'Female']],
  ['Is the offered CTC of 16 LPA okay?', 'choice', 'STOP', ['Yes, this works', 'Lower than I expect']],
  ['Is the location okay?', 'choice', 'I am currently in this location and okay with it', ['I am currently in this location and okay with it', 'I can relocate', 'No']],
  ['Preferred work location', 'choice', 'STOP', ['Delhi', 'Gurugram - Remote']],
  ['Total experience', 'choice', '2-4 years', ['0-2 years', '2-4 years', '4-6 years']],
  ['How many years of Python?', 'choice', '1-2 yrs', ['< 1 yr', '1-2 yrs', '3-5 yrs']],
  ['Veteran status', 'choice', 'I don\'t wish to answer', ['I am a veteran', 'I am not a protected veteran', 'I don\'t wish to answer']],
];

let fail = 0;
for (const [q, kind, want, opts] of cases) {
  const r = A.answer(q, kind, opts);
  const got = r.stop ? 'STOP' : r.write ? 'WRITE' : r.miss ? 'MISS' : r.guess ? 'GUESS:' + r.v : r.v;
  if (got !== want) {
    fail++;
    console.log('FAIL', JSON.stringify(q), kind, '\n   want', want, '\n   got ', got, r.stop || r.note || '');
  }
}
console.log(`Profile: ${F.name} (${F.email})`);
console.log(fail ? `${fail} of ${cases.length} FAILED` : `all ${cases.length} passed`);
process.exit(fail ? 1 : 0);
