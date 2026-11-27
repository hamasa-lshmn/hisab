# Hisab (حِساب): design

Status: design only, no code yet. Author: Hamasa El Shamy. License: MIT.

## What it is

One answer box for small calculation problems, in Arabic first (English toggle). You type a question or pick a solver. A plain rules engine picks one solver, or says it cannot parse the question. No AI model, no server, nothing uploaded, no tracking. It runs in the browser from GitHub Pages.

Every answer shows: the solver used, the inputs it understood (editable), the working or the proof, the source and date for any rule from a law or a reference, and a short "not professional advice" line.

## What already exists (checked Nov 27 2026)

Each piece alone is well covered. Hisab is not new at any single one of them.

- Islamic inheritance calculators: several open source ones on GitHub (for example asamawi/mawareeth, yazinsai/islamic-inheritance-calc, awsm36z/mizan-web).
- Egyptian national ID decoders: at least five free web tools (Keyt, Treeet, Utilarium, Vlens, Gottrix).
- Tafqeet (number to Arabic words): several libraries (for example omar-ehab/tafgeet-arabic, 0x0645/tafqit).
- Hungarian method and other operations research calculators with steps: linprog.com, PolyU, b2KIT, and others.
- Egyptian income tax: explained and calculated on firm sites (Andersen, PwC, Deloitte, NPI Egypt).

What is left for Hisab, honestly: one Arabic-first page that covers all of these, runs offline, shows its working and its source for every answer, and refuses when unsure. If that is not worth having, the project is a worse copy of five things, so the first milestone is a small page and an honest look at whether people use it.

## Scope for v1

1. Everyday: percent, loan installment, unit conversion, date difference, weekday, Gregorian to Hijri (tabular Islamic calendar, labelled as an approximation, plus or minus one day, not the official sighting).
2. Egyptian: national ID decode (14 digits: century, birth date, governorate, gender digit, sequence), income tax brackets, feddan / qirat / sahm conversion, zakat (nisab and amounts from user-supplied prices), inheritance (fixed shares, awl, radd, common heirs only; anything else says "ask a scholar"), tafqeet (masculine and feminine, currency).
3. Operations research, each with its proof of optimality:
   - Knapsack (exact DP, table shown).
   - Assignment (Hungarian algorithm, dual potentials shown).
   - Shortest route (Dijkstra, tree shown, negative edges refused with the reason).
   - Small shift rosters (exact branch and bound with a size cap, "infeasible because ..." when it is).
   - Bill splitting (fewest transfers, exact over subsets for small groups, plus equal split).
   - Diet or mix (small linear program, exact simplex with fractions, prices shown as the dual proof).

Not in v1: anything that needs a live data source (gold price, exchange rates, current nisab). The user types the price.

## How the router works

1. Normalise: Arabic and Western digits, Arabic letter variants (alef forms, ya and alef maqsura, ta marbuta), tashkeel removed, thousands separators.
2. Match keyword and pattern rules for each solver. Each rule returns a score and the inputs it extracted.
3. One clear winner: run it. Two or three close candidates: show them and ask. Nothing above the threshold: say it cannot parse, and show the list of solvers with their forms.
4. Every solver has a form (always one click away), so the parser is a convenience, never the only way in.

The parser is the hard part and the honest limit. It will be measured on a test set of real, messy questions (written by me and, later, by users), and the report will include how many it refuses.

## Data and law: what is allowed in

A rule goes in only if it has a link to a primary or an authoritative source and a date checked. Otherwise it is marked "unverified" or left out.

Candidate for the income tax table (found, not yet checked against the primary text): Andersen Egypt, "Egypt's Personal Income Tax in 2026" (Jan 26 2026): personal exemption EGP 20,000, then net income bands 0 to 40,000 at 0%, to 55,000 at 10%, to 70,000 at 15%, to 200,000 at 20%, to 400,000 at 22.5%, to 1,200,000 at 25%, above that 27.5%, with a falling-bracket rule for incomes above 600,000. Primary source to check: the Egyptian Tax Authority text of Law 7 of 2024 (eta.gov.eg). Until I have read it, the page will say "from a secondary source".

Fara'id and zakat are religious rulings. v1 covers standard cases only, shows the textual basis it follows, says what it does not handle, and makes no fatwa claim.

## Engineering

- Plain JavaScript modules, no framework, no build step beyond a static folder `docs/`.
- Solvers run in a Web Worker so the page never freezes. Exact arithmetic where it matters (BigInt fractions for simplex and inheritance), so there is no float error to explain.
- Tests run in Node with the built-in test runner. Known-answer tests from textbook problems, published examples, official ID samples and worked inheritance examples from standard sources. The OR solvers are also checked against brute force on random small cases and must match the optimal cost in 100% of them.
- CI on GitHub Actions (Linux). Numbers in the README come from real runs.

## Look and feel

Light, calm, Arabic-first (RTL by default, a visible AR / EN switch). One large answer box, solver chips below it. Tabular numerals so figures line up. A warm paper background and a deep ink-blue accent, distinct from the other tool sites. Answers read like worked notes: steps, then the result, then the source line. Checked at 360, 768 and 1440 widths, in Arabic RTL and English, with screenshots taken from the live site.

## Build order

1. Shell, router skeleton, forms and the six operations research solvers with brute-force checks.
2. Egyptian tools (ID, tafqeet, land units, tax after the primary source check, zakat, inheritance).
3. Hijri and dates.
4. Parser tuning with a measured test set.
5. Honest README: what it handles, what it refuses, numbers from real runs.

## Risks

- Stale rules: every rule has a version, source link and "last checked" date.
- A wrong answer in a religious or legal topic: standard cases only, source shown, clear limits.
- Hijri calendars differ by country: method stated, plus or minus one day.
- Scope creep: the build order above is fixed; new solvers wait until v1 is measured.
- Sounding like more than it is: the page says "no AI model, rules only" and nothing about energy or accuracy that has not been measured.
