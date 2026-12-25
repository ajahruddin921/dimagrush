/* ============================================================================
   DimagRush — Hybrid Unlimited Non-Repeating Question Engine
   Part A: Expanded authentic exam-pattern banks (Goethe A1/A2/B1 German,
           all Languages, NCERT/JEE/NEET Physics, Chemistry, Maths, Biology,
           SSC/Railway/Banking Reasoning)
   Part B: Dynamic procedural generators (thousands of unique questions with
           fresh numbers, nouns, verbs, sentences & puzzles — zero API cost)
   Part C: Persistent per-user, per-subject No-Repeat Fingerprint Tracker
   ============================================================================ */
(function () {
  'use strict';

  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const round2 = (n) => Math.round(n * 100) / 100;

  /* --------------------------------------------------------------------------
     Stable FNV-1a Fingerprint for strict No-Repeat Tracking
     -------------------------------------------------------------------------- */
  function fingerprintQuestion(q) {
    const seqPart = Array.isArray(q.seq) ? q.seq.join(',') : '';
    const raw = `${q.cat || ''}|${q.langKey || ''}|${String(q.prompt || '').trim().toLowerCase()}|${String(q.eq || '').trim().toLowerCase()}|${seqPart.toLowerCase()}`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function makeNumOpts(ans, deltas, unit = '') {
    const cleanAns = round2(ans);
    const s = new Set([cleanAns]);
    for (const d of shuffle(deltas)) {
      const v = typeof d === 'function' ? d(cleanAns) : cleanAns + d;
      const c = round2(v);
      if (Number.isFinite(c) && c !== cleanAns) s.add(c);
      if (s.size === 4) break;
    }
    let k = 1;
    while (s.size < 4) {
      const c = round2(cleanAns + k * (k % 2 ? 1 : -1));
      if (c !== cleanAns) s.add(c);
      k++;
    }
    const list = shuffle(Array.from(s));
    return {
      options: list.map(n => unit ? `${n} ${unit}` : `${n}`),
      answerIdx: list.indexOf(cleanAns)
    };
  }

  function makeTextOpts(correct, distractors) {
    const uniq = [correct];
    for (const d of shuffle(distractors)) {
      if (d !== correct && !uniq.includes(d)) uniq.push(d);
      if (uniq.length === 4) break;
    }
    const list = shuffle(uniq);
    return { options: list, answerIdx: list.indexOf(correct) };
  }

  /* --------------------------------------------------------------------------
     Part A: Expanded German (Goethe-Institut A1 / A2 / B1) Curated Data
     -------------------------------------------------------------------------- */
  const GERMAN_NOUNS = [
    { art: 'der', n: 'Tisch', pl: 'die Tische', m: 'table', lv: 1 },
    { art: 'die', n: 'Lampe', pl: 'die Lampen', m: 'lamp', lv: 1 },
    { art: 'das', n: 'Fenster', pl: 'die Fenster', m: 'window', lv: 1 },
    { art: 'der', n: 'Stuhl', pl: 'die Stühle', m: 'chair', lv: 1 },
    { art: 'die', n: 'Schule', pl: 'die Schulen', m: 'school', lv: 1 },
    { art: 'das', n: 'Haus', pl: 'die Häuser', m: 'house', lv: 1 },
    { art: 'der', n: 'Apfel', pl: 'die Äpfel', m: 'apple', lv: 1 },
    { art: 'die', n: 'Milch', pl: '—', m: 'milk', lv: 1 },
    { art: 'das', n: 'Auto', pl: 'die Autos', m: 'car', lv: 1 },
    { art: 'der', n: 'Bahnhof', pl: 'die Bahnhöfe', m: 'train station', lv: 1 },
    { art: 'die', n: 'Straße', pl: 'die Straßen', m: 'street', lv: 1 },
    { art: 'das', n: 'Zimmer', pl: 'die Zimmer', m: 'room', lv: 1 },
    { art: 'der', n: 'Lehrer', pl: 'die Lehrer', m: 'teacher (m)', lv: 1 },
    { art: 'die', n: 'Stadt', pl: 'die Städte', m: 'city', lv: 1 },
    { art: 'das', n: 'Handy', pl: 'die Handys', m: 'mobile phone', lv: 1 },
    { art: 'der', n: 'Kaffee', pl: 'die Kaffees', m: 'coffee', lv: 1 },
    { art: 'die', n: 'Zeit', pl: 'die Zeiten', m: 'time', lv: 1 },
    { art: 'das', n: 'Jahr', pl: 'die Jahre', m: 'year', lv: 1 },
    { art: 'der', n: 'Zug', pl: 'die Züge', m: 'train', lv: 2 },
    { art: 'die', n: 'Wohnung', pl: 'die Wohnungen', m: 'apartment', lv: 2 },
    { art: 'das', n: 'Ticket', pl: 'die Tickets', m: 'ticket', lv: 2 },
    { art: 'der', n: 'Termin', pl: 'die Termine', m: 'appointment', lv: 2 },
    { art: 'die', n: 'Rechnung', pl: 'die Rechnungen', m: 'bill / invoice', lv: 2 },
    { art: 'das', n: 'Gepäck', pl: '—', m: 'luggage', lv: 2 },
    { art: 'der', n: 'Beruf', pl: 'die Berufe', m: 'profession', lv: 2 },
    { art: 'die', n: 'Küche', pl: 'die Küchen', m: 'kitchen', lv: 2 },
    { art: 'das', n: 'Wetter', pl: '—', m: 'weather', lv: 2 },
    { art: 'der', n: 'Schlüssel', pl: 'die Schlüssel', m: 'key', lv: 2 },
    { art: 'die', n: 'Erfahrung', pl: 'die Erfahrungen', m: 'experience', lv: 3 },
    { art: 'das', n: 'Ergebnis', pl: 'die Ergebnisse', m: 'result', lv: 3 },
    { art: 'der', n: 'Erfolg', pl: 'die Erfolge', m: 'success', lv: 3 },
    { art: 'die', n: 'Meinung', pl: 'die Meinungen', m: 'opinion', lv: 3 },
    { art: 'das', n: 'Gespräch', pl: 'die Gespräche', m: 'conversation', lv: 3 },
    { art: 'der', n: 'Unterschied', pl: 'die Unterschiede', m: 'difference', lv: 3 },
    { art: 'die', n: 'Entscheidung', pl: 'die Entscheidungen', m: 'decision', lv: 3 },
    { art: 'das', n: 'Umweltproblem', pl: 'die Umweltprobleme', m: 'environmental issue', lv: 3 }
  ];

  const GERMAN_VERBS = [
    { inf: 'sein', en: 'to be', conj: { ich: 'bin', du: 'bist', er: 'ist', wir: 'sind', ihr: 'seid', sie: 'sind' }, aux: 'sein', pp: 'gewesen', lv: 1 },
    { inf: 'haben', en: 'to have', conj: { ich: 'habe', du: 'hast', er: 'hat', wir: 'haben', ihr: 'habt', sie: 'haben' }, aux: 'haben', pp: 'gehabt', lv: 1 },
    { inf: 'machen', en: 'to do / make', conj: { ich: 'mache', du: 'machst', er: 'macht', wir: 'machen', ihr: 'macht', sie: 'machen' }, aux: 'haben', pp: 'gemacht', lv: 1 },
    { inf: 'lernen', en: 'to learn', conj: { ich: 'lerne', du: 'lernst', er: 'lernt', wir: 'lernen', ihr: 'lernt', sie: 'lernen' }, aux: 'haben', pp: 'gelernt', lv: 1 },
    { inf: 'wohnen', en: 'to live', conj: { ich: 'wohne', du: 'wohnst', er: 'wohnt', wir: 'wohnen', ihr: 'wohnt', sie: 'wohnen' }, aux: 'haben', pp: 'gewohnt', lv: 1 },
    { inf: 'kommen', en: 'to come', conj: { ich: 'komme', du: 'kommst', er: 'kommt', wir: 'kommen', ihr: 'kommt', sie: 'kommen' }, aux: 'sein', pp: 'gekommen', lv: 1 },
    { inf: 'gehen', en: 'to go', conj: { ich: 'gehe', du: 'gehst', er: 'geht', wir: 'gehen', ihr: 'geht', sie: 'gehen' }, aux: 'sein', pp: 'gegangen', lv: 1 },
    { inf: 'kaufen', en: 'to buy', conj: { ich: 'kaufe', du: 'kaufst', er: 'kauft', wir: 'kaufen', ihr: 'kauft', sie: 'kaufen' }, aux: 'haben', pp: 'gekauft', lv: 2 },
    { inf: 'sprechen', en: 'to speak', conj: { ich: 'spreche', du: 'sprichst', er: 'spricht', wir: 'sprechen', ihr: 'sprecht', sie: 'sprechen' }, aux: 'haben', pp: 'gesprochen', lv: 2 },
    { inf: 'fahren', en: 'to drive / travel', conj: { ich: 'fahre', du: 'fährst', er: 'fährt', wir: 'fahren', ihr: 'fahrt', sie: 'fahren' }, aux: 'sein', pp: 'gefahren', lv: 2 },
    { inf: 'lesen', en: 'to read', conj: { ich: 'lese', du: 'liest', er: 'liest', wir: 'lesen', ihr: 'lest', sie: 'lesen' }, aux: 'haben', pp: 'gelesen', lv: 2 },
    { inf: 'essen', en: 'to eat', conj: { ich: 'esse', du: 'isst', er: 'isst', wir: 'essen', ihr: 'esst', sie: 'essen' }, aux: 'haben', pp: 'gegessen', lv: 2 },
    { inf: 'nehmen', en: 'to take', conj: { ich: 'nehme', du: 'nimmst', er: 'nimmt', wir: 'nehmen', ihr: 'nehmt', sie: 'nehmen' }, aux: 'haben', pp: 'genommen', lv: 2 },
    { inf: 'bleiben', en: 'to stay', conj: { ich: 'bleibe', du: 'bleibst', er: 'bleibt', wir: 'bleiben', ihr: 'bleibt', sie: 'bleiben' }, aux: 'sein', pp: 'geblieben', lv: 3 },
    { inf: 'finden', en: 'to find', conj: { ich: 'finde', du: 'findest', er: 'findet', wir: 'finden', ihr: 'findet', sie: 'finden' }, aux: 'haben', pp: 'gefunden', lv: 3 },
    { inf: 'schreiben', en: 'to write', conj: { ich: 'schreibe', du: 'schreibst', er: 'schreibt', wir: 'schreiben', ihr: 'schreibt', sie: 'schreiben' }, aux: 'haben', pp: 'geschrieben', lv: 3 }
  ];

  const GERMAN_NUM_1_19 = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const GERMAN_TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  function germanNumber(n) {
    if (n < 20) return GERMAN_NUM_1_19[n];
    const t = Math.floor(n / 10), u = n % 10;
    if (u === 0) return GERMAN_TENS[t];
    const unitWord = u === 1 ? 'ein' : GERMAN_NUM_1_19[u];
    return `${unitWord}und${GERMAN_TENS[t]}`;
  }

  const GERMAN_B1_CONNECTORS = [
    { eq: 'Ich bleibe zu Hause, ___ ich krank bin.', ans: 'weil', o: ['weil', 'aber', 'oder', 'und'], e: '"weil" (because) sends the conjugated verb ("bin") to the end of the clause.' },
    { eq: '___ es regnet, gehen wir spazieren.', ans: 'Obwohl', o: ['Obwohl', 'Weil', 'Dann', 'Denn'], e: '"Obwohl" = although (concession clause, verb at the end).' },
    { eq: 'Er sagt, ___ er morgen kommt.', ans: 'dass', o: ['dass', 'aber', 'denn', 'weil'], e: '"dass" introduces an indirect statement ("that he is coming tomorrow").' },
    { eq: 'Ich habe Hunger, ___ ich mache mir ein Brot.', ans: 'deshalb', o: ['deshalb', 'weil', 'obwohl', 'dass'], e: '"deshalb" (therefore) takes Position 1 and pulls the verb to Position 2.' },
    { eq: 'Ich weiß nicht, ___ der Zug pünktlich ist.', ans: 'ob', o: ['ob', 'dass', 'weil', 'wenn'], e: '"ob" means "whether/if" in indirect yes/no questions.' },
    { eq: 'Ruf mich an, ___ du zu Hause bist.', ans: 'wenn', o: ['wenn', 'denn', 'oder', 'trotzdem'], e: '"wenn" = when/if (conditional or repeated event, verb at end).' },
    { eq: 'Er lernt viel, ___ hat er Angst vor der Prüfung.', ans: 'trotzdem', o: ['trotzdem', 'weil', 'dass', 'als'], e: '"trotzdem" (nevertheless/still) causes verb-subject inversion.' },
    { eq: 'Ich gehe nicht raus, ___ es ist sehr kalt.', ans: 'denn', o: ['denn', 'weil', 'obwohl', 'dass'], e: '"denn" (because) keeps normal Position-2 word order ("es ist").' },
    { eq: '___ ich ein Kind war, wohnte ich in Delhi.', ans: 'Als', o: ['Als', 'Wenn', 'Ob', 'Weil'], e: '"als" is used for a single event/period in the past (Goethe B1!).' },
    { eq: 'Der Brief ___ gestern von Anna geschrieben.', ans: 'wurde', o: ['wurde', 'hatte', 'wird', 'war'], e: 'Past passive (Präteritum Passiv): wurde + Partizip II.' }
  ];

  const GERMAN_PREP_CASES = [
    { prep: 'mit', case: 'Dativ', ex: 'Ich fahre mit ___ Bus.', blank: 'dem', o: ['dem', 'den', 'der', 'das'], e: '"mit" ALWAYS takes Dativ. der Bus → dem Bus.' },
    { prep: 'für', case: 'Akkusativ', ex: 'Das Geschenk ist für ___ Vater.', blank: 'den', o: ['den', 'dem', 'des', 'der'], e: '"für" ALWAYS takes Akkusativ. der Vater → den Vater.' },
    { prep: 'bei', case: 'Dativ', ex: 'Er wohnt bei ___ Mutter.', blank: 'der', o: ['der', 'die', 'dem', 'den'], e: '"bei" ALWAYS takes Dativ. die Mutter → der Mutter.' },
    { prep: 'ohne', case: 'Akkusativ', ex: 'Ich trinke Kaffee ohne ___ Zucker.', blank: 'den', o: ['den', 'dem', 'der', 'das'], e: '"ohne" ALWAYS takes Akkusativ. der Zucker → den Zucker.' },
    { prep: 'nach', case: 'Dativ', ex: 'Wir treffen uns nach ___ Schule.', blank: 'der', o: ['der', 'die', 'den', 'dem'], e: '"nach" ALWAYS takes Dativ. die Schule → der Schule.' },
    { prep: 'gegen', case: 'Akkusativ', ex: 'Er spielt gegen ___ Freund.', blank: 'den', o: ['den', 'dem', 'der', 'des'], e: '"gegen" ALWAYS takes Akkusativ. der Freund → den Freund.' },
    { prep: 'aus', case: 'Dativ', ex: 'Sie kommt gerade aus ___ Haus.', blank: 'dem', o: ['dem', 'das', 'den', 'der'], e: '"aus" ALWAYS takes Dativ. das Haus → dem Haus.' },
    { prep: 'zu', case: 'Dativ', ex: 'Ich gehe jetzt zu ___ Arzt.', blank: 'dem', o: ['dem', 'den', 'der', 'das'], e: '"zu" ALWAYS takes Dativ (zu + dem = zum).' }
  ];

  function genGermanProcedural(tier) {
    // tier: 'beginner' (A1), 'intermediate' (A2), 'advanced' (B1)
    const lvNum = tier === 'beginner' ? 1 : tier === 'intermediate' ? 2 : 3;
    const poolTypes = tier === 'beginner'
      ? ['article', 'vocab', 'conjugate', 'number', 'plural']
      : tier === 'intermediate'
        ? ['conjugate', 'perfekt', 'prep', 'article', 'number', 'plural', 'time']
        : ['connector', 'prep', 'perfekt', 'conjugate', 'plural', 'time'];
    const kind = pick(poolTypes);

    if (kind === 'article') {
      const nounPool = GERMAN_NOUNS.filter(x => x.lv <= lvNum);
      const item = pick(nounPool);
      const { options, answerIdx } = makeTextOpts(item.art, ['der', 'die', 'das', 'den']);
      return {
        cat: 'languages', lvl: lvNum === 1 ? 1 : 2, langKey: 'german', speakText: `${item.art} ${item.n}`,
        prompt: 'Choose the correct German article (Goethe A1/A2):',
        vis: 'eq', eq: `___ ${item.n}`,
        sub: `Deutsch · ${tier.toUpperCase()} · Meaning: ${item.m}`,
        hint: 'der = masculine, die = feminine, das = neuter.',
        explain: `${item.art} ${item.n} = "${item.m}". Plural: ${item.pl}.`,
        options, answerIdx
      };
    }

    if (kind === 'vocab') {
      const nounPool = GERMAN_NOUNS.filter(x => x.lv <= lvNum);
      const item = pick(nounPool);
      const others = GERMAN_NOUNS.filter(x => x.m !== item.m).map(x => x.m);
      const { options, answerIdx } = makeTextOpts(item.m, others);
      return {
        cat: 'languages', lvl: 1, langKey: 'german', speakText: `${item.art} ${item.n}`,
        prompt: 'What does this German noun mean?',
        vis: 'eq', eq: `${item.art} ${item.n}`,
        sub: `Deutsch · ${tier.toUpperCase()} Vocabulary`,
        hint: 'Remember nouns in German are always capitalized!',
        explain: `${item.art} ${item.n} means "${item.m}". Plural: ${item.pl}.`,
        options, answerIdx
      };
    }

    if (kind === 'plural') {
      const withPl = GERMAN_NOUNS.filter(x => x.pl !== '—' && x.lv <= lvNum);
      const item = pick(withPl);
      const others = withPl.filter(x => x.pl !== item.pl).map(x => x.pl);
      const { options, answerIdx } = makeTextOpts(item.pl, others);
      return {
        cat: 'languages', lvl: lvNum >= 3 ? 3 : 2, langKey: 'german', speakText: item.pl,
        prompt: 'Select the correct plural form (all plurals take "die"):',
        vis: 'eq', eq: `${item.art} ${item.n} → ?`,
        sub: `Deutsch · ${tier.toUpperCase()} · ${item.m}`,
        hint: 'Every German noun uses "die" in the nominative plural.',
        explain: `Singular: ${item.art} ${item.n} → Plural: ${item.pl}.`,
        options, answerIdx
      };
    }

    if (kind === 'conjugate') {
      const vPool = GERMAN_VERBS.filter(v => v.lv <= lvNum);
      const v = pick(vPool);
      const subj = pick(['ich', 'du', 'er', 'wir', 'ihr', 'sie']);
      const ans = v.conj[subj];
      const allForms = Object.values(v.conj);
      const { options, answerIdx } = makeTextOpts(ans, [...allForms, v.inf, v.pp]);
      const dispSubj = subj === 'er' ? 'er/sie/es' : subj === 'sie' ? 'sie/Sie' : subj;
      return {
        cat: 'languages', lvl: lvNum === 1 ? 2 : 3, langKey: 'german', speakText: `${subj} ${ans}`,
        prompt: `Conjugate "${v.inf}" (${v.en}) in Präsens:`,
        vis: 'eq', eq: `${dispSubj} ___ (${v.inf})`,
        sub: `Deutsch · ${tier.toUpperCase()} Grammar`,
        hint: 'Standard endings: ich -e, du -st, er -t, wir/sie -en, ihr -t.',
        explain: `Correct form: "${subj} ${ans}" (${v.inf} = ${v.en}).`,
        options, answerIdx
      };
    }

    if (kind === 'perfekt') {
      const v = pick(GERMAN_VERBS.filter(x => x.lv <= lvNum));
      const askAux = Math.random() > 0.5;
      if (askAux) {
        const { options, answerIdx } = makeTextOpts(v.aux, ['haben', 'sein', 'werden', 'können']);
        return {
          cat: 'languages', lvl: 3, langKey: 'german', speakText: `ist oder hat ${v.pp}`,
          prompt: 'Which auxiliary verb forms Perfekt (past tense) here?',
          vis: 'eq', eq: `Er ___ ${v.pp}. (${v.inf})`,
          sub: `Deutsch · ${tier.toUpperCase()} · Goethe A2/B1`,
          hint: 'Verbs of motion / change of state usually use "sein".',
          explain: `"${v.inf}" (${v.en}) uses "${v.aux}" + "${v.pp}" in Perfekt.`,
          options, answerIdx
        };
      }
      const others = GERMAN_VERBS.filter(x => x.pp !== v.pp).map(x => x.pp);
      const { options, answerIdx } = makeTextOpts(v.pp, others);
      return {
        cat: 'languages', lvl: 4, langKey: 'german', speakText: v.pp,
        prompt: `Choose the Partizip II (past participle) of "${v.inf}":`,
        vis: 'eq', eq: `Ich ${v.aux === 'sein' ? 'bin' : 'habe'} ___. (${v.inf})`,
        sub: `Deutsch · ${tier.toUpperCase()} · Goethe A2/B1`,
        hint: 'Regular verbs take ge-...-t; strong verbs often take ge-...-en.',
        explain: `${v.inf} → ${v.aux} + ${v.pp} (${v.en}).`,
        options, answerIdx
      };
    }

    if (kind === 'prep') {
      const item = pick(GERMAN_PREP_CASES);
      const { options, answerIdx } = makeTextOpts(item.blank, item.o);
      return {
        cat: 'languages', lvl: 3, langKey: 'german', speakText: item.ex.replace('___', item.blank),
        prompt: `Pick the right article after "${item.prep}" (${item.case}):`,
        vis: 'eq', eq: item.ex,
        sub: `Deutsch · ${tier.toUpperCase()} · Kasus Drill`,
        hint: `Remember: "${item.prep}" always triggers ${item.case}.`,
        explain: item.e,
        options, answerIdx
      };
    }

    if (kind === 'connector') {
      const item = pick(GERMAN_B1_CONNECTORS);
      const { options, answerIdx } = makeTextOpts(item.ans, item.o);
      return {
        cat: 'languages', lvl: 4, langKey: 'german', speakText: item.eq.replace('___', item.ans),
        prompt: 'Complete the Goethe B1 sentence connector:',
        vis: 'eq', eq: item.eq,
        sub: 'Deutsch · B1 Nebensätze & Passiv',
        hint: 'Look at where the conjugated verb sits in the clause!',
        explain: item.e,
        options, answerIdx
      };
    }

    if (kind === 'time') {
      const h = rand(1, 12);
      const mType = pick([
        { m: 0, txt: `Es ist ${germanNumber(h)} Uhr.` },
        { m: 30, txt: `Es ist halb ${germanNumber((h % 12) + 1)}.` },
        { m: 15, txt: `Es ist Viertel nach ${germanNumber(h)}.` },
        { m: 45, txt: `Es ist Viertel vor ${germanNumber((h % 12) + 1)}.` }
      ]);
      const ans = `${h}:${String(mType.m).padStart(2, '0')}`;
      const dOpts = shuffle([
        `${(h % 12) + 1}:${String(mType.m).padStart(2, '0')}`,
        `${h}:${String((mType.m + 15) % 60).padStart(2, '0')}`,
        `${((h + 1) % 12) + 1}:${String((mType.m + 30) % 60).padStart(2, '0')}`,
        `${((h + 10) % 12) + 1}:${String(mType.m).padStart(2, '0')}`
      ]);
      const { options, answerIdx } = makeTextOpts(ans, dOpts);
      return {
        cat: 'languages', lvl: 3, langKey: 'german', speakText: mType.txt,
        prompt: 'What time is expressed in German?',
        vis: 'eq', eq: mType.txt,
        sub: 'Deutsch · Uhrzeit (Clock Time)',
        hint: '"halb zwei" = 1:30 (halfway TO two, not half past two!).',
        explain: `"${mType.txt}" = ${ans}.`,
        options, answerIdx
      };
    }

    // Number drill (1..99)
    const n = tier === 'beginner' ? rand(1, 25) : rand(21, 99);
    const word = germanNumber(n);
    const { options, answerIdx } = makeNumOpts(n, [-10, 10, -1, 1, 2, -2, 12, -12].filter(d => n + d > 0 && n + d < 100));
    return {
      cat: 'languages', lvl: tier === 'beginner' ? 1 : 2, langKey: 'german', speakText: word,
      prompt: 'Which number is this in German?',
      vis: 'eq', eq: word,
      sub: `Deutsch · ${tier.toUpperCase()} Zahlen`,
      hint: 'In German, ones come before tens: 24 = vier-und-zwanzig (4 and 20).',
      explain: `${word} = ${n}.`,
      options, answerIdx
    };
  }

  /* --------------------------------------------------------------------------
     Part B: Other Languages Procedural Generators (FR, ES, KO, JA, HI, EN)
     -------------------------------------------------------------------------- */
  const FRENCH_DATA = {
    nouns: [
      { art: 'le', n: 'livre', m: 'book' }, { art: 'la', n: 'maison', m: 'house' }, { art: 'le', n: 'soleil', m: 'sun' },
      { art: 'la', n: 'table', m: 'table' }, { art: 'le', n: 'pain', m: 'bread' }, { art: 'la', n: 'porte', m: 'door' },
      { art: 'le', n: 'train', m: 'train' }, { art: 'la', n: 'lune', m: 'moon' }, { art: 'le', n: 'temps', m: 'time' },
      { art: 'la', n: 'voiture', m: 'car' }, { art: 'le', n: 'chien', m: 'dog' }, { art: 'la', n: 'fleur', m: 'flower' },
      { art: 'le', n: 'chat', m: 'cat' }, { art: 'la', n: 'langue', m: 'language' }, { art: 'le', n: 'café', m: 'coffee' },
      { art: 'la', n: 'ville', m: 'city' }
    ],
    verbs: [
      { inf: 'être', en: 'to be', c: { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' } },
      { inf: 'avoir', en: 'to have', c: { je: 'ai', tu: 'as', il: 'a', nous: 'avons', vous: 'avez', ils: 'ont' } },
      { inf: 'aller', en: 'to go', c: { je: 'vais', tu: 'vas', il: 'va', nous: 'allons', vous: 'allez', ils: 'vont' } },
      { inf: 'faire', en: 'to do/make', c: { je: 'fais', tu: 'fais', il: 'fait', nous: 'faisons', vous: 'faites', ils: 'font' } },
      { inf: 'parler', en: 'to speak', c: { je: 'parle', tu: 'parles', il: 'parle', nous: 'parlons', vous: 'parlez', ils: 'parlent' } }
    ]
  };

  const SPANISH_DATA = {
    nouns: [
      { art: 'el', n: 'libro', m: 'book' }, { art: 'la', n: 'casa', m: 'house' }, { art: 'el', n: 'sol', m: 'sun' },
      { art: 'la', n: 'mesa', m: 'table' }, { art: 'el', n: 'agua', m: 'water' }, { art: 'la', n: 'puerta', m: 'door' },
      { art: 'el', n: 'tren', m: 'train' }, { art: 'la', n: 'luna', m: 'moon' }, { art: 'el', n: 'tiempo', m: 'time' },
      { art: 'el', n: 'coche', m: 'car' }, { art: 'el', n: 'perro', m: 'dog' }, { art: 'la', n: 'escuela', m: 'school' },
      { art: 'el', n: 'gato', m: 'cat' }, { art: 'la', n: 'ciudad', m: 'city' }, { art: 'el', n: 'café', m: 'coffee' },
      { art: 'la', n: 'noche', m: 'night' }
    ],
    verbs: [
      { inf: 'ser', en: 'to be (permanent)', c: { yo: 'soy', tú: 'eres', él: 'es', nosotros: 'somos', ellos: 'son' } },
      { inf: 'estar', en: 'to be (state/place)', c: { yo: 'estoy', tú: 'estás', él: 'está', nosotros: 'estamos', ellos: 'están' } },
      { inf: 'tener', en: 'to have', c: { yo: 'tengo', tú: 'tienes', él: 'tiene', nosotros: 'tenemos', ellos: 'tienen' } },
      { inf: 'ir', en: 'to go', c: { yo: 'voy', tú: 'vas', él: 'va', nosotros: 'vamos', ellos: 'van' } },
      { inf: 'hablar', en: 'to speak', c: { yo: 'hablo', tú: 'hablas', él: 'habla', nosotros: 'hablamos', ellos: 'hablan' } }
    ]
  };

  const KOREAN_EXTRA = [
    { w: '물 (mul)', speak: '물', q: 'What does this Korean word mean?', o: ['Water', 'Rice', 'Tea', 'Bread'], e: '물 (mul) = water.' },
    { w: '밥 (bap)', speak: '밥', q: 'What is "밥 (bap)"?', o: ['Cooked rice / meal', 'Water', 'Juice', 'Fruit'], e: '밥 (bap) = rice / meal.' },
    { w: '학교 (hakgyo)', speak: '학교', q: 'Meaning of "학교 (hakgyo)":', o: ['School', 'Hospital', 'Bank', 'Park'], e: '학교 = school.' },
    { w: '선생님 (seonsaengnim)', speak: '선생님', q: 'Who is a "선생님"?', o: ['Teacher', 'Doctor', 'Student', 'Driver'], e: '선생님 = teacher (respectful).' },
    { w: '친구 (chingu)', speak: '친구', q: 'Meaning of "친구 (chingu)":', o: ['Friend', 'Brother', 'Sister', 'Parent'], e: '친구 = friend.' },
    { w: '저는 ___ 학생입니다', speak: '저는 학생입니다', q: 'Which topic marker attaches after "저" (I)?', o: ['는', '을', '에', '와'], e: 'After a vowel (저), topic marker is 는 → 저는.' },
    { w: '사과___ 먹어요', speak: '사과를 먹어요', q: 'Pick the object marker after "사과" (apple):', o: ['를', '은', '가', '에서'], e: 'After a vowel (사과), object marker is 를 → 사과를.' },
    { w: '도서관___ 공부해요', speak: '도서관에서 공부해요', q: 'Action-location marker for "studying AT the library":', o: ['에서', '을', '는', '도'], e: 'Use 에서 to mark the place where an action happens.' },
    { w: '내일 (naeil)', speak: '내일', q: 'What does "내일 (naeil)" mean?', o: ['Tomorrow', 'Yesterday', 'Today', 'Now'], e: '어제 = yesterday, 오늘 = today, 내일 = tomorrow.' },
    { w: '어제 (eoje)', speak: '어제', q: 'Meaning of "어제 (eoje)":', o: ['Yesterday', 'Tomorrow', 'Morning', 'Night'], e: '어제 = yesterday.' },
    { w: '시간 (sigan)', speak: '시간', q: 'What is "시간 (sigan)"?', o: ['Time', 'Place', 'Money', 'Weather'], e: '시간 = time.' },
    { w: '얼마예요? (eolmayeyo?)', speak: '얼마예요', q: 'When shopping in Seoul, what does this ask?', o: ['How much is it?', 'Where is the exit?', 'What time is it?', 'Do you speak English?'], e: 'Essential Korean shopping phrase!' }
  ];
  const KOREAN_SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'];
  function koreanSinoNum(n) {
    if (n <= 10) return KOREAN_SINO[n];
    const t = Math.floor(n / 10), u = n % 10;
    return `${t > 1 ? KOREAN_SINO[t] : ''}십${u > 0 ? KOREAN_SINO[u] : ''}`;
  }

  const JAPANESE_PARTICLES = [
    { eq: 'わたし___ がくせいです。', ans: 'は', o: ['は', 'を', 'に', 'で'], e: 'は (wa) marks the topic: "I am a student."' },
    { eq: 'りんご___ たべます。', ans: 'を', o: ['を', 'は', 'の', 'と'], e: 'を (o) marks the direct object: "eat an apple."' },
    { eq: 'がっこう___ いきます。', ans: 'に', o: ['に', 'を', 'は', 'から'], e: 'に (ni) marks the destination: "go to school."' },
    { eq: 'としょかん___ べんきょうします。', ans: 'で', o: ['で', 'を', 'が', 'も'], e: 'で (de) marks the location of an action: "study at library."' },
    { eq: 'わたし___ ほんです。', ans: 'の', o: ['の', 'に', 'を', 'は'], e: 'の (no) shows possession: "my book."' },
    { eq: 'あした (ashita)', ans: 'Tomorrow', o: ['Tomorrow', 'Yesterday', 'Today', 'Tonight'], e: 'きのう = yesterday, きょう = today, あした = tomorrow.' },
    { eq: 'みず (mizu)', ans: 'Water', o: ['Water', 'Tea', 'Milk', 'Rice'], e: 'みず (mizu) = water.' },
    { eq: 'せんせい (sensei)', ans: 'Teacher', o: ['Teacher', 'Student', 'Friend', 'Doctor'], e: 'せんせい = teacher.' }
  ];

  const HINDI_DRILLS = [
    { q: 'विलोम शब्द (Antonym) चुनिए:', eq: 'उदय (Rise)', ans: 'अस्त', o: ['अस्त', 'प्रकाश', 'प्रातः', 'आकाश'], e: 'उदय का विलोम "अस्त" होता है।' },
    { q: 'विलोम शब्द चुनिए:', eq: 'आलोक (Light)', ans: 'अंधकार', o: ['अंधकार', 'सूर्य', 'किरण', 'चमक'], e: 'आलोक (प्रकाश) का विलोम अंधकार है।' },
    { q: 'विलोम शब्द चुनिए:', eq: 'कृतज्ञ (Grateful)', ans: 'कृतघ्न', o: ['कृतघ्न', 'दयालु', 'उदार', 'सज्जन'], e: 'जो उपकार माने = कृतज्ञ, जो न माने = कृतघ्न।' },
    { q: 'पर्यायवाची (Synonym) चुनिए:', eq: 'कमल (Lotus)', ans: 'पंकज', o: ['पंकज', 'पावक', 'समीर', 'वारिद'], e: 'पंकज = कीचड़ में जन्म लेने वाला (कमल)।' },
    { q: 'पर्यायवाची चुनिए:', eq: 'वायु (Wind)', ans: 'समीर', o: ['समीर', 'सलिल', 'अनिल-नहीं', 'धरा'], e: 'वायु के पर्यायवाची: पवन, समीर, हवा, अनिल।' },
    { q: 'संधि विच्छेद चुनिए:', eq: 'विद्यालय', ans: 'विद्या + आलय', o: ['विद्या + आलय', 'विद्य + आलय', 'विद + यालय', 'विद्या + लय'], e: 'दीर्घ स्वर संधि: आ + आ = आ।' },
    { q: 'मुहावरे का अर्थ बताइए:', eq: 'आँखों का तारा होना', ans: 'बहुत प्यारा होना', o: ['बहुत प्यारा होना', 'गुस्सा होना', 'डर जाना', 'भाग जाना'], e: 'अत्यंत प्रिय होना।' },
    { q: 'मुहावरे का अर्थ बताइए:', eq: 'नौ दो ग्यारह होना', ans: 'भाग जाना', o: ['भाग जाना', 'सो जाना', 'लड़ जाना', 'खुश होना'], e: 'तेज़ी से भाग जाना।' }
  ];

  const ENGLISH_DRILLS = [
    { q: 'Choose the closest SYNONYM:', eq: 'Eloquent', ans: 'Articulate', o: ['Articulate', 'Silent', 'Clumsy', 'Careless'], e: 'Eloquent = fluent, expressive, articulate.' },
    { q: 'Choose the closest ANTONYM:', eq: 'Benevolent', ans: 'Cruel', o: ['Cruel', 'Kind', 'Generous', 'Gentle'], e: 'Benevolent = kind/generous; opposite = cruel.' },
    { q: 'Fill the correct preposition:', eq: 'She is good ___ mathematics.', ans: 'at', o: ['at', 'in', 'on', 'with'], e: 'We say "good at" a subject or skill.' },
    { q: 'Choose the correct idiom meaning:', eq: 'Break the ice', ans: 'Start a friendly conversation', o: ['Start a friendly conversation', 'Break something expensive', 'End a friendship', 'Feel very cold'], e: 'To ease tension when meeting new people.' },
    { q: 'Pick the grammatically correct word:', eq: 'Neither of the boys ___ ready.', ans: 'is', o: ['is', 'are', 'were', 'have'], e: '"Neither of + plural noun" takes a singular verb ("is").' },
    { q: 'Choose the closest SYNONYM:', eq: 'Ubiquitous', ans: 'Everywhere', o: ['Everywhere', 'Rare', 'Hidden', 'Ancient'], e: 'Ubiquitous = present or found everywhere.' },
    { q: 'Choose the closest ANTONYM:', eq: 'Pragmatic', ans: 'Impractical', o: ['Impractical', 'Sensible', 'Logical', 'Realistic'], e: 'Pragmatic = practical; opposite = impractical.' },
    { q: 'Fill the correct preposition:', eq: 'He insisted ___ paying the bill.', ans: 'on', o: ['on', 'at', 'to', 'for'], e: 'Correct collocation: "insist on + verb-ing".' }
  ];

  function genOtherLangProcedural(langKey, tier) {
    const lvNum = tier === 'beginner' ? 1 : tier === 'intermediate' ? 2 : 3;
    if (langKey === 'german') return genGermanProcedural(tier);

    if (langKey === 'french') {
      if (Math.random() < 0.55) {
        const it = pick(FRENCH_DATA.nouns);
        const { options, answerIdx } = makeTextOpts(it.art, ['le', 'la', 'les', 'un']);
        return {
          cat: 'languages', lvl: lvNum, langKey: 'french', speakText: `${it.art} ${it.n}`,
          prompt: 'Choose the right French article (le / la):',
          vis: 'eq', eq: `___ ${it.n}`, sub: `Français · ${tier.toUpperCase()} · (${it.m})`,
          hint: 'le = masculine singular, la = feminine singular.',
          explain: `${it.art} ${it.n} = "${it.m}".`, options, answerIdx
        };
      }
      const v = pick(FRENCH_DATA.verbs);
      const subj = pick(Object.keys(v.c));
      const ans = v.c[subj];
      const { options, answerIdx } = makeTextOpts(ans, Object.values(v.c));
      return {
        cat: 'languages', lvl: Math.max(2, lvNum), langKey: 'french', speakText: `${subj} ${ans}`,
        prompt: `Conjugate "${v.inf}" (${v.en}) in present tense:`,
        vis: 'eq', eq: `${subj} ___ (${v.inf})`, sub: `Français · ${tier.toUpperCase()} Verb Drill`,
        hint: 'Check irregular verb forms carefully!', explain: `${subj} ${ans} (${v.inf}).`,
        options, answerIdx
      };
    }

    if (langKey === 'spanish') {
      if (Math.random() < 0.55) {
        const it = pick(SPANISH_DATA.nouns);
        const { options, answerIdx } = makeTextOpts(it.art, ['el', 'la', 'los', 'las']);
        return {
          cat: 'languages', lvl: lvNum, langKey: 'spanish', speakText: `${it.art} ${it.n}`,
          prompt: 'Choose the correct Spanish article (el / la):',
          vis: 'eq', eq: `___ ${it.n}`, sub: `Español · ${tier.toUpperCase()} · (${it.m})`,
          hint: 'Most -o nouns are masculine (el), most -a nouns feminine (la).',
          explain: `${it.art} ${it.n} = "${it.m}".`, options, answerIdx
        };
      }
      const v = pick(SPANISH_DATA.verbs);
      const subj = pick(Object.keys(v.c));
      const ans = v.c[subj];
      const { options, answerIdx } = makeTextOpts(ans, Object.values(v.c));
      return {
        cat: 'languages', lvl: Math.max(2, lvNum), langKey: 'spanish', speakText: `${subj} ${ans}`,
        prompt: `Conjugate "${v.inf}" (${v.en}):`,
        vis: 'eq', eq: `${subj} ___ (${v.inf})`, sub: `Español · ${tier.toUpperCase()} Verb Drill`,
        hint: 'Watch stem changes like tener → tengo / tienes.',
        explain: `${subj} ${ans} (${v.inf}).`, options, answerIdx
      };
    }

    if (langKey === 'korean') {
      if (Math.random() < 0.45) {
        const n = rand(2, 99);
        const w = koreanSinoNum(n);
        const { options, answerIdx } = makeNumOpts(n, [-10, 10, -1, 1, 2, -2, 11].filter(d => n + d > 0 && n + d < 100));
        return {
          cat: 'languages', lvl: lvNum, langKey: 'korean', speakText: w,
          prompt: 'Which Sino-Korean number is this?',
          vis: 'eq', eq: w, sub: `한국어 · ${tier.toUpperCase()} Numbers`,
          hint: '1=일, 2=이, 3=삼, 4=사, 5=오, 6=육, 7=칠, 8=팔, 9=구, 10=십.',
          explain: `${w} = ${n}.`, options, answerIdx
        };
      }
      const it = pick(KOREAN_EXTRA);
      const { options, answerIdx } = makeTextOpts(it.o[0], it.o);
      return {
        cat: 'languages', lvl: lvNum, langKey: 'korean', speakText: it.speak,
        prompt: it.q, vis: 'eq', eq: it.w, sub: `한국어 · ${tier.toUpperCase()} Drill`,
        hint: 'Tap Listen to hear natural Korean pronunciation.', explain: it.e,
        options, answerIdx
      };
    }

    if (langKey === 'japanese') {
      const it = pick(JAPANESE_PARTICLES);
      const { options, answerIdx } = makeTextOpts(it.ans, it.o);
      return {
        cat: 'languages', lvl: lvNum, langKey: 'japanese', speakText: it.eq.replace('___', it.ans),
        prompt: 'Choose the correct Japanese answer:',
        vis: 'eq', eq: it.eq, sub: `日本語 · ${tier.toUpperCase()} Drill`,
        hint: 'は topic, を object, に target/destination, で action place.',
        explain: it.e, options, answerIdx
      };
    }

    if (langKey === 'hindi') {
      const it = pick(HINDI_DRILLS);
      const { options, answerIdx } = makeTextOpts(it.ans, it.o.filter(x => x !== 'अनिल-नहीं'));
      return {
        cat: 'languages', lvl: lvNum, langKey: 'hindi', speakText: it.eq,
        prompt: it.q, vis: 'eq', eq: it.eq, sub: `हिन्दी · ${tier.toUpperCase()} व्याकरण`,
        hint: 'शब्द का मूल अर्थ और संदर्भ पहचानें।', explain: it.e,
        options, answerIdx
      };
    }

    const it = pick(ENGLISH_DRILLS);
    const { options, answerIdx } = makeTextOpts(it.ans, it.o);
    return {
      cat: 'languages', lvl: lvNum, langKey: 'english', speakText: it.eq,
      prompt: it.q, vis: 'eq', eq: it.eq, sub: `English · ${tier.toUpperCase()} Mastery`,
      hint: 'Check tone, collocation, and subject-verb agreement.',
      explain: it.e, options, answerIdx
    };
  }

  /* --------------------------------------------------------------------------
     Part C: Dynamic Procedural STEM & Reasoning Generators (Thousands of Qs!)
     -------------------------------------------------------------------------- */
  function genMathsProcedural(lvl) {
    const type = lvl <= 1 ? pick(['add', 'sub', 'mul', 'pct'])
      : lvl === 2 ? pick(['linEq', 'ratio', 'area', 'pct', 'avg'])
      : lvl === 3 ? pick(['quadRoots', 'apTerm', 'det2', 'si', 'triAngle'])
      : pick(['deriv', 'defInt', 'logVal', 'nCr', 'gpSum', 'apSum', 'det2']);

    if (type === 'deriv') {
      const a = rand(2, 9), n = rand(2, 5), b = rand(1, 8), x = rand(1, 4);
      const ans = a * n * Math.pow(x, n - 1) + b;
      return {
        cat: 'maths', lvl: Math.max(4, lvl), vis: 'eq',
        prompt: `Find f'(${x}) for the given function:`,
        eq: `f(x) = ${a}x^${n} + ${b}x`,
        sub: 'Calculus · Differentiation',
        hint: 'Power rule: d/dx(xⁿ) = n·xⁿ⁻¹.',
        explain: `f'(x) = ${a * n}x^${n - 1} + ${b}. At x=${x}: ${a * n}×${Math.pow(x, n - 1)} + ${b} = ${ans}.`,
        ...makeNumOpts(ans, [-b, b, -a, a, 2, -2, 6, -6])
      };
    }

    if (type === 'defInt') {
      const a = pick([2, 4, 6]), b = rand(2, 6), c = rand(1, 5);
      const ans = (a / 2) * b * b + c * b;
      return {
        cat: 'maths', lvl: Math.max(4, lvl), vis: 'eq',
        prompt: 'Evaluate the definite integral:',
        eq: `∫₀^${b} (${a}x + ${c}) dx`,
        sub: 'Calculus · Integration (JEE)',
        hint: 'Antiderivative of ax + c is (a/2)x² + cx.',
        explain: `[${a / 2}x² + ${c}x] from 0 to ${b} = ${a / 2}×${b * b} + ${c}×${b} = ${ans}.`,
        ...makeNumOpts(ans, [c * b, -c, c, a * b, -a, 4, -4])
      };
    }

    if (type === 'det2') {
      const a = rand(-6, 9), b = rand(-6, 9), c = rand(-6, 9), d = rand(-6, 9);
      const ans = a * d - b * c;
      return {
        cat: 'maths', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: 'Evaluate the 2×2 determinant:',
        eq: `| ${a}   ${b} | / | ${c}   ${d} |`,
        sub: 'Matrices & Determinants',
        hint: 'det = ad − bc.',
        explain: `(${a}×${d}) − (${b}×${c}) = ${a * d} − (${b * c}) = ${ans}.`,
        ...makeNumOpts(ans, [a * d + b * c - ans, 2, -2, 4, -4, 6, -6, 1, -1])
      };
    }

    if (type === 'nCr') {
      const n = rand(5, 9), r = rand(2, 3);
      const fact = k => k <= 1 ? 1 : k * fact(k - 1);
      const ans = fact(n) / (fact(r) * fact(n - r));
      return {
        cat: 'maths', lvl: Math.max(4, lvl), vis: 'eq',
        prompt: `How many ways to choose ${r} students from ${n}?`,
        eq: `C(${n}, ${r}) = ?`,
        sub: 'Permutations & Combinations',
        hint: 'nCr = n! / (r! (n−r)!).',
        explain: `C(${n}, ${r}) = ${ans}.`,
        ...makeNumOpts(ans, [fact(n) / fact(n - r) - ans, n, -n, 5, -5, 10, -10])
      };
    }

    if (type === 'logVal') {
      const base = pick([2, 3, 5]);
      const p = rand(2, base === 2 ? 6 : 4);
      const val = Math.pow(base, p);
      return {
        cat: 'maths', lvl: 4, vis: 'eq',
        prompt: 'Evaluate the logarithm:',
        eq: `log_${base}(${val}) = ?`,
        sub: 'Logarithms · JEE/Class 11',
        hint: `Ask: ${base} raised to what power gives ${val}?`,
        explain: `Since ${base}^${p} = ${val}, log_${base}(${val}) = ${p}.`,
        ...makeNumOpts(p, [-1, 1, 2, -2, 3])
      };
    }

    if (type === 'apTerm') {
      const a = rand(3, 19), d = rand(2, 9), n = rand(8, 22);
      const ans = a + (n - 1) * d;
      return {
        cat: 'maths', lvl: 3, vis: 'eq',
        prompt: `Find the ${n}th term of the AP:`,
        eq: `${a}, ${a + d}, ${a + 2 * d}, ... (T_${n})`,
        sub: 'Arithmetic Progression',
        hint: 'Tₙ = a + (n − 1)d.',
        explain: `${a} + (${n} − 1)×${d} = ${ans}.`,
        ...makeNumOpts(ans, [-d, d, 2 * d, -2 * d, 1, -1])
      };
    }

    if (type === 'apSum') {
      const a = rand(2, 12), d = rand(2, 6), n = pick([8, 10, 12, 14, 16]);
      const ans = (n / 2) * (2 * a + (n - 1) * d);
      return {
        cat: 'maths', lvl: 4, vis: 'eq',
        prompt: `Find the sum of first ${n} terms (S_${n}):`,
        eq: `AP: ${a}, ${a + d}, ${a + 2 * d}, ...`,
        sub: 'AP Sum · NCERT/JEE',
        hint: 'Sₙ = (n/2) [2a + (n − 1)d].',
        explain: `(${n}/2) × (${2 * a} + ${(n - 1) * d}) = ${ans}.`,
        ...makeNumOpts(ans, [-d * n, d * n, 10, -10, 20, -20])
      };
    }

    if (type === 'gpSum') {
      const a = rand(2, 6), r = pick([2, 3]), n = r === 2 ? rand(4, 6) : rand(3, 4);
      const ans = a * (Math.pow(r, n) - 1) / (r - 1);
      return {
        cat: 'maths', lvl: 4, vis: 'eq',
        prompt: `Sum of first ${n} terms of this GP:`,
        eq: `${a}, ${a * r}, ${a * r * r}, ...`,
        sub: 'Geometric Progression',
        hint: 'Sₙ = a(rⁿ − 1) / (r − 1).',
        explain: `${a} × (${Math.pow(r, n)} − 1) / (${r} − 1) = ${ans}.`,
        ...makeNumOpts(ans, [a, -a, a * r, -a * r, 4, -4])
      };
    }

    if (type === 'quadRoots') {
      const r1 = rand(1, 9), r2 = rand(1, 9);
      const sum = r1 + r2, prod = r1 * r2;
      const askSum = Math.random() > 0.5;
      return {
        cat: 'maths', lvl: 3, vis: 'eq',
        prompt: askSum ? 'Find the SUM of the roots (α + β):' : 'Find the PRODUCT of the roots (αβ):',
        eq: `x² − ${sum}x + ${prod} = 0`,
        sub: 'Quadratic Equations',
        hint: 'For ax² + bx + c = 0: α + β = −b/a, αβ = c/a.',
        explain: askSum ? `α + β = ${sum}.` : `αβ = ${prod}.`,
        ...makeNumOpts(askSum ? sum : prod, [-1, 1, 2, -2, 3, -3, 4])
      };
    }

    if (type === 'si') {
      const p = rand(4, 25) * 200, r = pick([4, 5, 6, 8, 10]), t = rand(2, 5);
      const ans = (p * r * t) / 100;
      return {
        cat: 'maths', lvl: 3, vis: 'eq',
        prompt: `Simple Interest on ₹${p} at ${r}% p.a. for ${t} yrs:`,
        eq: `SI = (P × R × T) / 100`,
        sub: 'Commercial Maths',
        hint: `Compute ${p / 100} × ${r} × ${t}.`,
        explain: `SI = ₹${ans}.`,
        ...makeNumOpts(ans, [p / 100 * r, -100, 100, 50, -50, 200])
      };
    }

    if (type === 'triAngle') {
      const a = rand(30, 80), b = rand(30, 150 - a);
      const ans = 180 - a - b;
      return {
        cat: 'maths', lvl: 3, vis: 'eq',
        prompt: `Two angles of a triangle are ${a}° and ${b}°. Third angle?`,
        eq: `${a}° + ${b}° + x = 180°`,
        sub: 'Triangle Geometry',
        hint: 'Sum of interior angles of a triangle is always 180°.',
        explain: `180° − (${a}° + ${b}°) = ${ans}°.`,
        ...makeNumOpts(ans, [-5, 5, 10, -10, 15, -15], '°')
      };
    }

    if (type === 'linEq') {
      const x = rand(2, 18), a = rand(2, 7), b = rand(3, 19);
      const c = a * x + b;
      return {
        cat: 'maths', lvl: 2, vis: 'eq',
        prompt: 'Solve for x:',
        eq: `${a}x + ${b} = ${c}`,
        sub: 'Linear Equations',
        hint: `Subtract ${b} first, then divide by ${a}.`,
        explain: `${a}x = ${c - b} → x = ${x}.`,
        ...makeNumOpts(x, [-2, -1, 1, 2, 3, -3])
      };
    }

    if (type === 'ratio') {
      const r1 = rand(2, 5), r2 = rand(r1 + 1, 8), mult = rand(3, 14) * 10;
      const total = (r1 + r2) * mult;
      const ans = r2 * mult;
      return {
        cat: 'maths', lvl: 2, vis: 'eq',
        prompt: `Divide ₹${total} in the ratio ${r1} : ${r2}. Larger share?`,
        eq: `₹${total}  →  ${r1} : ${r2}`,
        sub: 'Ratio & Proportion',
        hint: `Total parts = ${r1 + r2}.`,
        explain: `1 part = ₹${mult}, larger share = ${r2} × ₹${mult} = ₹${ans}.`,
        ...makeNumOpts(ans, [-mult, mult, 20, -20, 50, -50])
      };
    }

    if (type === 'area') {
      const l = rand(6, 28), w = rand(4, 19);
      const ans = l * w;
      return {
        cat: 'maths', lvl: 2, vis: 'eq',
        prompt: `Area of a rectangle (${l} m × ${w} m):`,
        eq: `l = ${l} m,  b = ${w} m`,
        sub: 'Mensuration',
        hint: 'Area = length × breadth.',
        explain: `${l} × ${w} = ${ans} m².`,
        ...makeNumOpts(ans, [-l, l, -w, w, 2 * (l + w) - ans], 'm²')
      };
    }

    if (type === 'avg') {
      const n = rand(10, 45), d = rand(2, 8);
      const arr = [n - 2 * d, n - d, n, n + d, n + 2 * d];
      return {
        cat: 'maths', lvl: 2, vis: 'eq',
        prompt: 'Find the average of these 5 numbers:',
        eq: arr.join(', '),
        sub: 'Statistics · Average',
        hint: 'For evenly spaced numbers, average = middle number!',
        explain: `Middle value = ${n}.`,
        ...makeNumOpts(n, [-d, d, 2, -2, 3, -3])
      };
    }

    if (type === 'pct') {
      const p = pick([10, 15, 20, 25, 30, 40, 50, 60, 75]);
      const base = rand(2, 24) * 20;
      const ans = (p * base) / 100;
      return {
        cat: 'maths', lvl: lvl <= 1 ? 1 : 2, vis: 'eq',
        prompt: `Calculate ${p}% of ${base}:`,
        eq: `${p}% × ${base}`,
        sub: 'Percentage Fluency',
        hint: `Compute (${p} × ${base}) ÷ 100.`,
        explain: `${p}% of ${base} = ${ans}.`,
        ...makeNumOpts(ans, [-10, 10, -5, 5, 20, -20, 4])
      };
    }

    if (type === 'mul') {
      const a = rand(11, 29), b = rand(4, 15);
      const ans = a * b;
      return {
        cat: 'maths', lvl: 1, vis: 'eq',
        prompt: 'Multiply mentally:',
        eq: `${a} × ${b} = ?`,
        sub: 'Mental Speed Maths',
        hint: `Split ${a} into ${Math.floor(a / 10) * 10} + ${a % 10}.`,
        explain: `${a} × ${b} = ${ans}.`,
        ...makeNumOpts(ans, [-a, a, -b, b, 10, -10])
      };
    }

    const a = rand(24, 189), b = rand(13, 88);
    if (type === 'sub') {
      const ans = a - b;
      return {
        cat: 'maths', lvl: 1, vis: 'eq',
        prompt: 'Find the difference:',
        eq: `${a} − ${b} = ?`,
        sub: 'Mental Subtraction',
        hint: 'Subtract tens first, then ones.',
        explain: `${a} − ${b} = ${ans}.`,
        ...makeNumOpts(ans, [-10, 10, -2, 2, 1, -1])
      };
    }
    const ans = a + b;
    return {
      cat: 'maths', lvl: 1, vis: 'eq',
      prompt: 'Add mentally:',
      eq: `${a} + ${b} = ?`,
      sub: 'Mental Speed Maths',
      hint: 'Add tens first, then ones.',
      explain: `${a} + ${b} = ${ans}.`,
      ...makeNumOpts(ans, [-10, 10, -2, 2, 1, -1])
    };
  }

  function genPhysicsProcedural(lvl) {
    const kind = lvl <= 2 ? pick(['speed', 'force', 'ohm', 'ke', 'wave'])
      : pick(['proj', 'parallelR', 'capE', 'work', 'momentum', 'lensP', 'halfLife', 'deBroglie']);

    if (kind === 'proj') {
      const u = pick([10, 20, 30, 40]);
      const h = (u * u) / 20;
      return {
        cat: 'physics', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: `Ball thrown vertically up at ${u} m/s (g = 10 m/s²). Max height?`,
        eq: `H = u² / (2g)`, sub: 'Kinematics · JEE/NEET',
        hint: `Substitute u = ${u} and g = 10.`,
        explain: `H = ${u * u} / 20 = ${h} m.`,
        ...makeNumOpts(h, [-5, 5, 10, -10, u - h], 'm')
      };
    }

    if (kind === 'parallelR') {
      const pairs = [[6, 3, 2], [12, 4, 3], [6, 6, 3], [10, 10, 5], [12, 6, 4], [20, 5, 4], [8, 8, 4], [15, 10, 6], [12, 12, 6], [30, 15, 10]];
      const [r1, r2, req] = pick(pairs);
      return {
        cat: 'physics', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: `${r1} Ω and ${r2} Ω resistors connected in PARALLEL. Equivalent R?`,
        eq: `R_eq = (R₁ × R₂) / (R₁ + R₂)`, sub: 'Current Electricity',
        hint: 'Product divided by sum.',
        explain: `(${r1}×${r2}) / (${r1}+${r2}) = ${req} Ω.`,
        ...makeNumOpts(req, [1, -1, 2, -2, r1 + r2 - req], 'Ω')
      };
    }

    if (kind === 'capE') {
      const c = pick([2, 4, 6, 8, 10]), v = pick([5, 10, 20]);
      const u = 0.5 * c * v * v;
      return {
        cat: 'physics', lvl: 4, vis: 'eq',
        prompt: `Energy stored in a ${c} µF capacitor charged to ${v} V:`,
        eq: `U = ½ C V² (µJ)`, sub: 'Electrostatics · JEE/NEET',
        hint: 'Compute 0.5 × C × V².',
        explain: `U = ½ × ${c} × ${v * v} = ${u} µJ.`,
        ...makeNumOpts(u, [c * v - u, -50, 50, 100, -100], 'µJ')
      };
    }

    if (kind === 'lensP') {
      const fCm = pick([10, 20, 25, 50, -20, -25, -50]);
      const p = round2(100 / fCm);
      return {
        cat: 'physics', lvl: 4, vis: 'eq',
        prompt: `Power of a thin lens with focal length f = ${fCm} cm:`,
        eq: `P = 100 / f(cm)  (in D)`, sub: 'Ray Optics · Class 10/12',
        hint: 'Convert cm to metres (f/100) before inverting.',
        explain: `P = 100 / (${fCm}) = ${p} D.`,
        ...makeNumOpts(p, [-p * 2, 1, -1, 2, -2], 'D')
      };
    }

    if (kind === 'halfLife') {
      const tHalf = pick([5, 10, 15, 20]);
      const n = rand(2, 4);
      const totalT = tHalf * n;
      const pct = round2(100 / Math.pow(2, n));
      return {
        cat: 'physics', lvl: 4, vis: 'eq',
        prompt: `Half-life = ${tHalf} days. What % of sample remains after ${totalT} days?`,
        eq: `N/N₀ = (½)ⁿ,  n = ${n}`, sub: 'Modern Physics · JEE/NEET',
        hint: `Number of half-lives n = ${totalT}/${tHalf} = ${n}.`,
        explain: `Remaining = 100% / 2^${n} = ${pct}%.`,
        ...makeNumOpts(pct, [25 - pct, 50 - pct, 12.5 - pct, 6.25 - pct, 5], '%')
      };
    }

    if (kind === 'deBroglie') {
      const k = pick([4, 9, 16, 25]);
      const ans = Math.sqrt(k);
      return {
        cat: 'physics', lvl: 5, vis: 'eq',
        prompt: `Kinetic energy of a particle becomes ${k}×. Its de Broglie wavelength becomes 1/?`,
        eq: `λ = h / √(2mK)`, sub: 'Quantum Physics · HOTS',
        hint: 'λ is inversely proportional to √K.',
        explain: `If K → ${k}K, √K → ${ans}√K, so λ becomes 1/${ans} times.`,
        ...makeNumOpts(ans, [k - ans, -1, 1, 2])
      };
    }

    if (kind === 'momentum') {
      const m = rand(2, 12), v = rand(3, 15);
      const ans = m * v;
      return {
        cat: 'physics', lvl: 2, vis: 'eq',
        prompt: `Momentum of a ${m} kg object moving at ${v} m/s:`,
        eq: `p = m × v`, sub: 'Laws of Motion',
        hint: 'Multiply mass (kg) by velocity (m/s).',
        explain: `p = ${m} × ${v} = ${ans} kg·m/s.`,
        ...makeNumOpts(ans, [-m, m, -v, v, 5, -5], 'kg·m/s')
      };
    }

    if (kind === 'work') {
      const f = rand(5, 25), d = rand(3, 14);
      const ans = f * d;
      return {
        cat: 'physics', lvl: 2, vis: 'eq',
        prompt: `Work done when a ${f} N force moves a box ${d} m along force:`,
        eq: `W = F × d`, sub: 'Work & Energy',
        hint: 'Multiply force (N) by displacement (m).',
        explain: `W = ${f} × ${d} = ${ans} J.`,
        ...makeNumOpts(ans, [-f, f, -d, d, 10, -10], 'J')
      };
    }

    if (kind === 'wave') {
      const f = rand(10, 90), l = rand(2, 12);
      const ans = f * l;
      return {
        cat: 'physics', lvl: 2, vis: 'eq',
        prompt: `Wave frequency = ${f} Hz, wavelength = ${l} m. Wave speed?`,
        eq: `v = f × λ`, sub: 'Waves & Sound',
        hint: 'v = frequency × wavelength.',
        explain: `v = ${f} × ${l} = ${ans} m/s.`,
        ...makeNumOpts(ans, [-f, f, -l, l, 20, -20], 'm/s')
      };
    }

    if (kind === 'ke') {
      const m = rand(1, 6) * 2, v = rand(2, 10);
      const ans = 0.5 * m * v * v;
      return {
        cat: 'physics', lvl: 2, vis: 'eq',
        prompt: `Kinetic energy of a ${m} kg mass at ${v} m/s:`,
        eq: `KE = ½ m v²`, sub: 'Work & Energy',
        hint: `Square ${v} first, then multiply by ${m / 2}.`,
        explain: `KE = ½ × ${m} × ${v * v} = ${ans} J.`,
        ...makeNumOpts(ans, [m * v - ans, -10, 10, 20, -20], 'J')
      };
    }

    if (kind === 'ohm') {
      const i = rand(2, 12), r = rand(3, 18);
      const v = i * r;
      return {
        cat: 'physics', lvl: 2, vis: 'eq',
        prompt: `${i} A current flows through a ${r} Ω resistor. Voltage?`,
        eq: `V = I × R`, sub: 'Electricity · Ohm’s Law',
        hint: 'Multiply current (A) by resistance (Ω).',
        explain: `V = ${i} × ${r} = ${v} V.`,
        ...makeNumOpts(v, [-i, i, -r, r, 4, -4], 'V')
      };
    }

    if (kind === 'force') {
      const m = rand(2, 16), a = rand(2, 11);
      const f = m * a;
      return {
        cat: 'physics', lvl: 1, vis: 'eq',
        prompt: `Force needed to accelerate a ${m} kg mass at ${a} m/s²:`,
        eq: `F = m × a`, sub: 'Newton’s 2nd Law',
        hint: 'Multiply mass × acceleration.',
        explain: `F = ${m} × ${a} = ${f} N.`,
        ...makeNumOpts(f, [-m, m, -a, a, 5, -5], 'N')
      };
    }

    const v = rand(10, 60), t = rand(2, 9);
    const d = v * t;
    return {
      cat: 'physics', lvl: 1, vis: 'eq',
      prompt: `A car moves at ${v} km/h for ${t} hours. Distance covered?`,
      eq: `d = v × t`, sub: 'Motion Warm-up',
      hint: 'Distance = speed × time.',
      explain: `d = ${v} × ${t} = ${d} km.`,
      ...makeNumOpts(d, [-v, v, -10, 10, 20, -20], 'km')
    };
  }

  function genChemistryProcedural(lvl) {
    const compounds = [
      { f: 'H₂O', m: 18, name: 'Water' }, { f: 'CO₂', m: 44, name: 'Carbon dioxide' },
      { f: 'NaOH', m: 40, name: 'Sodium hydroxide' }, { f: 'HCl', m: 36.5, name: 'Hydrochloric acid' },
      { f: 'CH₄', m: 16, name: 'Methane' }, { f: 'NH₃', m: 17, name: 'Ammonia' },
      { f: 'CaCO₃', m: 100, name: 'Calcium carbonate' }, { f: 'H₂SO₄', m: 98, name: 'Sulphuric acid' },
      { f: 'C₆H₁₂O₆', m: 180, name: 'Glucose' }, { f: 'NaCl', m: 58.5, name: 'Sodium chloride' }
    ];
    const kind = lvl <= 2 ? pick(['mass', 'neutrons', 'phScale']) : pick(['moles', 'molarity', 'phConc', 'dilution', 'mass']);

    if (kind === 'dilution') {
      const m1 = rand(2, 8), v1 = pick([50, 100, 200, 250]), factor = pick([2, 4, 5]);
      const v2 = v1 * factor;
      const m2 = round2((m1 * v1) / v2);
      return {
        cat: 'chemistry', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: `${v1} mL of ${m1} M solution diluted to ${v2} mL. New molarity?`,
        eq: `M₁V₁ = M₂V₂`, sub: 'Solutions · Dilution',
        hint: `Divide ${m1} by the dilution factor (${factor}).`,
        explain: `M₂ = (${m1} × ${v1}) / ${v2} = ${m2} M.`,
        ...makeNumOpts(m2, [0.5, -0.5, 1, -1, m1 - m2], 'M')
      };
    }

    if (kind === 'molarity') {
      const n = pick([0.5, 1, 1.5, 2, 3, 4]), vMl = pick([250, 500, 1000, 2000]);
      const ans = round2(n / (vMl / 1000));
      return {
        cat: 'chemistry', lvl: 3, vis: 'eq',
        prompt: `Molarity of ${n} mol solute dissolved in ${vMl} mL solution:`,
        eq: `M = n / V(L)`, sub: 'Mole Concept · JEE/NEET',
        hint: `Convert ${vMl} mL to ${vMl / 1000} L first.`,
        explain: `M = ${n} / ${vMl / 1000} = ${ans} M.`,
        ...makeNumOpts(ans, [0.5, -0.5, 1, -1, 2], 'M')
      };
    }

    if (kind === 'moles') {
      const c = pick(compounds);
      const n = pick([0.5, 1.5, 2, 3, 4, 5]);
      const mass = round2(n * c.m);
      return {
        cat: 'chemistry', lvl: 3, vis: 'eq',
        prompt: `How many moles are in ${mass} g of ${c.name} (${c.f}, M = ${c.m} g/mol)?`,
        eq: `n = m / M`, sub: 'Stoichiometry',
        hint: `Divide ${mass} by ${c.m}.`,
        explain: `n = ${mass} / ${c.m} = ${n} mol.`,
        ...makeNumOpts(n, [0.5, -0.5, 1, -1, 2], 'mol')
      };
    }

    if (kind === 'phConc') {
      const ph = rand(1, 12);
      const poh = 14 - ph;
      return {
        cat: 'chemistry', lvl: 3, vis: 'eq',
        prompt: `At 25 °C, a solution has pH = ${ph}. What is its pOH?`,
        eq: `pH + pOH = 14`, sub: 'Ionic Equilibrium',
        hint: 'Subtract pH from 14.',
        explain: `pOH = 14 − ${ph} = ${poh}.`,
        ...makeNumOpts(poh, [-1, 1, 2, -2, 3])
      };
    }

    if (kind === 'neutrons') {
      const elems = [
        { s: 'C-12', z: 6, a: 12 }, { s: 'C-14', z: 6, a: 14 }, { s: 'O-16', z: 8, a: 16 },
        { s: 'Na-23', z: 11, a: 23 }, { s: 'Mg-24', z: 12, a: 24 }, { s: 'Al-27', z: 13, a: 27 },
        { s: 'Cl-35', z: 17, a: 35 }, { s: 'Cl-37', z: 17, a: 37 }, { s: 'K-39', z: 19, a: 39 },
        { s: 'Ca-40', z: 20, a: 40 }, { s: 'Fe-56', z: 26, a: 56 }, { s: 'N-14', z: 7, a: 14 }
      ];
      const e = pick(elems);
      const ans = e.a - e.z;
      return {
        cat: 'chemistry', lvl: 2, vis: 'eq',
        prompt: `Number of neutrons in ${e.s} (Atomic number Z = ${e.z}):`,
        eq: `N = A − Z`, sub: 'Atomic Structure',
        hint: 'Subtract atomic number (Z) from mass number (A).',
        explain: `${e.a} − ${e.z} = ${ans} neutrons.`,
        ...makeNumOpts(ans, [-1, 1, 2, -2, e.z - ans])
      };
    }

    if (kind === 'phScale') {
      const ph = rand(1, 13);
      const ans = ph < 7 ? 'Acidic' : ph === 7 ? 'Neutral' : 'Basic (Alkaline)';
      return {
        cat: 'chemistry', lvl: 1, vis: 'eq',
        prompt: `A solution with pH = ${ph} is:`,
        eq: `pH = ${ph}`, sub: 'Acids, Bases & Salts',
        hint: 'pH < 7 acidic, = 7 neutral, > 7 basic.',
        explain: `At 25 °C, pH = ${ph} is ${ans}.`,
        ...makeTextOpts(ans, ['Acidic', 'Neutral', 'Basic (Alkaline)', 'Buffer'])
      };
    }

    const c = pick(compounds);
    const n = pick([2, 3, 4, 5, 0.5]);
    const ans = round2(n * c.m);
    return {
      cat: 'chemistry', lvl: 2, vis: 'eq',
      prompt: `Mass of ${n} mol of ${c.name} (${c.f}, M = ${c.m} g/mol):`,
      eq: `m = n × M`, sub: 'Mole Concept',
      hint: `Multiply ${n} × ${c.m}.`,
      explain: `${n} × ${c.m} = ${ans} g.`,
      ...makeNumOpts(ans, [-c.m, c.m, 10, -10, 18, -18], 'g')
    };
  }

  function genIQProcedural(lvl, catOverride = 'iq') {
    const kind = lvl <= 1 ? pick(['apSeries', 'gpSeries', 'letterShift', 'wordSum'])
      : pick(['incGap', 'squares', 'clockAngle', 'pythDir', 'ranking', 'letterShift', 'wordSum', 'caesar']);

    if (kind === 'caesar') {
      const words = ['EXAM', 'MATH', 'CODE', 'BOOK', 'ATOM', 'CELL', 'MIND', 'RANK', 'PLAY', 'TIME', 'READ', 'LAMP', 'STAR', 'MOON'];
      const w = pick(words);
      const shift = rand(1, 4);
      const enc = s => s.split('').map(ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65)).join('');
      const sample = pick(words.filter(x => x !== w));
      const ans = enc(w);
      const fake = (d) => w.split('').map(ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + d + 26) % 26) + 65)).join('');
      return {
        cat: catOverride === 'iq' ? 'iq' : 'coding', lvl: Math.max(2, lvl), vis: 'eq',
        prompt: `If ${sample} → ${enc(sample)}, how is ${w} coded?`,
        eq: `${sample} = ${enc(sample)}  |  ${w} = ?`, sub: 'Coding-Decoding',
        hint: `Each letter shifts forward by +${shift}.`,
        explain: `Shift every letter in ${w} by +${shift} → ${ans}.`,
        ...makeTextOpts(ans, [fake(1), fake(-1), fake(2), fake(-2)])
      };
    }

    if (kind === 'wordSum') {
      const words = ['CAT', 'DOG', 'PEN', 'SUN', 'BAT', 'MAP', 'CUP', 'BOX', 'BED', 'SKY', 'RED', 'HOT', 'ICE', 'WEB'];
      const w = pick(words);
      const sumOf = s => s.split('').reduce((a, ch) => a + (ch.charCodeAt(0) - 64), 0);
      const ans = sumOf(w);
      return {
        cat: catOverride === 'iq' ? 'iq' : 'coding', lvl: 2, vis: 'eq',
        prompt: `Using A=1, B=2, ... Z=26, what is the code for ${w}?`,
        eq: `WORD SUM: ${w} = ?`, sub: 'Letter-Number Coding',
        hint: 'Add the alphabetical position of each letter.',
        explain: `${w.split('').map(ch => `${ch}(${ch.charCodeAt(0) - 64})`).join(' + ')} = ${ans}.`,
        ...makeNumOpts(ans, [-3, -1, 1, 2, 4, -2])
      };
    }

    if (kind === 'clockAngle') {
      const h = rand(1, 11), m = pick([0, 10, 20, 30, 40, 50]);
      let ang = Math.abs(30 * h - 5.5 * m);
      if (ang > 180) ang = 360 - ang;
      return {
        cat: 'iq', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: `Smaller angle between hour & minute hands at ${h}:${String(m).padStart(2, '0')}?`,
        eq: `θ = |30H − 5.5M|`, sub: 'Clock Reasoning',
        hint: `Plug H = ${h}, M = ${m}. Subtract from 360° if > 180°.`,
        explain: `|${30 * h} − ${5.5 * m}| → smaller angle = ${ang}°.`,
        ...makeNumOpts(ang, [-15, 15, 30, -30, 5, -5], '°')
      };
    }

    if (kind === 'pythDir') {
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]];
      const [a, b, c] = pick(triples);
      return {
        cat: catOverride === 'iq' ? 'iq' : 'direction', lvl: 3, vis: 'eq',
        prompt: `Walk ${a} km North, then ${b} km East. Shortest distance from start?`,
        eq: `${a} km ↑  then  ${b} km →`, sub: 'Direction & Distance',
        hint: 'Use Pythagoras theorem: √(a² + b²).',
        explain: `√(${a}² + ${b}²) = √${a * a + b * b} = ${c} km.`,
        ...makeNumOpts(c, [a + b - c, -1, 1, 2, -2], 'km')
      };
    }

    if (kind === 'ranking') {
      const total = rand(20, 60), left = rand(5, total - 5);
      const ans = total - left + 1;
      return {
        cat: 'iq', lvl: 2, vis: 'eq',
        prompt: `In a row of ${total} students, Priya is ${left}th from left. Rank from right?`,
        eq: `Rank(R) = Total − Rank(L) + 1`, sub: 'Ranking & Order',
        hint: 'Don’t forget the +1!',
        explain: `${total} − ${left} + 1 = ${ans}.`,
        ...makeNumOpts(ans, [-1, 1, 2, -2, 3])
      };
    }

    if (kind === 'letterShift') {
      const start = rand(0, 8), step = rand(2, 4);
      const seq = Array.from({ length: 4 }, (_, i) => String.fromCharCode(65 + start + i * step));
      const ans = String.fromCharCode(65 + start + 4 * step);
      const opts = [ans, String.fromCharCode(65 + start + 4 * step + 1), String.fromCharCode(65 + start + 4 * step - 1), String.fromCharCode(65 + start + 4 * step + 2)];
      return {
        cat: catOverride === 'iq' ? 'iq' : 'series', lvl: 2, vis: 'seq', seq,
        prompt: 'Complete the letter series:',
        hint: `Each letter jumps +${step} forward.`,
        explain: `Pattern adds +${step} each step → ${ans}.`,
        ...makeTextOpts(ans, opts)
      };
    }

    if (kind === 'squares') {
      const s = rand(2, 11);
      const seq = [s * s, (s + 1) ** 2, (s + 2) ** 2, (s + 3) ** 2];
      const ans = (s + 4) ** 2;
      return {
        cat: catOverride === 'iq' ? 'iq' : 'series', lvl: 2, vis: 'seq', seq,
        prompt: 'Complete the number series:',
        hint: 'Look at square roots of consecutive terms!',
        explain: `Consecutive squares: ${s}², ${s + 1}², ... → ${s + 4}² = ${ans}.`,
        ...makeNumOpts(ans, [-s, s, 2, -2, 5, -5])
      };
    }

    if (kind === 'incGap') {
      let cur = rand(2, 14), gap = rand(2, 5);
      const seq = [cur];
      for (let i = 0; i < 4; i++) { cur += gap; seq.push(cur); gap += 1; }
      const ans = cur + gap;
      return {
        cat: catOverride === 'iq' ? 'iq' : 'series', lvl: 3, vis: 'seq', seq,
        prompt: 'Find the next number in the series:',
        hint: 'Write down the gap between consecutive tiles.',
        explain: `Gap increases by +1 each step → next gap +${gap} → ${ans}.`,
        ...makeNumOpts(ans, [-1, 1, 2, -2, 3, -3])
      };
    }

    if (kind === 'gpSeries') {
      const a = rand(2, 7), r = pick([2, 3]);
      const seq = [a, a * r, a * r * r, a * r * r * r];
      const ans = seq[3] * r;
      return {
        cat: catOverride === 'iq' ? 'iq' : 'series', lvl: 1, vis: 'seq', seq,
        prompt: 'Complete the pattern:',
        hint: `Each term is multiplied by ${r}.`,
        explain: `${seq[3]} × ${r} = ${ans}.`,
        ...makeNumOpts(ans, [-a, a, 4, -4, seq[3]])
      };
    }

    const a = rand(3, 29), d = rand(3, 14);
    const seq = [a, a + d, a + 2 * d, a + 3 * d];
    const ans = a + 4 * d;
    return {
      cat: catOverride === 'iq' ? 'iq' : 'series', lvl: 1, vis: 'seq', seq,
      prompt: 'Complete the number series:',
      hint: `Each step adds +${d}.`,
      explain: `${seq[3]} + ${d} = ${ans}.`,
      ...makeNumOpts(ans, [-d, d, 2, -2, 1, -1])
    };
  }

  function genBiologyProcedural(lvl) {
    if (lvl >= 3 && Math.random() < 0.45) {
      // Chargaff's Rule Numericals (NEET favorite — unique every time!)
      const aPct = rand(14, 38);
      const ask = pick(['T', 'G', 'C']);
      const ans = ask === 'T' ? aPct : round2((100 - 2 * aPct) / 2);
      return {
        cat: 'biology', lvl: Math.max(3, lvl), vis: 'eq',
        prompt: `In a dsDNA sample, Adenine (A) = ${aPct}%. What is % of ${ask === 'T' ? 'Thymine (T)' : ask === 'G' ? 'Guanine (G)' : 'Cytosine (C)'}?`,
        eq: `Chargaff’s Rule: A = T, G = C`, sub: 'Molecular Genetics · NEET',
        hint: 'A + T + G + C = 100%, with A = T and G = C.',
        explain: `A = T = ${aPct}%, so G + C = ${100 - 2 * aPct}%, giving G = C = ${(100 - 2 * aPct) / 2}%.`,
        ...makeNumOpts(ans, [-5, 5, 10, -10, 2, -2], '%')
      };
    }
    const facts = [
      { q: 'Deficiency of Vitamin D causes:', ans: 'Rickets', o: ['Rickets', 'Scurvy', 'Beriberi', 'Goitre'], e: 'Vitamin D helps absorb calcium; deficiency causes Rickets.' },
      { q: 'Deficiency of Vitamin C causes:', ans: 'Scurvy', o: ['Scurvy', 'Rickets', 'Night blindness', 'Anaemia'], e: 'Vitamin C (ascorbic acid) deficiency causes Scurvy.' },
      { q: 'Deficiency of Vitamin A causes:', ans: 'Night blindness', o: ['Night blindness', 'Scurvy', 'Rickets', 'Goitre'], e: 'Vitamin A (retinol) is vital for rhodopsin in rods.' },
      { q: 'Deficiency of Vitamin B₁ causes:', ans: 'Beriberi', o: ['Beriberi', 'Pellagra', 'Rickets', 'Scurvy'], e: 'Thiamine (B₁) deficiency causes Beriberi.' },
      { q: 'Which plant hormone promotes ripening of fruits?', ans: 'Ethylene', o: ['Ethylene', 'Auxin', 'Gibberellin', 'ABA'], e: 'Gaseous hormone Ethylene triggers fruit ripening.' },
      { q: 'Which hormone lowers blood glucose level?', ans: 'Insulin', o: ['Insulin', 'Glucagon', 'Adrenaline', 'Thyroxine'], e: 'Secreted by beta cells of islets of Langerhans.' },
      { q: 'Universal DONOR blood group is:', ans: 'O negative (O−)', o: ['O negative (O−)', 'AB positive (AB+)', 'A positive (A+)', 'B negative (B−)'], e: 'Lacks A, B, and Rh antigens on RBC surface.' },
      { q: 'Universal RECIPIENT blood group is:', ans: 'AB positive (AB+)', o: ['AB positive (AB+)', 'O negative (O−)', 'O positive (O+)', 'A negative (A−)'], e: 'Lacks anti-A, anti-B, and anti-Rh antibodies.' }
    ];
    const it = pick(facts);
    return {
      cat: 'biology', lvl: Math.min(3, Math.max(1, lvl)), vis: 'eq',
      prompt: it.q, eq: 'NCERT Biology · High-Yield', sub: 'Biology Drill',
      hint: 'Recall the exact NCERT table association.',
      explain: it.e, ...makeTextOpts(it.ans, it.o)
    };
  }

  window.DimagRushEngine = {
    fingerprintQuestion,
    genGermanProcedural,
    genOtherLangProcedural,
    genMathsProcedural,
    genPhysicsProcedural,
    genChemistryProcedural,
    genIQProcedural,
    genBiologyProcedural
  };
})();
