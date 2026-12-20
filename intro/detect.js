// Who gets an introduction. Reads a brief (the Markdown script: "## heading" sections, narration paragraphs, bracketed
// on-screen lines) and a list of the people in the story, and measures how much of the narration each one carries.
// No model: the same brief always gives the same answer.
//   node intro/detect.js brief.md "Henry Rouse" "George Dimick" ...
//
// A paragraph counts for a person when it names them (surname as a word, not as part of another name: "the Rouse
// Estate" is not Rouse), or when it names nobody on the list, says he/his/him/she/her, and the last person named in
// that section was them. Major: in at least MIN_SECTIONS sections and MIN_SHARE of the words. At most MAX_MAJOR.
import fs from 'node:fs';

export const MIN_SECTIONS = 3, MIN_SHARE = 0.08, MAX_MAJOR = 2;
const NOT_NARRATION = /^(sources|claims|lines resting|post)\b/i, PRONOUN = /\b(he|his|him|she|her|hers)\b/i;

export function paragraphs(markdown) {
  const out = []; let section = null;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('## ')) { const h = line.slice(3).replace(/^\d+:\d+\s+/, ''); section = NOT_NARRATION.test(h) ? null : h; continue; }
    if (!section || !line || /^[\[#\-|>]/.test(line)) continue;
    out.push({ section, text: line.replace(/\s*\{[^}]*\}/g, '') });
  }
  return out;
}

export function detect(markdown, people) {
  const paras = paragraphs(markdown), total = paras.reduce((n, p) => n + p.text.split(/\s+/).length, 0);
  const who = people.map((name) => {
    const surname = name.trim().split(/\s+/).pop().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return { name, re: new RegExp(`\\b${surname}\\b(?!(?:['’]s)? [A-Z])`), named: 0, carried: 0, words: 0, sections: new Set(), first: null };
  });
  let last = null, lastSection = null;
  paras.forEach((p, i) => {
    if (p.section !== lastSection) { last = null; lastSection = p.section; }
    const here = who.filter((w) => w.re.test(p.text)).sort((a, b) => p.text.search(a.re) - p.text.search(b.re));
    const count = (w, key) => { w[key]++; w.words += p.text.split(/\s+/).length; w.sections.add(p.section); };
    if (here.length) { here.forEach((w) => { count(w, 'named'); w.first ??= { paragraph: i, section: p.section, text: p.text }; }); last = here[0]; }
    else if (last && PRONOUN.test(p.text)) count(last, 'carried');
  });
  const ranked = who.map((w) => ({ name: w.name, named: w.named, carried: w.carried, sections: w.sections.size, share: +(w.words / total).toFixed(3), first: w.first }))
    .sort((a, b) => b.share - a.share);
  let left = MAX_MAJOR;
  for (const r of ranked) r.major = r.sections >= MIN_SECTIONS && r.share >= MIN_SHARE && left-- > 0;
  return ranked;
}

if (process.argv[1]?.endsWith('detect.js')) {
  const [file, ...people] = process.argv.slice(2);
  for (const r of detect(fs.readFileSync(file, 'utf8'), people))
    console.log(`${r.major ? 'MAJOR' : 'minor'}  ${r.name.padEnd(18)} ${String(Math.round(r.share * 100)).padStart(3)}% of words, ${r.sections} sections, named in ${r.named} paragraphs, carried by pronoun in ${r.carried}` + (r.first ? `, first in "${r.first.section}"` : ', never named'));
}
