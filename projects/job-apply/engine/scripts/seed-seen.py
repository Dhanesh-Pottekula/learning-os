#!/usr/bin/env python3
# seed-seen.py — one-time build of seen.tsv from the old logs in history/ (8 Nov - 21 Nov 2026 runs,
# the 2 Nov and 7 Nov runs, and the old seen_*.txt id lists in ~/.claude/job-apply).
# RUNS ON: your Mac shell.   python3 "skill/scripts/seed-seen.py"      (safe to rerun: it rewrites only seed rows)
import os, re, subprocess, glob, time

HERE = os.path.dirname(os.path.realpath(__file__))
ROOT = os.path.realpath(os.path.join(HERE, '..', '..'))
SEEN = os.path.join(ROOT, 'my-data', 'state', 'seen.tsv')
SH = os.path.join(HERE, 'seen.sh')

def key(company, role):
    return subprocess.run(['bash', SH, 'key', company, role], capture_output=True, text=True).stdout.strip()

def platform_of(text, fname):
    t = text.lower()
    for p in ('naukri', 'linkedin', 'cutshort', 'foundit'):
        if p in t: return p
    if 'yc' in fname: return 'yc-workatastartup'
    for p in ('naukri', 'linkedin'):
        if p in fname: return p
    return 'unknown'

def ids_in(text, plat):
    if plat == 'naukri':   return re.findall(r'\b\d{12}\b', text)
    if plat == 'linkedin': return re.findall(r'\b4\d{9}\b', text)
    if plat == 'foundit':  return re.findall(r'\b\d{8}\b', text)
    if plat == 'yc-workatastartup': return re.findall(r'/jobs/(\d+)', text)
    return []

rows, seen_pairs = [], set()
def add(state, plat, jid, company, role, date):
    company, role = company.strip(), role.strip()
    k = key(company, role) if company and role and company != '—' and role != '—' else ''
    if (state, plat, jid, k) in seen_pairs: return
    seen_pairs.add((state, plat, jid, k))
    rows.append('\t'.join(['0', state, plat, jid or '-', date + ' seed', k, company, role, 'seed']))

for path in sorted(glob.glob(os.path.join(ROOT, 'history', '*.md'))):
    fname = os.path.basename(path)
    for line in open(path, encoding='utf-8'):
        if line.startswith('Cutshort sent ('):
            for item in line.split(':', 1)[1].split(';'):
                if '@' in item:
                    role, company = item.rsplit('@', 1)
                    add('applied', 'cutshort', '-', company, role, '2026-11-10')
            continue
        if not line.startswith('|') or '---' in line[:8]: continue
        c = [x.strip() for x in line.strip().strip('|').split('|')]
        if len(c) < 6 or not re.match(r'20\d\d-\d\d-\d\d', c[0]): continue
        date = c[0]
        if 'applications-log-' in fname:          # Date|Company|Role|Location|Link|Status|Notes
            plat, company, role, link, status = platform_of('', fname), c[1], c[2], c[4], c[5]
        else:                                     # Date|Platform|Company|Role|Location|Link|Status|Notes
            if len(c) < 7: continue
            plat, company, role, link, status = platform_of(c[1], fname), c[2], c[3], c[5], c[6]
        s = status.lower()
        if re.search(r'not applied|not sent|stuck|blocked|unknown', s): state = 'skipped'
        elif 'applied' in s: state = 'applied'
        elif 'needs' in s: state = 'needs'
        else: state = 'skipped'
        ids = ids_in(link + ' ' + company + ' ' + role, plat) or ['-']
        multi = len(ids) > 1 or ',' in company or ' x' in company
        for jid in ids:
            # rows that bundle several companies: keep the ids, do not invent a company+role key
            add(state, plat, jid, '' if multi else company, '' if multi else role, date)

for fname, plat in (('seen_naukri.txt', 'naukri'), ('seen_ids.txt', 'naukri'), ('seen_li.txt', 'linkedin')):
    p = os.path.expanduser('~/.claude/job-apply/' + fname)
    if os.path.exists(p):
        for jid in open(p).read().split():
            add('skipped', plat, jid, '', '', 'old-seen-list')

keep = []
if os.path.exists(SEEN):
    keep = [l.rstrip('\n') for l in open(SEEN, encoding='utf-8') if l.strip() and not l.rstrip('\n').endswith('\tseed')]
with open(SEEN, 'w', encoding='utf-8') as f:
    f.write('\n'.join(rows + keep) + '\n')
by = {}
for r in rows: by[r.split('\t')[1]] = by.get(r.split('\t')[1], 0) + 1
print('seed rows', len(rows), by, '| kept live rows', len(keep))
