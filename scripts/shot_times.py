"""Map storyboard shots to audio time ranges using production/sentence_times.json.
Audio is the timing authority: each shot starts at the first sentence matching its narration anchor
and runs until the next shot starts (last shot runs to the end of the audio)."""
import glob, json, re, unicodedata as u

N = lambda s: re.sub(r'[\s“”"‘’,.!?।…\-—:;]+', '', u.normalize('NFC', s))
AUDIO_END = 886.99
sb = open(glob.glob('inputs/storyboard/*.md')[0], encoding='utf-8').read().split('\n')
S = json.load(open('production/sentence_times.json', encoding='utf-8'))
SN = [N(s['text']) for s in S]

shots, cur = [], None
for i, l in enumerate(sb):
    m = re.match(r'### SHOT (\d+) — (.*)', l)
    if m:
        if int(m.group(1)) <= len(shots):
            break  # appendix repeats
        cur = {'shot': int(m.group(1)), 'title': m.group(2).strip(), 'sb_line': i + 1}
        shots.append(cur)
        continue
    if cur:
        k = re.match(r'- \*\*([^:*]+):\*\*\s*(.*)', l)
        if k:
            cur[k.group(1).strip()] = k.group(2).strip()

pos = 0
for sh in shots:
    a = sh.get('Narration anchor', '')
    frags = [N(f) for f in re.split(r'…|\.\.\.', a) if len(N(f)) >= 4]
    sh['start_sentence'] = None
    if not frags:
        continue
    head = frags[0][:12]
    for j in range(pos, len(S)):
        if head in SN[j] or SN[j][:12] in frags[0]:
            sh['start_sentence'] = j
            pos = j
            break
    tail = frags[-1][-10:]
    sh['end_sentence'] = sh['start_sentence']
    if sh['start_sentence'] is not None:
        for j in range(sh['start_sentence'], min(len(S), sh['start_sentence'] + 12)):
            if tail in SN[j]:
                sh['end_sentence'] = j
                break

out = []
for i, sh in enumerate(shots):
    st = sh['start_sentence']
    start = S[st]['start'] if st is not None else None
    nxt = next((s for s in shots[i + 1:] if s['start_sentence'] is not None), None)
    end = S[nxt['start_sentence']]['start'] if nxt else AUDIO_END
    if i == 0:
        start = 0.0
    out.append({
        'shot': sh['shot'], 'title': sh['title'], 'sb_line': sh['sb_line'],
        'start': round(start, 2) if start is not None else None, 'end': round(end, 2),
        'start_frame': round(start * 30) if start is not None else None, 'end_frame': round(end * 30),
        'anchor_sentences': [st, sh.get('end_sentence')],
        'anchor_ok': st is not None,
    })
json.dump(out, open('production/shot_times.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
bad = [o['shot'] for o in out if not o['anchor_ok']]
print(len(out), 'shots; unmatched:', bad)
