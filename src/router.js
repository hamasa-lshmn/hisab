// Hisab router. Plain rules, no model. Normalise the text, score every solver, pick a winner or refuse.

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩', FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function normalize(text) {
  return String(text)
    .replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d))
    .replace(/[۰-۹]/g, d => FA_DIGITS.indexOf(d))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')      // tashkeel and tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/٪/g, '%')
    .replace(/[٬,](?=\d{3}\b)/g, '')                   // thousands separators
    .replace(/٫/g, '.')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const num = '(\\d+(?:\\.\\d+)?)';

// Each rule: solver name, keyword patterns (each worth points), and an optional input extractor.
const RULES = [
  {
    solver: 'percent',
    words: [/%/, /\bpercent\b/, /في الميه/, /بالميه/, /نسبه/],
    extract: t => {
      let m = t.match(new RegExp(`${num} ?% (?:of|من) ${num}`)) || t.match(new RegExp(`${num} (?:percent|في الميه|بالميه) (?:of|من) ${num}`));
      return m ? { percent: Number(m[1]), of: Number(m[2]), result: (Number(m[1]) * Number(m[2])) / 100 } : null;
    },
  },
  {
    solver: 'splitBill',
    words: [/\bsplit\b/, /\bbill\b/, /قسم/, /الحساب/, /فاتوره/, /\bowes?\b/, /مين يدفع/],
    extract: t => {
      const m = t.match(new RegExp(`(?:split|قسم)\\D{0,15}${num}\\D{0,20}?(?:between|among|on|علي|بين) ${num}`));
      if (!m) return null;
      const cents = Math.round(Number(m[1]) * 100), k = Number(m[2]);
      if (!(k >= 1)) return null;
      return { total: Number(m[1]), people: k, each_cents: Math.floor(cents / k), leftover_cents: cents % k };
    },
  },
  { solver: 'knapsack', words: [/knapsack/, /\bcapacity\b/, /\bweight limit\b/, /شنطه/, /حقيبه/, /اقصي قيمه/, /maximi[sz]e value/, /سعه/] },
  { solver: 'assignment', words: [/\bassign/, /hungarian/, /تعيين/, /توزيع (?:الموظفين|المهام)/, /\bworkers?\b.*\btasks?\b/, /\bcost matrix\b/, /اقل تكلفه/] },
  { solver: 'shortestPath', words: [/shortest (?:path|route)/, /\broute\b/, /dijkstra/, /اقصر (?:طريق|مسار)/, /\bfrom \w+ to \w+/, /\bgraph\b/] },
  { solver: 'roster', words: [/\broster\b/, /\bshifts?\b/, /\bschedule\b/, /جدول (?:الورديات|المناوبات)/, /ورديه/, /مناوبه/] },
  { solver: 'simplex', words: [/linear program/, /\bsimplex\b/, /\bdiet\b/, /\bmix\b/, /minimi[sz]e cost/, /subject to/, /خليط/, /برمجه خطيه/] },
];

export function route(text, { threshold = 1, margin = 1 } = {}) {
  const t = normalize(text);
  if (!t) return { status: 'none', candidates: [], reason: 'empty question' };
  const scored = [];
  for (const rule of RULES) {
    let score = rule.words.reduce((s, re) => s + (re.test(t) ? 1 : 0), 0);
    const inputs = rule.extract ? rule.extract(t) : null;
    if (inputs) score += 2;                 // a parsed, usable input is stronger evidence than a keyword
    if (score >= threshold) scored.push({ solver: rule.solver, score, inputs });
  }
  scored.sort((a, b) => b.score - a.score);
  if (!scored.length) return { status: 'none', candidates: [], reason: 'no solver matched, pick one from the list' };
  if (scored.length > 1 && scored[0].score - scored[1].score < margin) return { status: 'ask', candidates: scored.slice(0, 3) };
  return { status: 'ok', candidates: [scored[0]] };
}

export const SOLVERS = RULES.map(r => r.solver);
