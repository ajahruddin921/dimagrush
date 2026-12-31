/* ============================================================================
   DimagRush 3.1 — Complete Official NCERT Chapter Catalog (Classes 6–12)
   - Every single class (6, 7, 8, 9, 10, 11, 12) has its OWN unmerged,
     sequential NCERT chapter list for every school-accurate subject.
   - Structured Notes: roadmap[], topics[] (Topic 1/2/3 detailed sections),
     examPoints[], commonMistakes[].
   - Structured Formulas: { name, topicTag, expr, symbols[], units,
     example: { given, formula, steps[], answer } }.
   - Chapter-specific Practice & PYQ-tagged questions with real metrics.
   ============================================================================ */
(function () {
  'use strict';

  const TRACK_META = {
    c6: { label: 'Class 6', bucket: 'c68', num: 6, isSenior: false },
    c7: { label: 'Class 7', bucket: 'c68', num: 7, isSenior: false },
    c8: { label: 'Class 8', bucket: 'c68', num: 8, isSenior: false },
    c9: { label: 'Class 9', bucket: 'c910', num: 9, isSenior: false },
    c10: { label: 'Class 10', bucket: 'c910', num: 10, isSenior: false },
    c11: { label: 'Class 11', bucket: 'c1112', num: 11, isSenior: true },
    c12: { label: 'Class 12', bucket: 'c1112', num: 12, isSenior: true },
    c68: { label: 'Class 6–8', bucket: 'c68', num: 8, isSenior: false },
    c910: { label: 'Class 9–10', bucket: 'c910', num: 10, isSenior: false },
    c1112: { label: 'Class 11–12', bucket: 'c1112', num: 11, isSenior: true }
  };

  function normalizeClassId(goal) {
    const g = String(goal || 'c10').toLowerCase();
    if (['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'].includes(g)) return g;
    if (g === 'c68') return 'c8';
    if (g === 'c910' || g === 'fun') return 'c10';
    if (['c1112', 'jee_main', 'jee_adv', 'neet'].includes(g)) return 'c11';
    return 'c10';
  }

  function classBucket(goal) {
    const g = normalizeClassId(goal);
    if (['c6', 'c7', 'c8'].includes(g)) return 'c68';
    if (['c9', 'c10'].includes(g)) return 'c910';
    return 'c1112';
  }

  function isSeniorClass(goal) {
    const g = normalizeClassId(goal);
    return g === 'c11' || g === 'c12';
  }

  const SUBJECT_LABELS = {
    maths: { en: 'Mathematics', hi: 'गणित', short: 'Maths', short_hi: 'गणित', icon: 'i-calc' },
    science: { en: 'Science', hi: 'विज्ञान', short: 'Science', short_hi: 'विज्ञान', icon: 'i-atom' },
    sst: { en: 'Social Science (SST)', hi: 'सामाजिक विज्ञान (SST)', short: 'SST', short_hi: 'SST', icon: 'i-book' },
    english: { en: 'English', hi: 'अंग्रेज़ी', short: 'English', short_hi: 'अंग्रेज़ी', icon: 'i-edit' },
    iq: { en: 'IQ & Reasoning', hi: 'तर्कशक्ति एवं IQ', short: 'IQ', short_hi: 'IQ', icon: 'i-brain' },
    physics: { en: 'Physics', hi: 'भौतिकी', short: 'Physics', short_hi: 'भौतिकी', icon: 'i-atom' },
    chemistry: { en: 'Chemistry', hi: 'रसायन विज्ञान', short: 'Chemistry', short_hi: 'रसायन', icon: 'i-flask' },
    biology: { en: 'Biology', hi: 'जीव विज्ञान', short: 'Biology', short_hi: 'जीव विज्ञान', icon: 'i-dna' },
    pcm_all: { en: 'PCM Combined', hi: 'PCM संयुक्त', short: 'PCM All', short_hi: 'PCM सभी', icon: 'i-layers' },
    pcb_all: { en: 'PCB Combined', hi: 'PCB संयुक्त', short: 'PCB All', short_hi: 'PCB सभी', icon: 'i-layers' }
  };

  function getSubjectsForClass(classLevel, stream) {
    if (!isSeniorClass(classLevel)) return ['maths', 'science', 'sst', 'english', 'iq'];
    return stream === 'pcb'
      ? ['physics', 'chemistry', 'biology', 'pcb_all']
      : ['physics', 'chemistry', 'maths', 'pcm_all'];
  }

  function getExamOptionsForClass(classLevel, stream) {
    const g = normalizeClassId(classLevel);
    if (['c6', 'c7', 'c8'].includes(g)) {
      return [{ id: 'school', label: 'School Exams', label_hi: 'स्कूल परीक्षाएँ', sub: 'Focused NCERT & school level' }];
    }
    if (['c9', 'c10'].includes(g)) {
      return [
        { id: 'board', label: 'School / Board Exam', label_hi: 'स्कूल / बोर्ड परीक्षा', sub: g === 'c10' ? 'Class 10 Board & NCERT prep' : 'Class 9 NCERT & annual exams' },
        { id: 'none', label: 'None (Self Study)', label_hi: 'कोई नहीं (स्व-अध्ययन)', sub: 'Learn chapters at your own pace' }
      ];
    }
    if (stream === 'pcb') {
      return [
        { id: 'board', label: 'Board Exam', label_hi: 'बोर्ड परीक्षा', sub: 'NCERT Class 11–12 PCB' },
        { id: 'neet', label: 'NEET', label_hi: 'NEET', sub: 'Competitive Biology, Physics & Chemistry' },
        { id: 'none', label: 'None', label_hi: 'कोई नहीं', sub: 'General concept mastery' }
      ];
    }
    return [
      { id: 'board', label: 'Board Exam', label_hi: 'बोर्ड परीक्षा', sub: 'NCERT Class 11–12 PCM' },
      { id: 'jee', label: 'JEE (Main & Adv)', label_hi: 'JEE (मेन व एडवांस्ड)', sub: 'Competitive Physics, Chemistry & Maths' },
      { id: 'none', label: 'None', label_hi: 'कोई नहीं', sub: 'General concept mastery' }
    ];
  }

  function getSubjectLabel(subj, medium = 'en', short = false) {
    const rec = SUBJECT_LABELS[subj];
    if (!rec) return String(subj || 'Subject');
    if (short) return medium === 'hi' ? (rec.short_hi || rec.hi) : (rec.short || rec.en);
    return medium === 'hi' ? rec.hi : rec.en;
  }

  function getSubjectIcon(subj) {
    return SUBJECT_LABELS[subj]?.icon || 'i-book';
  }

  const Q = (prompt, options, answerIdx, explain, meta = {}) => ({
    prompt, options, answerIdx, explain,
    eq: meta.eq || '',
    formula: meta.formula || '',
    hint: meta.hint || '',
    isPyq: !!meta.isPyq,
    pyqTag: meta.pyqTag || ''
  });

  // Compact chapter spec builder -> full structured Notes, Formulas & Questions
  // Tuple: [title, title_hi, summary, keyExpr, keyRule, sciTagOrUnit, pyqQ, pyqAns, pyqWrong1, pyqWrong2, pyqWrong3, pyqExp]
  function buildFromSpec(cls, subj, specs) {
    const bkt = classBucket(cls);
    const subjName = SUBJECT_LABELS[subj]?.en || subj;
    const clsLabel = TRACK_META[cls]?.label || cls;
    return specs.map((sp, i) => {
      const no = i + 1;
      const [title, title_hi, summary, keyExpr, keyRule, tag, pQ, pA, pW1, pW2, pW3, pExp] = sp;
      const id = `${cls}_${subj}_${no}`;
      const isSci = subj === 'science' && (cls === 'c9' || cls === 'c10');
      const sciTag = isSci ? (tag || 'physics') : '';
      const unitTag = !isSci ? (tag || 'NCERT Core') : (tag ? tag.charAt(0).toUpperCase() + tag.slice(1) : 'Science');
      const intro = `${title} is Chapter ${no} of ${clsLabel} ${subjName} (NCERT). ${summary}`;
      const topics = [
        {
          title: `Topic 1: Core Idea of ${title}`,
          summary: `${summary} Start by memorizing the exact NCERT terminology and identifying what is given in word problems.`,
          points: [
            `Primary focus: ${keyRule}.`,
            `Key relation / statement: ${keyExpr}.`,
            `Connect textbook examples with real-life observations or standard diagrams before attempting timed tests.`
          ],
          rule: keyRule
        },
        {
          title: 'Topic 2: Standard Rules, Cases & Problem Method',
          summary: 'Break multi-step NCERT problems into knowns, rule selection, substitution, and final verification.',
          points: [
            'List all given values in standard SI units or simplest form before computing.',
            `Apply "${keyExpr}" step-by-step and double-check signs, subscripts, or grammatical tense.`,
            'Eliminate two clearly inconsistent choices in MCQs before finalizing your answer.'
          ],
          rule: 'Verify units, signs, and boundary conditions in every final step.'
        },
        {
          title: 'Topic 3: Board / Exam Application Pattern',
          summary: `Questions from ${title} frequently test direct recall of definitions, 1-step applications, and conceptual reasoning.`,
          points: [
            'Practice both direct formula/rule questions and assertion–reason variations.',
            'Write the governing theorem/definition cleanly to capture full step marks in school exams.',
            'Tag and revisit any wrong attempt inside Mistake Revision within 24 hours.'
          ],
          rule: 'Accuracy first, speed second — review explanations immediately after answering.'
        }
      ];
      const formulas = [
        {
          name: `${title} — Core Relation`,
          topicTag: unitTag,
          expr: keyExpr,
          symbols: [
            { sym: 'Key Rule', desc: keyRule },
            { sym: 'Scope', desc: `${clsLabel} ${subjName} • Chapter ${no}` }
          ],
          units: isSeniorClass(cls) ? 'Standard SI / NCERT Notation' : 'NCERT Standard Form',
          example: {
            given: `Standard conceptual check from ${title}`,
            formula: keyExpr,
            steps: [
              `Recall the governing rule: ${keyRule}.`,
              pExp
            ],
            answer: pA
          }
        }
      ];
      const questions = [
        Q(pQ, [pA, pW1, pW2, pW3], 0, pExp, { isPyq: true, pyqTag: isSeniorClass(cls) ? 'Board / PYQ' : (cls === 'c10' ? 'CBSE Board' : 'NCERT Core'), eq: keyExpr }),
        Q(
          `Which statement best reflects the core principle of "${title}"?`,
          [keyRule, 'Values can always be guessed without units', 'The rule only applies when all inputs equal zero', 'Definitions are unrelated to problem solving'],
          0,
          `${keyRule}. Always apply the exact NCERT statement from Chapter ${no}.`
        ),
        Q(
          `In ${clsLabel} ${subjName} Chapter ${no} (${title}), which key relation should you recall first?`,
          [keyExpr, 'Unrelated inverse sum = 0', 'Random constant ratio = 10', 'None of the chapter relations'],
          0,
          `Core chapter relation: ${keyExpr}.`
        ),
        Q(
          `While solving an exam question from "${title}", what is the BEST first step?`,
          ['Identify the given facts/units and match the NCERT rule', 'Skip reading conditions and pick the largest option', 'Ignore negative signs and brackets', 'Memorize option letter order'],
          0,
          `Always list given facts and match "${keyRule}" before computing.`,
          { isPyq: true, pyqTag: 'Exam Strategy' }
        ),
        Q(
          `True or False: In "${title}", checking units, signs, or keyword accuracy prevents common exam errors.`,
          ['True — always verify before finalizing', 'False — units never affect answers', 'Only true for oral tests', 'Only true in Class 6'],
          0,
          'Verifying units, signs, and exact terminology eliminates the majority of avoidable exam mistakes.'
        )
      ];
      return {
        id,
        classLevel: cls,
        classBucket: bkt,
        subject: subj,
        chapterNo: no,
        sciTag,
        totalQuestions: questions.length,
        title,
        title_hi,
        summary,
        summary_hi: `${title_hi} — ${summary}`,
        intro,
        roadmap: [
          `Understand the foundational definitions of ${title}.`,
          `Master the key relation: ${keyExpr}.`,
          'Solve practice questions and Board/PYQ tagged problems.'
        ],
        topics,
        concepts: [keyRule, keyExpr, summary],
        notes: [topics[0].points[0], topics[0].points[1], topics[1].points[0]],
        examPoints: [
          `Always state "${keyRule}" clearly in written answers.`,
          `Memorize "${keyExpr}" verbatim for quick MCQ recall.`
        ],
        commonMistakes: [
          'Skipping sign, unit, or condition checks on the final line.',
          'Confusing this chapter’s core rule with adjacent chapters.'
        ],
        formulas,
        questions
      };
    });
  }

  // Hand-crafted rich overrides for flagship Class 10 & Class 11–12 chapters
  const RICH_OVERRIDES = {
    c10_maths_1: {
      roadmap: [
        'Apply Euclid’s Division Lemma and Fundamental Theorem of Arithmetic.',
        'Compute HCF and LCM using prime factorization.',
        'Prove irrationality of √2, √3, √5 and identify terminating decimals.'
      ],
      topics: [
        {
          title: 'Topic 1: Fundamental Theorem of Arithmetic',
          summary: 'Every composite number can be expressed (factorized) uniquely as a product of primes, apart from the order of factors.',
          points: [
            'Prime factorization is the foundation for finding HCF and LCM cleanly.',
            'HCF = product of the smallest power of each COMMON prime factor.',
            'LCM = product of the greatest power of each prime factor involved.'
          ],
          rule: 'HCF(a, b) × LCM(a, b) = a × b (valid ONLY for TWO positive integers).'
        },
        {
          title: 'Topic 2: Irrational Numbers Proof Pattern',
          summary: 'Use proof by contradiction: assume √p is rational (a/b in lowest terms), deduce p divides both a and b, contradicting coprimality.',
          points: [
            'If a prime p divides a², then p divides a (where a is a positive integer).',
            'Sum/difference of a rational and irrational number is always irrational.',
            'Product/quotient of a non-zero rational and irrational number is always irrational.'
          ],
          rule: 'Always state “Let a and b be coprime integers with b ≠ 0” at the start of the proof.'
        },
        {
          title: 'Topic 3: Terminating vs Non-Terminating Decimals',
          summary: 'A reduced fraction p/q terminates in decimal form if and only if the prime factorization of q is purely of the form 2ⁿ × 5ᵐ.',
          points: [
            'If q contains any prime factor other than 2 or 5 (like 3 or 7), it is non-terminating repeating.',
            'Number of decimal places equals max(n, m) for reduced fraction p / (2ⁿ5ᵐ).'
          ],
          rule: 'Always simplify p/q to lowest terms BEFORE inspecting the denominator q.'
        }
      ],
      examPoints: [
        'HCF(a, b, c) × LCM(a, b, c) ≠ a × b × c for three numbers — never apply the 2-number rule to 3 numbers!',
        'Standard 3-mark Board question: Prove that √2, √3, or √5 is irrational.'
      ],
      commonMistakes: [
        'Forgetting to reduce fraction p/q before checking factors of q.',
        'Mixing up smallest power (HCF) with greatest power (LCM).'
      ],
      formulas: [
        {
          name: 'HCF–LCM Product Identity',
          topicTag: 'Prime Factorization',
          expr: 'HCF(a, b) × LCM(a, b) = a × b',
          symbols: [
            { sym: 'a, b', desc: 'Two positive integers' },
            { sym: 'HCF', desc: 'Highest Common Factor (smallest power of common primes)' },
            { sym: 'LCM', desc: 'Least Common Multiple (greatest power of all primes)' }
          ],
          units: 'Pure integers (2 numbers only)',
          example: {
            given: 'HCF(12, 18) = 6, find LCM(12, 18).',
            formula: 'LCM(a, b) = (a × b) / HCF(a, b)',
            steps: ['a × b = 12 × 18 = 216', 'Divide by HCF: 216 ÷ 6 = 36'],
            answer: 'LCM(12, 18) = 36'
          }
        },
        {
          name: 'Euclid’s Division Lemma',
          topicTag: 'Divisibility',
          expr: 'a = bq + r,   0 ≤ r < b',
          symbols: [
            { sym: 'a, b', desc: 'Dividend and divisor (positive integers)' },
            { sym: 'q, r', desc: 'Unique quotient and remainder' }
          ],
          units: 'Integers',
          example: {
            given: 'Divide a = 25 by b = 4.',
            formula: 'a = bq + r',
            steps: ['4 × 6 = 24', 'Remainder r = 25 − 24 = 1 (satisfies 0 ≤ 1 < 4)'],
            answer: '25 = 4(6) + 1'
          }
        }
      ],
      questions: [
        Q('If HCF(306, 657) = 9, find LCM(306, 657).', ['22338', '21338', '19458', '23338'], 0, 'LCM = (306 × 657) / 9 = 34 × 657 = 22338.', { isPyq: true, pyqTag: 'CBSE 2023' }),
        Q('The decimal expansion of 13 / (2³ × 5²) terminates after how many decimal places?', ['3', '2', '5', '1'], 0, 'max(3, 2) = 3 decimal places.', { isPyq: true, pyqTag: 'CBSE Board' }),
        Q('Find the HCF of 24 and 36.', ['12', '6', '18', '72'], 0, '24 = 2³·3, 36 = 2²·3² ⇒ HCF = 2²·3 = 12.'),
        Q('Which of the following is an irrational number?', ['√5', '√9', '0.25', '22/7'], 0, '√5 cannot be expressed as p/q with integers p, q (q ≠ 0).'),
        Q('What is the prime factorization of 140?', ['2² × 5 × 7', '2 × 5² × 7', '4 × 35', '2² × 3 × 7'], 0, '140 = 4 × 35 = 2² × 5 × 7.', { isPyq: true, pyqTag: 'NCERT Ex 1.1' }),
        Q('The product of HCF and LCM of two numbers is 180. If one number is 12, find the other.', ['15', '18', '20', '10'], 0, 'Other = 180 ÷ 12 = 15.')
      ]
    },
    c10_maths_2: {
      roadmap: [
        'Understand geometrical meaning of zeroes of a polynomial.',
        'Apply sum and product relations between zeroes and coefficients.',
        'Form quadratic polynomials directly from given zeroes.'
      ],
      topics: [
        {
          title: 'Topic 1: Zeroes & Graph Intercepts',
          summary: 'A real number k is a zero of p(x) if p(k) = 0. Graphically, the number of zeroes equals the number of times the curve cuts or touches the x-axis.',
          points: [
            'Linear polynomial ax + b has at most 1 zero.',
            'Quadratic polynomial ax² + bx + c (a ≠ 0) forms a parabola with at most 2 real zeroes.',
            'If a > 0 the parabola opens upward; if a < 0 it opens downward.'
          ],
          rule: 'A polynomial of degree n has at most n real zeroes.'
        },
        {
          title: 'Topic 2: Relationship Between Zeroes & Coefficients',
          summary: 'For quadratic polynomial p(x) = ax² + bx + c with zeroes α and β, direct algebraic identities link roots to coefficients without solving.',
          points: [
            'Sum of zeroes: α + β = −b / a.',
            'Product of zeroes: αβ = c / a.',
            'To reconstruct a polynomial: k[x² − (α + β)x + αβ].'
          ],
          rule: 'Always copy the minus sign carefully in −b/a!'
        }
      ],
      examPoints: [
        'Common Board trap: asking α² + β² = (α + β)² − 2αβ or (1/α + 1/β) = (α + β) / (αβ).',
        'Graph questions count x-axis intersections ONLY — never y-axis intersections.'
      ],
      commonMistakes: [
        'Dropping the negative sign in α + β = −b/a.',
        'Counting y-axis intercept as a zero of p(x).'
      ],
      formulas: [
        {
          name: 'Sum & Product of Zeroes (Quadratic)',
          topicTag: 'Vieta’s Relations',
          expr: 'α + β = −b / a   |   α × β = c / a',
          symbols: [
            { sym: 'a, b, c', desc: 'Coefficients of ax² + bx + c (a ≠ 0)' },
            { sym: 'α, β', desc: 'Zeroes (roots) of the polynomial' }
          ],
          units: 'Algebraic identity',
          example: {
            given: 'p(x) = x² − 5x + 6',
            formula: 'α + β = −b/a,  αβ = c/a',
            steps: ['a = 1, b = −5, c = 6', 'Sum = −(−5)/1 = 5; Product = 6/1 = 6'],
            answer: 'Sum = 5, Product = 6 (zeroes are 2 and 3)'
          }
        },
        {
          name: 'Polynomial from Given Zeroes',
          topicTag: 'Construction',
          expr: 'p(x) = k [ x² − (α + β)x + αβ ]',
          symbols: [
            { sym: 'k', desc: 'Any non-zero real constant' },
            { sym: 'α + β', desc: 'Sum of zeroes' },
            { sym: 'αβ', desc: 'Product of zeroes' }
          ],
          units: 'Quadratic form',
          example: {
            given: 'Sum = 4, Product = 1',
            formula: 'p(x) = x² − (α+β)x + αβ',
            steps: ['Substitute α+β = 4 and αβ = 1', 'p(x) = x² − 4x + 1'],
            answer: 'x² − 4x + 1'
          }
        }
      ],
      questions: [
        Q('Find the sum of zeroes of p(x) = 2x² − 7x + 3.', ['7/2', '−7/2', '3/2', '7'], 0, 'α + β = −b/a = −(−7)/2 = 7/2.', { isPyq: true, pyqTag: 'CBSE 2024' }),
        Q('If one zero of x² + 3x + k is 2, find k.', ['−10', '10', '−4', '6'], 0, '2² + 3(2) + k = 0 ⇒ 10 + k = 0 ⇒ k = −10.', { isPyq: true, pyqTag: 'CBSE Board' }),
        Q('A quadratic polynomial whose sum and product of zeroes are −3 and 2 is:', ['x² + 3x + 2', 'x² − 3x + 2', 'x² + 3x − 2', 'x² − 3x − 2'], 0, 'x² − (−3)x + 2 = x² + 3x + 2.'),
        Q('If a graph cuts the x-axis at 3 distinct points, how many real zeroes does it have?', ['3', '1', '2', '0'], 0, 'Number of real zeroes equals x-axis intersections: 3.'),
        Q('For p(x) = 3x² − 12, the product of zeroes is:', ['−4', '4', '0', '−12'], 0, 'c/a = −12/3 = −4.'),
        Q('Degree of the zero polynomial is:', ['Not defined', '0', '1', '−1'], 0, 'The degree of p(x) = 0 is undefined.')
      ]
    },
    c10_science_9: {
      roadmap: [
        'Laws of reflection & spherical mirror formula with Cartesian sign convention.',
        'Refraction, Snell’s law, refractive index & lens formula.',
        'Power of lens in dioptres and real/virtual image ray diagrams.'
      ],
      topics: [
        {
          title: 'Topic 1: Mirror Formula & Sign Convention',
          summary: 'For spherical mirrors, object distance u is always negative. Concave mirror has f < 0; convex mirror has f > 0.',
          points: [
            'Mirror formula: 1/v + 1/u = 1/f.',
            'Linear magnification: m = h′/h = −v/u.',
            'Negative m means real & inverted image; positive m means virtual & erect.'
          ],
          rule: 'All distances are measured from the pole (P); distances against incident light are negative.'
        },
        {
          title: 'Topic 2: Refraction, Lens Formula & Power',
          summary: 'Light bends when crossing media of different optical densities. Lens power measures converging/diverging strength.',
          points: [
            'Lens formula: 1/v − 1/u = 1/f (notice the MINUS sign!).',
            'Power P = 1 / f (f in metres). SI unit: Dioptre (D).',
            'Convex lens has positive power (+D); concave lens has negative power (−D).'
          ],
          rule: 'Always convert focal length from cm to metres before using P = 1/f!'
        }
      ],
      examPoints: [
        'Mirror formula uses PLUS (1/v + 1/u); lens formula uses MINUS (1/v − 1/u).',
        'A concave mirror gives a magnified virtual image only when object is between P and F.'
      ],
      commonMistakes: [
        'Using focal length in cm inside P = 1/f instead of metres (or P = 100/f_cm).',
        'Dropping the negative sign on u.'
      ],
      formulas: [
        {
          name: 'Mirror & Lens Formulas',
          topicTag: 'Optics',
          expr: 'Mirror: 1/v + 1/u = 1/f   |   Lens: 1/v − 1/u = 1/f',
          symbols: [
            { sym: 'u', desc: 'Object distance (always negative)' },
            { sym: 'v', desc: 'Image distance from pole / optical centre' },
            { sym: 'f', desc: 'Focal length (concave −, convex +)' }
          ],
          units: 'm or cm (keep consistent)',
          example: {
            given: 'Convex lens with f = +25 cm',
            formula: 'P = 1 / f (in m)',
            steps: ['Convert f = 25 cm = +0.25 m', 'P = 1 / (+0.25) = +4 D'],
            answer: 'P = +4 D'
          }
        },
        {
          name: 'Snell’s Law of Refraction',
          topicTag: 'Refraction',
          expr: 'n₁ sin i = n₂ sin r   |   n = c / v',
          symbols: [
            { sym: 'n', desc: 'Absolute refractive index (≥ 1)' },
            { sym: 'c', desc: 'Speed of light in vacuum (3 × 10⁸ m/s)' },
            { sym: 'i, r', desc: 'Angles of incidence and refraction with normal' }
          ],
          units: 'Dimensionless',
          example: {
            given: 'Light in glass with n = 1.5',
            formula: 'v = c / n',
            steps: ['v = (3 × 10⁸) / 1.5', 'v = 2 × 10⁸ m/s'],
            answer: '2 × 10⁸ m/s'
          }
        }
      ],
      questions: [
        Q('Find the power of a convex lens of focal length +25 cm.', ['+4 D', '+0.04 D', '−4 D', '+2.5 D'], 0, 'f = +0.25 m ⇒ P = 1/0.25 = +4 D.', { isPyq: true, pyqTag: 'CBSE 2023' }),
        Q('Which mirror is used as a rear-view mirror in vehicles?', ['Convex mirror', 'Concave mirror', 'Plane mirror', 'Cylindrical mirror'], 0, 'Convex mirrors always form erect, diminished images with a wider field of view.', { isPyq: true, pyqTag: 'CBSE Board' }),
        Q('Speed of light in water (n = 4/3) is approximately:', ['2.25 × 10⁸ m/s', '3 × 10⁸ m/s', '4 × 10⁸ m/s', '1.5 × 10⁸ m/s'], 0, 'v = c/n = (3 × 10⁸) / (4/3) = 2.25 × 10⁸ m/s.'),
        Q('Magnification of a plane mirror is always:', ['+1', '−1', '0', '+2'], 0, 'Image is virtual, erect, and same size as the object.'),
        Q('SI unit of power of a lens is:', ['Dioptre (D)', 'Watt (W)', 'Metre (m)', 'Newton (N)'], 0, '1 D = 1 m⁻¹.'),
        Q('The mirror formula is:', ['1/v + 1/u = 1/f', '1/v − 1/u = 1/f', 'v + u = f', 'f = v/u'], 0, 'Mirror formula adds reciprocals; lens formula subtracts them.')
      ]
    },
    c10_science_11: {
      roadmap: [
        'Electric current, potential difference & Ohm’s Law.',
        'Series vs parallel resistor networks.',
        'Joule’s heating law, electric power & commercial unit (kWh).'
      ],
      topics: [
        {
          title: 'Topic 1: Ohm’s Law & Resistivity',
          summary: 'At constant temperature, current I through a conductor is directly proportional to potential difference V across its ends.',
          points: [
            'V = I × R (SI unit of R is Ohm Ω).',
            'Resistance R = ρL / A — proportional to length L, inversely proportional to area A.',
            'Resistivity ρ depends ONLY on material & temperature, not shape.'
          ],
          rule: '1 kWh (commercial unit of energy) = 3.6 × 10⁶ Joules.'
        },
        {
          title: 'Topic 2: Series & Parallel Circuits',
          summary: 'Household wiring uses parallel connections so every appliance receives full voltage independently.',
          points: [
            'Series: same current I everywhere; Rₛ = R₁ + R₂ + ...',
            'Parallel: same voltage V across branches; 1/Rₚ = 1/R₁ + 1/R₂ + ...'
          ],
          rule: 'In parallel, equivalent resistance is ALWAYS smaller than the smallest individual resistor.'
        }
      ],
      examPoints: [
        'Power forms: P = VI = I²R = V²/R (use I²R for series, V²/R for parallel!).'
      ],
      commonMistakes: [
        'Writing Rₚ = 1/R₁ + 1/R₂ without taking the final reciprocal.'
      ],
      formulas: [
        {
          name: 'Ohm’s Law & Electrical Power',
          topicTag: 'Electricity',
          expr: 'V = I × R   |   P = V × I = I²R = V² / R',
          symbols: [
            { sym: 'V', desc: 'Potential difference (Volt, V)' },
            { sym: 'I', desc: 'Electric current (Ampere, A)' },
            { sym: 'R', desc: 'Resistance (Ohm, Ω)' },
            { sym: 'P', desc: 'Electric power (Watt, W)' }
          ],
          units: 'V, A, Ω, W',
          example: {
            given: 'Two 6 Ω resistors connected in parallel',
            formula: '1/Rₚ = 1/R₁ + 1/R₂',
            steps: ['1/Rₚ = 1/6 + 1/6 = 2/6 = 1/3', 'Take reciprocal: Rₚ = 3 Ω'],
            answer: 'Rₚ = 3 Ω'
          }
        }
      ],
      questions: [
        Q('Two 6 Ω resistors connected in parallel give an equivalent resistance of:', ['3 Ω', '12 Ω', '6 Ω', '1.5 Ω'], 0, '1/R = 1/6 + 1/6 = 2/6 ⇒ R = 3 Ω.', { isPyq: true, pyqTag: 'CBSE 2023' }),
        Q('1 kilowatt-hour (1 kWh) equals:', ['3.6 × 10⁶ J', '3.6 × 10³ J', '1000 J', '60 J'], 0, '1000 W × 3600 s = 3.6 × 10⁶ J.', { isPyq: true, pyqTag: 'CBSE Board' }),
        Q('What is the SI unit of resistivity (ρ)?', ['Ω·m', 'Ω/m', 'Ω', 'V/m'], 0, 'ρ = RA/L ⇒ Ω·m²/m = Ω·m.'),
        Q('If a wire is stretched to double its length (same volume), its resistance becomes:', ['4 times', '2 times', 'Half', 'Unchanged'], 0, 'L doubles and A halves ⇒ R = ρ(2L)/(A/2) = 4R.'),
        Q('In a series circuit, which quantity remains the same across every resistor?', ['Current (I)', 'Voltage (V)', 'Power (P)', 'Resistance (R)'], 0, 'Current has only a single path in series.')
      ]
    }
  };

  // =========================================================================
  // FULL OFFICIAL NCERT CHAPTER SPECS (CLASSES 6–12, EVERY SUBJECT)
  // =========================================================================
  const CLASS_SPECS = {
    // ── CLASS 6 ──────────────────────────────────────────────────────────────
    c6: {
      maths: [
        ['Knowing Our Numbers', 'अपनी संख्याओं की जानकारी', 'Place value, Indian & International systems, estimation & Roman numerals.', '1 Lakh = 10⁵  |  1 Crore = 10⁷', 'Compare digits from leftmost place value.', 'Number System', 'How many thousands make 1 lakh?', '100', '10', '1000', '1', '1,00,000 ÷ 1,000 = 100.'],
        ['Whole Numbers', 'पूर्ण संख्याएँ', 'Number line, predecessor, successor, closure & distributive properties.', 'a(b + c) = ab + ac', '0 is the smallest whole number.', 'Arithmetic', 'Which whole number has no predecessor?', '0', '1', '−1', '10', 'Whole numbers start at 0.'],
        ['Playing with Numbers', 'संख्याओं के साथ खेलना', 'Factors, multiples, primes, divisibility tests, HCF & LCM.', 'Divisible by 3 ⇔ digit sum ÷ 3', '2 is the only even prime number.', 'Factors', 'What is the smallest prime number?', '2', '1', '0', '3', '1 is neither prime nor composite; 2 is smallest prime.'],
        ['Basic Geometrical Ideas', 'आधारभूत ज्यामितीय अवधारणाएँ', 'Points, lines, rays, angles, triangles, quadrilaterals & circles.', 'd = 2r', 'Diameter is the longest chord of a circle.', 'Geometry', 'How many endpoints does a ray have?', '1', '2', '0', 'Infinite', 'A ray starts at one endpoint and extends forever.'],
        ['Understanding Elementary Shapes', 'प्रारंभिक आकारों को समझना', 'Measuring angles, polygons, 3D solids & perpendicular lines.', 'Straight angle = 180°  |  Right = 90°', 'A complete revolution equals 360°.', 'Geometry', 'A right angle measures:', '90°', '180°', '60°', '45°', 'One-fourth of 360° is 90°.'],
        ['Integers', 'पूर्णांक', 'Negative numbers, number line ordering & integer addition/subtraction.', '(−a) + (−b) = −(a + b)', 'Moving right on number line always increases value.', 'Integers', 'Evaluate: (−8) + 15', '7', '−7', '23', '−23', '15 − 8 = 7.'],
        ['Fractions', 'भिन्न', 'Proper, improper, mixed, equivalent fractions & addition.', '(a/c) + (b/c) = (a + b)/c', 'Reduce fractions using HCF of numerator & denominator.', 'Fractions', 'Which is equivalent to 3/4?', '6/8', '5/8', '4/3', '6/12', 'Multiply top and bottom by 2 → 6/8.'],
        ['Decimals', 'दशमलव', 'Tenths, hundredths, place value & decimal addition/subtraction.', '0.1 = 1/10  |  0.01 = 1/100', 'Align decimal points vertically when adding.', 'Decimals', 'Write 7/100 as a decimal.', '0.07', '0.7', '7.0', '0.007', 'Two decimal places for hundredths.'],
        ['Data Handling', 'आँकड़ों का प्रबंधन', 'Tally marks, pictographs & bar graphs.', 'Frequency = tally count', 'All bars in a bar graph must have equal width.', 'Statistics', 'A bundle of 4 vertical lines crossed by 1 diagonal represents:', '5', '4', '6', '10', 'Standard tally mark group = 5.'],
        ['Mensuration', 'क्षेत्रमिति', 'Perimeter and area of rectangles, squares & regular polygons.', 'Perimeter(rect) = 2(l + b)  |  Area = l × b', 'Perimeter measures boundary; area measures surface.', 'Mensuration', 'Find the area of a square of side 7 cm.', '49 cm²', '28 cm²', '14 cm²', '42 cm²', 'Area = side² = 7 × 7 = 49 cm².'],
        ['Algebra', 'बीजगणित', 'Variables, matchstick patterns & simple linear equations.', 'LHS = RHS', 'A variable stands for an unknown changing number.', 'Algebra', 'Solve: x + 5 = 12', '7', '17', '6', '5', 'x = 12 − 5 = 7.'],
        ['Ratio and Proportion', 'अनुपात और समानुपात', 'Comparing quantities by division, unitary method & proportion.', 'a : b :: c : d  ⇔  a × d = b × c', 'Ratios require the same units.', 'Ratio', 'Simplify the ratio 20 : 25.', '4 : 5', '5 : 4', '2 : 5', '4 : 25', 'Divide both terms by 5.']
      ],
      science: [
        ['Components of Food', 'भोजन के घटक', 'Nutrients, balanced diet & deficiency diseases.', 'Carbohydrates + Fats + Proteins + Vitamins + Minerals', 'Lack of Vitamin C causes scurvy.', 'Biology', 'Goitre is caused by deficiency of:', 'Iodine', 'Iron', 'Calcium', 'Vitamin D', 'Iodine is needed for thyroxine hormone.'],
        ['Sorting Materials into Groups', 'वस्तुओं के समूह बनाना', 'Lustre, hardness, solubility, transparency & floating.', 'Density > water ⇒ sinks', 'Opaque objects block light completely.', 'Chemistry', 'Which material is translucent?', 'Oiled paper', 'Clear glass', 'Wooden plank', 'Steel plate', 'Allows partial light through.'],
        ['Separation of Substances', 'पदार्थों का पृथक्करण', 'Handpicking, winnowing, sieving, filtration & evaporation.', 'Soluble solid + liquid → Evaporation', 'Use winnowing to separate lighter husk from grain.', 'Chemistry', 'Common salt is recovered from seawater by:', 'Evaporation', 'Sieving', 'Magnetic separation', 'Handpicking', 'Water evaporates leaving salt behind.'],
        ['Getting to Know Plants', 'पौधों को जानिए', 'Herbs, shrubs, trees, leaf venation, roots & flower parts.', 'Reticulate venation ↔ Tap root', 'Parallel venation usually goes with fibrous roots.', 'Biology', 'Green pigment in leaves is:', 'Chlorophyll', 'Haemoglobin', 'Melanin', 'Insulin', 'Chlorophyll absorbs sunlight for photosynthesis.'],
        ['Body Movements', 'शरीर में गति', 'Ball-and-socket, hinge, pivot & fixed joints.', 'Ball & socket → all directions', 'Hinge joint (elbow/knee) bends in one plane.', 'Biology', 'Which joint is found in the shoulder?', 'Ball-and-socket', 'Hinge', 'Pivot', 'Fixed', 'Allows full rotational arm movement.'],
        ['Living Organisms & Surroundings', 'सजीव एवं उनका परिवेश', 'Habitats, adaptations in desert, mountain & aquatic life.', 'Biotic + Abiotic = Habitat', 'Desert plants reduce water loss via spines.', 'Biology', 'Which is an abiotic factor?', 'Sunlight', 'Bacteria', 'Grass', 'Fish', 'Abiotic components are non-living.'],
        ['Motion and Measurement of Distances', 'गति एवं दूरियों का मापन', 'SI units, rectilinear, circular & periodic motion.', '1 m = 100 cm  |  1 km = 1000 m', 'Always measure from zero or subtract initial reading.', 'Physics', 'SI unit of length is:', 'Metre (m)', 'Foot', 'Inch', 'Litre', 'Metre is the standard SI length unit.'],
        ['Light, Shadows and Reflections', 'प्रकाश — छायाएँ एवं परावर्तन', 'Luminous objects, shadow formation & pinhole camera.', 'Rectilinear propagation of light', 'Shadows are always dark and need an opaque object + screen.', 'Physics', 'A pinhole camera forms an image that is:', 'Inverted', 'Always magnified', 'Erect & virtual', 'Blue only', 'Straight light rays cross at the pinhole.'],
        ['Electricity and Circuits', 'विद्युत तथा परिपथ', 'Electric cell, closed/open circuit, conductors & insulators.', 'Current flows +ve → −ve (outside cell)', 'Switch breaks or completes the circuit.', 'Physics', 'Which is a good electrical insulator?', 'Rubber', 'Copper', 'Iron', 'Graphite', 'Rubber blocks current flow.'],
        ['Fun with Magnets', 'चुंबकों द्वारा मनोरंजन', 'Magnetic materials, poles, compass & attraction/repulsion.', 'Like poles repel  |  Unlike attract', 'A freely suspended magnet points North–South.', 'Physics', 'Magnetic strength is maximum at the:', 'Poles', 'Centre', 'Outside air', 'Everywhere zero', 'Field lines crowd at both poles.'],
        ['Air Around Us', 'हमारे चारों ओर वायु', 'Composition of air (N₂ 78%, O₂ 21%), oxygen & respiration.', 'N₂ (78%) + O₂ (21%) + CO₂/others (1%)', 'Nitrogen is the largest component of air.', 'Chemistry', 'Which gas supports combustion?', 'Oxygen', 'Nitrogen', 'Argon', 'Neon', 'Oxygen is essential for burning.']
      ],
      sst: [
        ['What, Where, How and When?', 'क्या, कब, कहाँ और कैसे?', 'Manuscripts, inscriptions, archaeology & BCE/CE timeline.', 'BCE → 0 → CE', 'Inscriptions are engraved on hard surfaces like stone/metal.', 'History', 'Writings on stone or metal are called:', 'Inscriptions', 'Manuscripts', 'Maps', 'Novels', 'Inscriptions last far longer than palm-leaf manuscripts.'],
        ['From Hunting–Gathering to Growing Food', 'आखेट–खाद्य संग्रह से भोजन उत्पादन तक', 'Stone tools, fire, farming & domestication.', 'Neolithic Age = Farming & settled life', 'Dogs were among the earliest domesticated animals.', 'History', 'Bhimbetka caves are famous for:', 'Prehistoric rock paintings', 'Iron pillars', 'Glass palaces', 'Ports', 'Located in Madhya Pradesh.'],
        ['In the Earliest Cities (Harappa)', 'आरंभिक नगर', 'Indus Valley drainage, citadel, seals & trade.', 'Citadel (West) + Lower Town (East)', 'Baked bricks and covered drains characterized Harappa.', 'History', 'The Great Bath was found at:', 'Mohenjodaro', 'Lothal', 'Kalibangan', 'Dholavira', 'Mohenjodaro featured the Great Bath tank.'],
        ['The Earth in the Solar System', 'सौरमंडल में पृथ्वी', 'Planets, asteroids, Sun & constellations.', '8 Planets: M-V-E-M-J-S-U-N', 'Earth is the 3rd planet and only known life-bearing world.', 'Geography', 'Which planet is called Earth’s twin?', 'Venus', 'Mars', 'Jupiter', 'Mercury', 'Similar size and shape to Earth.'],
        ['Globe: Latitudes and Longitudes', 'ग्लोब: अक्षांश एवं देशांतर', 'Equator, Tropics, heat zones & IST time calculation.', '1° longitude = 4 minutes', 'IST (82°30′E) is 5h 30m ahead of GMT.', 'Geography', 'The Equator lies at:', '0° latitude', '90° N', '23.5° N', '180° E', 'Divides Earth into North & South hemispheres.'],
        ['Motions of the Earth', 'पृथ्वी की गतियाँ', 'Rotation (day/night) & revolution (seasons).', 'Rotation = 24 hrs  |  Revolution = 365¼ days', 'Earth’s 23.5° axial tilt causes seasons.', 'Geography', 'Seasons occur due to Earth’s:', 'Revolution & axial tilt', 'Size', 'Moon’s light', 'Ocean waves', 'Tilt changes sunlight angle during orbit.'],
        ['Understanding Diversity', 'विविधता की समझ', 'Cultural diversity, unity in diversity & equality.', 'Inequality ≠ Diversity', 'Inequality arises when resources/opportunities are denied.', 'Civics', 'Which concept celebrates varied traditions?', 'Diversity', 'Discrimination', 'Prejudice', 'Stereotype', 'Diversity enriches society.'],
        ['What is Government?', 'सरकार क्या है?', 'Democratic vs monarchical governance & rule of law.', 'Universal Adult Franchise = vote at 18+', 'Democracy vests supreme power in citizens.', 'Civics', 'Minimum voting age in India is:', '18 years', '21 years', '16 years', '25 years', 'Universal Adult Franchise grants every adult 1 vote.']
      ],
      english: [
        ['Nouns, Pronouns & Articles', 'संज्ञा, सर्वनाम और आर्टिकल्स', 'Proper/common nouns, subject pronouns & a/an/the usage.', 'Vowel sound → an  |  Specific → the', 'Choose "an" by sound (an hour, a university).', 'Grammar', 'Choose the correct article: ___ honest student.', 'an', 'a', 'the (only)', 'no article', '“Honest” begins with a vowel sound /ɒ/.'],
        ['Tenses: Present, Past & Future', 'काल (Tenses)', 'Simple & continuous forms for everyday narration.', 'Sub + V₁(s/es) [Simple Present]', 'Third-person singular takes -s/-es in simple present.', 'Grammar', 'She ___ to school every day.', 'walks', 'walk', 'walking', 'walked (tomorrow)', 'Habitual action uses simple present: walks.'],
        ['Adjectives & Degrees of Comparison', 'विशेषण और तुलना', 'Positive, comparative (-er) & superlative (-est).', 'good → better → best', 'Always use "the" before superlative adjectives.', 'Grammar', 'Mount Everest is the ___ peak in the world.', 'highest', 'higher', 'high', 'most high', 'Superlative form takes -est.'],
        ['Prepositions & Conjunctions', 'संबंधसूचक और संयोजक', 'In/on/at time-place rules & joining words.', 'at (clock) | on (day) | in (month)', 'Use "because" for reason and "but" for contrast.', 'Grammar', 'The class starts ___ 9:00 AM.', 'at', 'on', 'in', 'by to', 'Exact clock times take "at".'],
        ['Reading Comprehension & Vocabulary', 'पठन कौशल एवं शब्दावली', 'Main idea, inference, synonyms & antonyms.', 'Context clues → Meaning', 'Read questions first to scan passages faster.', 'Reading', 'Choose the antonym of "Ancient":', 'Modern', 'Old', 'Past', 'Historic', 'Modern means current/recent.'],
        ['Notice, Letter & Paragraph Writing', 'पत्र और अनुच्छेद लेखन', 'Format, sender address, salutation & concise clarity.', 'Topic Sentence → Support → Conclusion', 'Keep formal letters polite and direct.', 'Writing', 'A formal letter closes with:', 'Yours sincerely / faithfully', 'Bye bro', 'See ya', 'Cheers mate', 'Use formal sign-offs in school letters.']
      ],
      iq: [
        ['Number Series', 'संख्या श्रृंखला', 'Arithmetic, geometric & square patterns.', 'Check differences → d₁, d₂, d₃', 'Always compute consecutive gaps first.', 'Reasoning', 'Find the next number: 2, 5, 10, 17, ?', '26', '24', '25', '28', 'Differences are +3, +5, +7, +9 → 17+9 = 26.'],
        ['Alphabet & Coding-Decoding', 'वर्णमाला और कोडिंग', 'A=1..Z=26 letter positions & shifts.', 'Reverse: Z=1..A=26', 'Write letter indices quickly for shift puzzles.', 'Reasoning', 'If CAT = DBU, then DOG = ?', 'EPH', 'EPG', 'FPH', 'CNF', 'Each letter shifts +1.'],
        ['Analogy & Classification', 'सादृश्यता और वर्गीकरण', 'Find matching relationships & odd-one-out.', 'A : B :: C : D', 'State the exact bond before checking choices.', 'Reasoning', 'Doctor : Hospital :: Teacher : ?', 'School', 'Bank', 'Market', 'Station', 'Primary workplace relation.'],
        ['Direction Sense', 'दिशा ज्ञान', 'N-E-S-W compass turns & shortest paths.', 'Right turn clockwise 90°', 'Draw a quick cross diagram.', 'Reasoning', 'Facing North, you turn right twice. Now you face:', 'South', 'East', 'West', 'North', 'North → East → South.'],
        ['Blood Relations', 'रक्त संबंध', 'Family trees & generation levels.', 'Parents (+1), Siblings (0), Kids (−1)', 'Sketch quick arrows instead of solving mentally.', 'Reasoning', 'Your mother’s brother is your:', 'Maternal uncle', 'Cousin', 'Grandfather', 'Nephew', 'Direct maternal relation.'],
        ['Mirror & Water Images', 'दर्पण और जल प्रतिबिंब', 'Left-right flip vs top-bottom flip.', 'Mirror: L↔R | Water: T↔B', 'Symmetric letters (A, H, O, T) stay unchanged.', 'Visual IQ', 'In a plane mirror, LEFT appears as:', 'RIGHT', 'TOP', 'BOTTOM', 'Same side', 'Lateral inversion swaps left and right.']
      ]
    },

    // ── CLASS 7 ──────────────────────────────────────────────────────────────
    c7: {
      maths: [
        ['Integers', 'पूर्णांक', 'Multiplication/division sign rules & properties.', '(−a) × (−b) = +ab', 'Odd count of negative factors → negative product.', 'Arithmetic', 'Evaluate: (−6) × (−7)', '42', '−42', '13', '−13', 'Negative × Negative = Positive.'],
        ['Fractions and Decimals', 'भिन्न एवं दशमलव', 'Multiplication/division of fractions & decimals.', '(a/b) ÷ (c/d) = (a/b) × (d/c)', 'Multiply by reciprocal to divide fractions.', 'Fractions', 'Evaluate: (2/3) ÷ (4/9)', '3/2', '8/27', '2/3', '6/4', '(2/3)×(9/4) = 18/12 = 3/2.'],
        ['Data Handling', 'आँकड़ों का प्रबंधन', 'Mean, median, mode & bar graphs.', 'Mean = Sum / Count', 'Sort data before finding median.', 'Statistics', 'Mean of 2, 4, 6, 8 is:', '5', '4', '6', '20', '(2+4+6+8)/4 = 20/4 = 5.'],
        ['Simple Equations', 'सरल समीकरण', 'Transposing terms & balancing LHS/RHS.', 'ax + b = c ⇒ x = (c − b)/a', 'Cross-sign flips when transposing.', 'Algebra', 'Solve: 3x − 4 = 11', '5', '7/3', '15', '3', '3x = 15 ⇒ x = 5.'],
        ['Lines and Angles', 'रेखा एवं कोण', 'Complementary, supplementary, linear pair & transversals.', 'Comp = 90°  |  Supp = 180°', 'Vertically opposite angles are always equal.', 'Geometry', 'Supplement of 110° is:', '70°', '20°', '90°', '180°', '180° − 110° = 70°.'],
        ['The Triangle and Its Properties', 'त्रिभुज और उसके गुण', 'Angle sum, exterior angle & Pythagoras theorem.', 'c² = a² + b²', 'Sum of any two sides > third side.', 'Geometry', 'If two angles of a triangle are 50° and 60°, the third is:', '70°', '80°', '60°', '110°', '180° − 110° = 70°.'],
        ['Comparing Quantities', 'राशियों की तुलना', 'Percentages, profit/loss & simple interest.', 'SI = (P × R × T) / 100', 'Profit % is always on Cost Price (CP).', 'Commercial', 'Simple interest on ₹1000 at 5% for 2 years:', '₹100', '₹50', '₹200', '₹1100', '(1000 × 5 × 2)/100 = 100.'],
        ['Rational Numbers', 'परिमेय संख्याएँ', 'p/q form (q ≠ 0), standard form & operations.', 'a/b + c/d = (ad + bc)/bd', 'Infinite rationals lie between any two rationals.', 'Number System', 'Standard form of −12/18 is:', '−2/3', '2/3', '−6/9', '−3/2', 'Divide by HCF 6.'],
        ['Perimeter and Area', 'परिमाप और क्षेत्रफल', 'Parallelogram, triangle & circle area/circumference.', 'Circle C = 2πr  |  Area = πr²', 'Triangle area = ½ × base × height.', 'Mensuration', 'Circumference of a circle of radius 7 cm (π = 22/7):', '44 cm', '154 cm', '22 cm', '14 cm', '2 × (22/7) × 7 = 44 cm.'],
        ['Algebraic Expressions', 'बीजीय व्यंजक', 'Terms, coefficients, like/unlike terms & degree.', 'Add/subtract ONLY like terms', 'Coefficient includes the sign before the variable.', 'Algebra', 'Sum of 3x + 2y and 5x − y is:', '8x + y', '8x − y', '8xy', '2x + 3y', 'Combine 3x+5x and 2y−y.'],
        ['Exponents and Powers', 'घातांक और घात', 'Laws of exponents & scientific standard form.', 'aᵐ × aⁿ = aᵐ⁺ⁿ  |  a⁰ = 1', 'Keep base identical when adding powers.', 'Exponents', 'Evaluate: 2³ × 2²', '32', '16', '64', '10', '2⁵ = 32.'],
        ['Symmetry', 'सममिति', 'Line symmetry & rotational symmetry order.', 'Equilateral triangle → order 3', 'A circle has infinite lines of symmetry.', 'Geometry', 'How many lines of symmetry does a square have?', '4', '2', '1', '8', '2 midlines + 2 diagonals.'],
        ['Visualising Solid Shapes', 'ठोस आकारों का चित्रण', 'Faces, edges, vertices & nets of 3D solids.', 'Euler: F + V − E = 2', 'Oblique & isometric sketches represent 3D.', 'Geometry', 'A cube has how many edges?', '12', '8', '6', '10', 'F=6, V=8, E=12.']
      ],
      science: [
        ['Nutrition in Plants', 'पादपों में पोषण', 'Photosynthesis, stomata, parasites & saprotrophs.', '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 'Cuscuta is a parasitic plant.', 'Biology', 'Tiny pores on leaf surface are:', 'Stomata', 'Xylem', 'Root hairs', 'Anthers', 'Guard cells regulate stomata.'],
        ['Nutrition in Animals', 'प्राणियों में पोषण', 'Human digestive tract, enzymes, villi & ruminants.', 'Small intestine → nutrient absorption', 'Villi increase surface area dramatically.', 'Biology', 'Where is bile juice produced?', 'Liver', 'Stomach', 'Pancreas', 'Heart', 'Liver produces bile; gall bladder stores it.'],
        ['Heat', 'ऊष्मा', 'Thermometers, conduction, convection & radiation.', '°C / 5 = (°F − 32) / 9', 'Radiation needs no medium.', 'Physics', 'Heat from the Sun reaches Earth by:', 'Radiation', 'Conduction', 'Convection', 'Evaporation', 'Travels through vacuum.'],
        ['Acids, Bases and Salts', 'अम्ल, क्षारक और लवण', 'Litmus, turmeric, phenolphthalein & neutralisation.', 'Acid + Base → Salt + Water', 'Blue litmus turns red in acids.', 'Chemistry', 'Acids turn blue litmus paper:', 'Red', 'Blue', 'Green', 'Colorless', 'Classic acid indicator test.'],
        ['Physical and Chemical Changes', 'भौतिक एवं रासायनिक परिवर्तन', 'Reversible vs new substance, rusting & crystallisation.', 'Fe + O₂ + H₂O → Rust (Fe₂O₃·xH₂O)', 'Galvanisation coats iron with zinc.', 'Chemistry', 'Burning of wood is a:', 'Chemical change', 'Physical change', 'Reversible change', 'Temporary state change', 'Forms new substances (ash, CO₂).'],
        ['Respiration in Organisms', 'जीवों में श्वसन', 'Aerobic vs anaerobic respiration & breathing.', 'Glucose + O₂ → CO₂ + H₂O + Energy', 'Muscle cramps result from lactic acid.', 'Biology', 'Anaerobic respiration in yeast produces:', 'Alcohol & CO₂', 'Only oxygen', 'Starch', 'Proteins', 'Used in baking and brewing.'],
        ['Transportation in Animals & Plants', 'जंतुओं और पादप में परिवहन', 'Heart, blood vessels, xylem & phloem.', 'Xylem → Water  |  Phloem → Food', 'Arteries carry blood away from heart.', 'Biology', 'Which tissue transports water in plants?', 'Xylem', 'Phloem', 'Epidermis', 'Pith', 'Remember Xylem = Jal (water).'],
        ['Reproduction in Plants', 'पादप में जनन', 'Asexual budding/fragmentation, pollination & seeds.', 'Pollination → Fertilisation → Fruit/Seed', 'Ovary develops into fruit; ovule into seed.', 'Biology', 'Which part turns into a fruit after fertilisation?', 'Ovary', 'Petal', 'Sepal', 'Filament', 'Ovules become seeds inside the fruit.'],
        ['Motion and Time', 'गति एवं समय', 'Speed, uniform motion, pendulum & distance-time graph.', 'Speed = Distance / Time', 'SI unit of speed is m/s.', 'Physics', 'A car covers 120 km in 2 hours. Its speed is:', '60 km/h', '240 km/h', '30 km/h', '122 km/h', '120 ÷ 2 = 60 km/h.'],
        ['Electric Current and Its Effects', 'विद्युत धारा और इसके प्रभाव', 'Heating effect, fuses, MCB & electromagnets.', 'Higher current → more heat in coil', 'Fuse wire has low melting point.', 'Physics', 'An electromagnet works on which effect of current?', 'Magnetic effect', 'Heating effect', 'Chemical effect', 'Optical effect', 'Soft iron coil magnetizes when current flows.'],
        ['Light', 'प्रकाश', 'Plane/spherical mirrors, convex/concave lenses & prism.', 'VIBGYOR (7 spectrum colours)', 'Convex lens converges light; concave diverges.', 'Physics', 'White light splits into 7 colours using a:', 'Prism', 'Plane mirror', 'Coin', 'Block of wood', 'Dispersion separates wavelengths.'],
        ['Forests: Our Lifeline', 'वन: हमारी जीवन रेखा', 'Canopy, food chains, decomposers & soil conservation.', 'Producers → Consumers → Decomposers', 'Forests act as green lungs purifying air.', 'Biology', 'Which organisms convert dead matter into humus?', 'Decomposers', 'Herbivores', 'Carnivores', 'Clouds', 'Fungi and bacteria recycle nutrients.'],
        ['Wastewater Story', 'अपशिष्ट जल की कहानी', 'Sewage treatment (WWTP), bar screens & sludge.', 'Grit → Sedimentation → Aeration → Disinfection', 'Never pour cooking oil down kitchen drains.', 'Chemistry', 'Biogas is produced from:', 'Anaerobic digestion of sludge', 'Clear rainwater', 'Plastic bags', 'Sand filters', 'Clean renewable fuel byproduct.']
      ],
      sst: [
        ['Tracing Changes Through a Thousand Years', 'हज़ार वर्षों के दौरान परिवर्तन', 'Medieval sources, cartography & historians.', '700–1750 CE = Medieval India', 'New crops, paper & Persian wheel transformed society.', 'History', 'A person who draws maps is a:', 'Cartographer', 'Sculptor', 'Calligrapher', 'Geologist', 'From Greek/French root "carte".'],
        ['Kings and Kingdoms', 'राजा और उनके राज्य', 'Cholas, Rashtrakutas, land grants & temples.', 'Chola Bronze & Sabha assemblies', 'Copper plates recorded tax-free land grants.', 'History', 'Who built the Brihadeeswara Temple at Thanjavur?', 'Rajaraja Chola I', 'Akbar', 'Ashoka', 'Harsha', 'Iconic Chola architectural masterpiece.'],
        ['Delhi: 12th to 15th Century', 'दिल्ली: 12वीं से 15वीं शताब्दी', 'Sultanate dynasties, iqta system & administration.', 'Iqtadar = military land governor', 'Five dynasties ruled Delhi Sultanate.', 'History', 'First ruler to build the Qutb Minar base was:', 'Qutb-ud-din Aibak', 'Babur', 'Aurangzeb', 'Sher Shah', 'Later completed by Iltutmish.'],
        ['The Mughals (16th to 17th Century)', 'मुग़ल साम्राज्य', 'Mansabdari, Akbar’s Sulh-i-Kul & revenue.', 'Sulh-i-Kul = universal peace', 'Zabt system measured crop yields for fair tax.', 'History', 'Who founded the Mughal Empire in 1526?', 'Babur', 'Akbar', 'Humayun', 'Shah Jahan', 'Victory in the First Battle of Panipat.'],
        ['Environment', 'पर्यावरण', 'Natural, human-made & ecosystem balance.', 'Lithosphere + Hydrosphere + Atmosphere = Biosphere', 'Ecosystem links living & non-living surroundings.', 'Geography', 'Narrow life-supporting zone of Earth is:', 'Biosphere', 'Lithosphere', 'Stratosphere', 'Core', 'Where land, air & water interact.'],
        ['Inside Our Earth', 'हमारी पृथ्वी के अंदर', 'Crust, mantle, core & rock cycle.', 'Igneous → Sedimentary → Metamorphic', 'SIAL (continental crust), SIMA (oceanic crust).', 'Geography', 'Molten rock inside the Earth is called:', 'Magma', 'Lava', 'Granite', 'Limestone', 'Called lava once it reaches surface.'],
        ['Air', 'वायु', 'Atmosphere layers, pressure belts & winds.', 'Troposphere → Stratosphere → Mesosphere', 'Ozone layer sits in the stratosphere.', 'Geography', 'Weather phenomena occur in which layer?', 'Troposphere', 'Thermosphere', 'Exosphere', 'Stratosphere', 'Lowest, densest atmospheric layer.'],
        ['On Equality', 'समानता', 'Constitutional equality & Midday Meal scheme.', 'Article 15 prohibits discrimination', 'All citizens stand equal before the law.', 'Civics', 'Which scheme improved school attendance & nutrition?', 'Midday Meal Scheme', 'GST', 'Ration Import', 'Toll Tax', 'First started in Tamil Nadu.']
      ],
      english: [
        ['Active & Passive Voice', 'सक्रिय और कर्मवाच्य', 'Converting subject-object roles with be + V₃.', 'Object + be + V₃ + by Subject', 'Only transitive verbs form passive voice.', 'Grammar', 'Passive of "Ravi wrote a letter":', 'A letter was written by Ravi.', 'A letter is write by Ravi.', 'Ravi was wrote a letter.', 'A letter writes Ravi.', 'Simple past passive uses was/were + V₃.'],
        ['Direct & Indirect Speech', 'प्रत्यक्ष और अप्रत्यक्ष कथन', 'Tense backshift & pronoun change rules.', 'said to → told', 'Universal truths stay in present tense.', 'Grammar', 'He said, "I am happy." →', 'He said that he was happy.', 'He said that I am happy.', 'He told me happy.', 'He says he is happy.', 'Backshift "am" → "was".'],
        ['Modals & Conditionals', 'मॉडल्स और शर्त वाक्य', 'Can, could, may, might, must & should.', 'If + Present → will + V₁', '"Must" expresses strong obligation.', 'Grammar', 'You ___ wear a helmet while riding.', 'must', 'might not', 'wouldn’t', 'can’t', 'Mandatory safety obligation.'],
        ['Phrasal Verbs & Idioms', 'मुहावरे और वाक्यांश क्रियाएँ', 'Common school exam expressions & prepositional verbs.', 'look after = take care of', 'Context determines exact figurative meaning.', 'Vocabulary', '"Give up" means:', 'Stop trying / quit', 'Lift upward', 'Donate food', 'Begin early', 'Common idiomatic phrasal verb.']
      ],
      iq: [
        ['Number & Letter Series', 'संख्या और अक्षर श्रृंखला', 'Squares, cubes & alternating skips.', 'n² ± 1 patterns', 'Split alternating terms into odd/even sets.', 'Reasoning', 'Next term: 1, 4, 9, 16, 25, ?', '36', '30', '35', '49', 'Consecutive perfect squares (6² = 36).'],
        ['Coding-Decoding', 'कोडिंग-डिकोडिंग', 'Shift, opposite pairs (A↔Z) & number sums.', 'A+Z = 27', 'Check reversal before arithmetic shift.', 'Reasoning', 'If BAD = 214, then CAB = ?', '312', '321', '123', '231', 'Alphabet position of each letter.'],
        ['Venn Diagrams', 'वेन आरेख', 'Subsets, overlap & disjoint categories.', 'All A are B ⇒ A inside B', 'Check whether groups share common elements.', 'Logic', 'Which fits "Dogs, Pets, Animals"?', 'Overlapping Pets inside Animals', '3 separate circles', 'Dogs outside Animals', 'All identical', 'Every dog is an animal; some are pets.'],
        ['Calendar & Clock Basics', 'कैलेंडर और घड़ी', 'Odd days, leap years & minute-hand angle.', 'Minute hand = 6° / min', 'Leap year is divisible by 4 (centuries by 400).', 'Reasoning', 'How many days are in a leap year?', '366', '365', '364', '360', 'February has 29 days in a leap year.']
      ]
    },

    // ── CLASS 8 ──────────────────────────────────────────────────────────────
    c8: {
      maths: [
        ['Rational Numbers', 'परिमेय संख्याएँ', 'Closure, commutativity, associativity & distributivity.', 'a(b + c) = ab + ac', '0 is additive identity; 1 is multiplicative identity.', 'Number System', 'Multiplicative inverse of −5/8 is:', '−8/5', '8/5', '5/8', '1', 'Product of a number and its reciprocal is 1.'],
        ['Linear Equations in One Variable', 'एक चर वाले रैखिक समीकरण', 'Reducing equations to linear form & word problems.', 'ax + b = cx + d', 'Group variable terms on one side.', 'Algebra', 'Solve: 2x − 3 = x + 2', '5', '−1', '1', '−5', '2x − x = 2 + 3 ⇒ x = 5.'],
        ['Understanding Quadrilaterals', 'चतुर्भुजों को समझना', 'Angle sums of polygons, parallelograms, rhombus & kite.', 'Interior sum = (n − 2) × 180°', 'Exterior angle sum of ANY polygon is 360°.', 'Geometry', 'Each exterior angle of a regular hexagon is:', '60°', '120°', '90°', '45°', '360° ÷ 6 = 60°.'],
        ['Data Handling', 'आँकड़ों का प्रबंधन', 'Pie charts, histograms & basic probability.', 'P(E) = Favourable / Total', 'Central angle = (Value/Total) × 360°.', 'Statistics', 'Probability of getting a head on one fair coin toss:', '1/2', '1', '1/4', '0', '1 favourable out of 2 outcomes.'],
        ['Squares and Square Roots', 'वर्ग और वर्गमूल', 'Pythagorean triplets & prime factor square roots.', '2m, m² − 1, m² + 1', 'Numbers ending in 2, 3, 7, 8 are never perfect squares.', 'Arithmetic', 'Square root of 196 is:', '14', '16', '12', '13', '14 × 14 = 196.'],
        ['Cubes and Cube Roots', 'घन और घनमूल', 'Hardy–Ramanujan number & prime triplet grouping.', '∛(a × b) = ∛a × ∛b', '1729 is the smallest sum of two cubes in two ways.', 'Arithmetic', 'Cube root of 125 is:', '5', '25', '15', '3', '5³ = 125.'],
        ['Comparing Quantities', 'राशियों की तुलना', 'Discount, GST & compound interest.', 'A = P(1 + R/100)ⁿ', 'CI = Amount − Principal.', 'Commercial', 'A ₹500 item at 20% discount sells for:', '₹400', '₹480', '₹420', '₹300', 'Discount = ₹100; SP = ₹400.'],
        ['Algebraic Expressions and Identities', 'बीजीय व्यंजक एवं सर्वसमिकाएँ', 'Multiplying polynomials & standard identities.', '(a + b)² = a² + 2ab + b²', 'Use (a+b)(a−b) = a² − b² for fast products.', 'Algebra', 'Evaluate 102 × 98 using identity:', '9996', '9998', '10004', '9896', '(100+2)(100−2) = 10000 − 4.'],
        ['Mensuration', 'क्षेत्रमिति', 'Trapezium, cube, cuboid & cylinder surface/volume.', 'Cylinder V = πr²h', 'Trapezium Area = ½(a + b)h.', 'Mensuration', 'Volume of a cube of side 4 cm:', '64 cm³', '16 cm³', '48 cm³', '96 cm³', '4³ = 64 cm³.'],
        ['Exponents and Powers', 'घातांक और घात', 'Negative exponents & scientific notation.', 'a⁻ⁿ = 1 / aⁿ', 'Keep 1 ≤ mantissa < 10 in standard form.', 'Exponents', 'Value of 5⁰ + 3⁻¹ × 3 is:', '2', '1', '4', '0', '1 + 1 = 2.'],
        ['Direct and Inverse Proportions', 'सीधा और प्रतिलोम समानुपात', 'x/y = k (direct) vs x·y = k (inverse).', 'x₁y₁ = x₂y₂ (inverse)', 'More workers take less time (inverse).', 'Ratio', 'If 4 pipes fill a tank in 6 hrs, 8 pipes take:', '3 hrs', '12 hrs', '4 hrs', '2 hrs', '4×6 = 8×t ⇒ t = 3 hrs.'],
        ['Factorisation', 'गुणनखंडन', 'Common factors, grouping & splitting middle term.', 'a² − b² = (a − b)(a + b)', 'Always factor out common HCF first.', 'Algebra', 'Factorise: x² − 9', '(x − 3)(x + 3)', '(x − 3)²', '(x + 9)(x − 1)', 'x(x − 9)', 'Difference of squares.'],
        ['Introduction to Graphs', 'आलेखों से परिचय', 'Cartesian plane, x/y coordinates & line graphs.', '(x, y): x = abscissa, y = ordinate', 'Point on x-axis has y = 0.', 'Graphs', 'Where does (0, 5) lie?', 'On the y-axis', 'On the x-axis', 'In Quadrant I', 'Origin', 'x = 0 always lies on the y-axis.']
      ],
      science: [
        ['Crop Production and Management', 'फसल उत्पादन एवं प्रबंध', 'Kharif/Rabi crops, irrigation, manure & harvesting.', 'Kharif (rainy)  |  Rabi (winter)', 'Drip irrigation minimizes water wastage.', 'Biology', 'Which is a Kharif crop?', 'Paddy', 'Wheat', 'Gram', 'Mustard', 'Grown during monsoon season.'],
        ['Microorganisms: Friend and Foe', 'सूक्ष्मजीव: मित्र एवं शत्रु', 'Bacteria, fungi, nitrogen fixation & vaccines.', 'Rhizobium fixes N₂ in root nodules', 'Pasteurisation heats milk to 70°C then cools.', 'Biology', 'Which microorganism turns milk into curd?', 'Lactobacillus', 'Yeast', 'Amoeba', 'Virus', 'Converts lactose to lactic acid.'],
        ['Coal and Petroleum', 'कोयला और पेट्रोलियम', 'Fossil fuels, fractional distillation & CNG.', 'Petroleum → Refining → Petrol/Diesel', 'CNG is a cleaner, low-emission fuel.', 'Chemistry', 'Which is an exhaustible natural resource?', 'Coal', 'Sunlight', 'Air', 'Wind', 'Takes millions of years to form.'],
        ['Combustion and Flame', 'दहन और ज्वाला', 'Ignition temperature, flame zones & calorific value.', 'Calorific value unit = kJ/kg', 'Outermost blue zone of flame is hottest.', 'Chemistry', 'Which flame zone is the hottest?', 'Outer non-luminous (blue)', 'Innermost dark', 'Middle yellow', 'Base wick', 'Complete combustion happens here.'],
        ['Conservation of Plants & Animals', 'पौधे एवं जंतुओं का संरक्षण', 'National parks, biosphere reserves & Red Data Book.', 'Endemic species → unique to one area', 'Reforestation restores destroyed forest cover.', 'Biology', 'Record of endangered species is kept in:', 'Red Data Book', 'Green Ledger', 'Atlas', 'Almanac', 'Maintained globally by IUCN.'],
        ['Reproduction in Animals', 'जंतुओं में जनन', 'Internal/external fertilisation & metamorphosis.', 'Zygote → Embryo → Foetus', 'Frogs undergo metamorphosis (tadpole → adult).', 'Biology', 'Fusion of sperm and egg forms a:', 'Zygote', 'Gamete', 'Organ', 'Bud', 'First single diploid cell.'],
        ['Reaching the Age of Adolescence', 'किशोरावस्था की ओर', 'Puberty, hormones, pituitary gland & X/Y chromosomes.', 'XX = Female  |  XY = Male', 'Pituitary acts as the master endocrine gland.', 'Biology', 'Insulin hormone is secreted by:', 'Pancreas', 'Thyroid', 'Adrenal', 'Pituitary', 'Regulates blood glucose levels.'],
        ['Force and Pressure', 'बल तथा दाब', 'Contact/non-contact forces & pressure definition.', 'Pressure = Force / Area (Pa)', 'Smaller area increases pressure for same force.', 'Physics', 'SI unit of pressure is:', 'Pascal (Pa)', 'Newton (N)', 'Joule (J)', 'Watt (W)', '1 Pa = 1 N/m².'],
        ['Friction', 'घर्षण', 'Static, sliding, rolling friction & lubricants.', 'Static > Sliding > Rolling', 'Ball bearings convert sliding to rolling friction.', 'Physics', 'Which type of friction is smallest?', 'Rolling friction', 'Static friction', 'Sliding friction', 'Air drag (rocket)', 'Wheels drastically reduce contact resistance.'],
        ['Sound', 'ध्वनि', 'Amplitude, frequency, loudness & pitch.', 'Frequency f = 1/T (Hz)', 'Human audible range: 20 Hz to 20,000 Hz.', 'Physics', 'Pitch of a sound depends on its:', 'Frequency', 'Amplitude', 'Color', 'Speed only', 'Higher frequency = shriller pitch.'],
        ['Chemical Effects of Electric Current', 'विद्युत धारा के रासायनिक प्रभाव', 'Electrolytes, LED testers & electroplating.', 'Electroplating coats metal via DC', 'Chromium plating prevents rusting & scratches.', 'Chemistry', 'Coating a metal using electricity is:', 'Electroplating', 'Galvanising (only)', 'Alloying', 'Filtering', 'Uses an electrolytic cell.'],
        ['Some Natural Phenomena', 'कुछ प्राकृतिक परिघटनाएँ', 'Static charges, lightning conductors & earthquakes.', 'Like charges repel | Unlike attract', 'Richter scale measures earthquake magnitude.', 'Physics', 'Instrument used to detect electric charge:', 'Electroscope', 'Barometer', 'Ammeter', 'Speedometer', 'Gold-leaf strips diverge when charged.'],
        ['Light', 'प्रकाश', 'Laws of reflection, multiple images & human eye.', 'Angle i = Angle r', 'Normal vision uses retina to form real inverted image.', 'Physics', 'Number of images between mirrors at 90°:', '3', '2', '4', '1', '(360/90) − 1 = 3.']
      ],
      sst: [
        ['How, When and Where', 'कैसे, कब और कहाँ', 'Colonial archives, surveys & periodisation.', 'Official British records & Census', 'Read colonial sources critically for bias.', 'History', 'First Governor-General of India was:', 'Warren Hastings', 'Lord Dalhousie', 'Lord Curzon', 'Clive', 'Appointed in 1773.'],
        ['From Trade to Territory', 'व्यापार से साम्राज्य तक', 'East India Company, Plassey, Buxar & Subsidiary Alliance.', '1757 Plassey | 1764 Buxar', 'Doctrine of Lapse annexed heirless states.', 'History', 'The Battle of Plassey was fought in:', '1757', '1857', '1764', '1800', 'Turning point for British control of Bengal.'],
        ['When People Rebel: 1857', 'जब जनता बग़ावत करती है', 'Revolt causes, leaders & Crown takeover (1858).', '1857 → Government of India Act 1858', 'Mangal Pandey, Rani Lakshmibai & Bahadur Shah Zafar.', 'History', 'Who led the 1857 revolt in Jhansi?', 'Rani Lakshmibai', 'Tipu Sultan', 'Shivaji', 'Ashoka', 'Iconic resistance leader.'],
        ['Resources', 'संसाधन', 'Natural, human-made & sustainable development.', 'Reduce • Reuse • Recycle', 'Utility and value make a substance a resource.', 'Geography', 'Resource conservation for future generations is:', 'Sustainable development', 'Urbanisation', 'Deforestation', 'Mining', 'Balances current and future needs.'],
        ['Agriculture', 'कृषि', 'Subsistence, commercial farming & major crops.', 'Primary → Secondary → Tertiary', 'Rice needs high temperature, humidity & rainfall.', 'Geography', 'Which fibre is known as "Golden Fibre"?', 'Jute', 'Cotton', 'Silk', 'Nylon', 'Major crop in eastern India & Bangladesh.'],
        ['The Indian Constitution', 'भारतीय संविधान', 'Fundamental Rights, secularism & federalism.', '6 Fundamental Rights', 'Separation of powers: Legislature, Executive, Judiciary.', 'Civics', 'Who chaired the Drafting Committee?', 'Dr. B. R. Ambedkar', 'Nehru', 'Gandhi', 'Rajendra Prasad', 'Architect of the Indian Constitution.']
      ],
      english: [
        ['Determiners & Subject-Verb Agreement', 'निर्धारक और कर्ता-क्रिया सहमति', 'Some/any, much/many & singular/plural verbs.', 'Singular sub → singular verb', 'Collective nouns usually take singular verbs.', 'Grammar', 'Neither of the boys ___ absent today.', 'is', 'are', 'were', 'have', '“Neither” is grammatically singular.'],
        ['Clauses & Complex Sentences', 'उपवाक्य और वाक्य प्रकार', 'Independent vs dependent, noun/relative clauses.', 'who / which / that / where', 'Relative clauses add detail to nouns.', 'Grammar', 'The book ___ I borrowed is excellent.', 'which', 'who', 'where', 'whom', 'Use "which/that" for things.'],
        ['Active-Passive & Narration', 'वाच्य और कथन परिवर्तन', 'Mixed tense conversions for exams.', 'has/have + V₃ → has/have been + V₃', 'Check pronoun perspective carefully.', 'Grammar', 'Passive of "They have won the match":', 'The match has been won by them.', 'The match was win.', 'The match is won.', 'Match won them.', 'Present perfect passive uses has/have been + V₃.'],
        ['Formal Letters & Reports', 'औपचारिक पत्र एवं रिपोर्ट', 'Editor letters, school reports & notice format.', 'Boxed Notice + Heading + Date', 'Report uses past tense & neutral tone.', 'Writing', 'A newspaper report is usually written in:', 'Past tense', 'Future tense', 'Imperative', 'First-person slang', 'Describes events already occurred.']
      ],
      iq: [
        ['Algebraic & Number Puzzles', 'संख्या पहेलियाँ', 'Missing numbers in grids & operations.', 'Row sum = Column sum', 'Check multiplication/square rules along rows.', 'Reasoning', 'Complete: 3, 9, 27, 81, ?', '243', '162', '324', '216', 'Powers of 3 (×3 each step).'],
        ['Syllogism Basics', 'न्याय निगमन', 'All, some & no Venn deductions.', 'All A are B ⇒ Some B are A', 'Never assume extra overlap not stated.', 'Logic', 'All pens are books. All books are papers. Conclusion:', 'All pens are papers', 'No pen is paper', 'All papers are pens', 'None', 'Transitive subset chain.'],
        ['Seating Arrangement', 'बैठक व्यवस्था', 'Linear & circular left-right clues.', 'Start from fixed clue first', 'Place absolute ends before relative clues.', 'Reasoning', 'In a line of 7, the middle position is:', '4th', '3rd', '5th', '2nd', '(7+1)/2 = 4th.'],
        ['Speed-Distance Logic', 'चाल-दूरी तर्क', 'Average speed & km/h ↔ m/s conversion.', '1 km/h = 5/18 m/s', '36 km/h = 10 m/s shortcut.', 'Aptitude', 'Convert 72 km/h into m/s:', '20 m/s', '18 m/s', '36 m/s', '15 m/s', '72 × 5/18 = 20 m/s.']
      ]
    },

    // ── CLASS 9 ──────────────────────────────────────────────────────────────
    c9: {
      maths: [
        ['Number Systems', 'संख्या पद्धति', 'Rational/irrational numbers, real line & rationalisation.', '1/(√a − √b) = (√a + √b)/(a − b)', 'Real numbers = Rational ∪ Irrational.', 'Number System', 'Rationalise 1/√2:', '√2 / 2', '2√2', '1/2', '√2', 'Multiply numerator & denominator by √2.'],
        ['Polynomials', 'बहुपद', 'Remainder & factor theorems, algebraic identities.', 'x³ + y³ + z³ − 3xyz = (x+y+z)(x²+y²+z²−xy−yz−xz)', 'If x+y+z = 0 then x³+y³+z³ = 3xyz.', 'Algebra', 'If p(x) = x² − 4, what is p(2)?', '0', '4', '−4', '2', '2² − 4 = 0.'],
        ['Coordinate Geometry', 'निर्देशांक ज्यामिति', 'Quadrants, axes, abscissa & ordinate.', 'Q1 (+,+), Q2 (−,+), Q3 (−,−), Q4 (+,−)', 'Origin is (0, 0).', 'Geometry', 'Which quadrant contains (−3, 4)?', 'Quadrant II', 'Quadrant I', 'Quadrant III', 'Quadrant IV', 'x < 0 and y > 0 lies in Q2.'],
        ['Linear Equations in Two Variables', 'दो चरों वाले रैखिक समीकरण', 'ax + by + c = 0 & straight-line graphs.', 'Infinite solutions for 1 linear equation', 'Every point on the line satisfies the equation.', 'Algebra', 'Write 2x = 5 − 3y in ax + by + c = 0:', '2x + 3y − 5 = 0', '2x − 3y + 5 = 0', '2x + 3y + 5 = 0', 'x + y = 5', 'Move all terms to LHS.'],
        ['Introduction to Euclid’s Geometry', 'यूक्लिड की ज्यामिति का परिचय', 'Axioms, postulates & fifth parallel postulate.', 'Two points determine a unique line', 'Things equal to the same thing are equal to one another.', 'Geometry', 'How many dimensions does a point have?', '0', '1', '2', '3', 'A point has position only, no size.'],
        ['Lines and Angles', 'रेखाएँ और कोण', 'Linear pair, parallel lines & angle sum.', 'Corresponding & alternate interior angles equal', 'Co-interior angles sum to 180°.', 'Geometry', 'If two angles form a linear pair and one is 65°, the other is:', '115°', '25°', '90°', '125°', '180° − 65° = 115°.'],
        ['Triangles', 'त्रिभुज', 'SAS, ASA, AAS, SSS & RHS congruence criteria.', 'CPCT (Corresponding Parts)', 'Angles opposite equal sides are equal.', 'Geometry', 'Which is NOT a triangle congruence rule?', 'SSA / AAA', 'SAS', 'SSS', 'RHS', 'AAA proves similarity, not congruence.'],
        ['Quadrilaterals', 'चतुर्भुज', 'Parallelogram properties & Mid-point Theorem.', 'Line joining midpoints ∥ 3rd side & = ½', 'Diagonals of a rhombus bisect at 90°.', 'Geometry', 'Diagonals of a rectangle are always:', 'Equal in length', 'Perpendicular', 'Unequal', 'Parallel', 'Rectangle diagonals are equal and bisect each other.'],
        ['Circles', 'वृत्त', 'Equal chords, perpendicular bisector & cyclic quadrilaterals.', 'Angle at centre = 2 × angle at circumference', 'Opposite angles of cyclic quad sum to 180°.', 'Geometry', 'Angle in a semicircle is always:', '90°', '180°', '60°', '45°', 'Half of straight angle 180°.'],
        ['Heron’s Formula', 'हीरोन का सूत्र', 'Triangle area from 3 side lengths.', 'A = √[s(s−a)(s−b)(s−c)]  |  s = (a+b+c)/2', 'Ideal when height is unknown.', 'Mensuration', 'Semi-perimeter of triangle with sides 3, 4, 5:', '6', '12', '3', '5', '(3+4+5)/2 = 6.'],
        ['Surface Areas and Volumes', 'पृष्ठीय क्षेत्रफल और आयतन', 'Cone, sphere & hemisphere formulas.', 'Sphere V = (4/3)πr³  |  Cone V = (1/3)πr²h', 'Cone slant height l = √(r² + h²).', 'Mensuration', 'Curved surface area of a sphere of radius r:', '4πr²', '2πr²', 'πr²', '(4/3)πr³', 'Sphere total/curved surface area is 4πr².'],
        ['Statistics', 'सांख्यिकी', 'Bar graphs, histograms & frequency polygons.', 'Class mark = (Lower + Upper) / 2', 'Histogram bars touch continuously without gaps.', 'Statistics', 'Class mark of interval 20–30 is:', '25', '10', '20', '30', '(20+30)/2 = 25.']
      ],
      science: [
        ['Matter in Our Surroundings', 'हमारे आसपास के पदार्थ', 'States of matter, latent heat & evaporation.', 'K = °C + 273.15', 'Evaporation causes cooling.', 'chemistry', 'Convert 27°C into Kelvin:', '300 K', '246 K', '273 K', '327 K', '27 + 273 = 300 K.'],
        ['Is Matter Around Us Pure?', 'क्या हमारे आसपास के पदार्थ शुद्ध हैं', 'Solutions, suspensions, colloids & concentration.', 'Mass % = (Solute / Solution) × 100', 'Colloids show the Tyndall effect.', 'chemistry', 'Scattering of light by colloid particles is:', 'Tyndall effect', 'Doppler effect', 'Ohm’s law', 'Brownian stop', 'Visible in foggy air / milk.'],
        ['Atoms and Molecules', 'परमाणु एवं अणु', 'Dalton’s theory, laws of chemical combination & mole.', 'Conservation of mass  |  Constant proportions', 'Formula unit matches criss-cross valency.', 'chemistry', 'Chemical formula of aluminium oxide is:', 'Al₂O₃', 'AlO', 'Al₃O₂', 'AlO₃', 'Al³⁺ and O²⁻ criss-cross.'],
        ['Structure of the Atom', 'परमाणु की संरचना', 'Thomson, Rutherford, Bohr models & valency.', 'Shell capacity = 2n²', 'Atomic number Z = protons; Mass A = p + n.', 'chemistry', 'Maximum electrons in M shell (n = 3):', '18', '8', '32', '2', '2(3²) = 18.'],
        ['The Fundamental Unit of Life', 'जीवन की मौलिक इकाई', 'Cell organelles, osmosis & mitosis/meiosis intro.', 'Mitochondria → ATP powerhouse', 'Plant cells have rigid cellulose cell wall.', 'biology', 'Which organelle is the powerhouse of the cell?', 'Mitochondria', 'Ribosome', 'Lysosome', 'Golgi body', 'Synthesizes ATP energy.'],
        ['Tissues', 'ऊतक', 'Meristematic/permanent plant tissues & animal tissues.', 'Xylem (water) | Phloem (food)', 'Ligaments join bone-to-bone; tendons join muscle-to-bone.', 'biology', 'Tissue joining muscle to bone is:', 'Tendon', 'Ligament', 'Cartilage', 'Areolar', 'Strong fibrous connective tissue.'],
        ['Motion', 'गति', 'Distance/displacement, velocity & equations of motion.', 'v = u + at  |  s = ut + ½at²  |  v² − u² = 2as', 'Slope of v–t graph gives acceleration.', 'physics', 'Area under a velocity–time graph gives:', 'Displacement', 'Acceleration', 'Force', 'Mass', 'Distance/displacement covered.'],
        ['Force and Laws of Motion', 'बल तथा गति के नियम', 'Inertia, momentum & Newton’s 3 laws.', 'F = m × a   |   p = m × v', 'Action and reaction act on DIFFERENT bodies.', 'physics', 'SI unit of force is:', 'Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)', '1 N = 1 kg·m/s².'],
        ['Gravitation', 'गुरुत्वाकर्षण', 'Universal law, g, free fall & buoyancy.', 'F = G m₁m₂ / r²   |   W = mg', 'Mass is constant; weight varies with g.', 'physics', 'Value of g on Earth’s surface is about:', '9.8 m/s²', '6.67 m/s²', '1.6 m/s²', '100 m/s²', 'Moon’s g is roughly 1/6 of Earth’s.'],
        ['Work and Energy', 'कार्य तथा ऊर्जा', 'Work, kinetic/potential energy & power.', 'KE = ½mv²   |   PE = mgh   |   P = W/t', 'Energy is always conserved in closed systems.', 'physics', 'SI unit of work and energy is:', 'Joule (J)', 'Newton (N)', 'Watt (W)', 'Volt (V)', '1 J = 1 N·m.'],
        ['Sound', 'ध्वनि', 'Longitudinal waves, echo & SONAR.', 'v = ν × λ', 'Minimum distance for clear echo in air ≈ 17.2 m.', 'physics', 'Sound waves in air are:', 'Longitudinal mechanical', 'Transverse EM', 'Only static', 'Vacuum waves', 'Require a material medium.'],
        ['Improvement in Food Resources', 'खाद्य संसाधनों में सुधार', 'Crop variety, manure, poultry & fisheries.', 'Hybridisation improves yield & disease resistance', 'Green manure enriches soil nitrogen.', 'biology', 'Growing two crops simultaneously in definite row pattern:', 'Intercropping', 'Crop rotation', 'Weeding', 'Irrigation', 'Reduces pest spread & maximizes yield.']
      ],
      sst: [
        ['The French Revolution', 'फ़्रांसीसी क्रांति', '1789 Bastille, Estates General & Rights of Man.', 'Liberty • Equality • Fraternity', 'Third Estate bore the entire tax burden.', 'History', 'Storming of the Bastille occurred on:', '14 July 1789', '15 August 1947', '4 July 1776', '26 January 1950', 'Sparked the French Revolution.'],
        ['Socialism in Europe & Russian Revolution', 'रूसी क्रांति', '1917 Bolshevik Revolution & Lenin.', 'Peace, Land and Bread', 'Ended Tsarist autocracy in Russia.', 'History', 'Who led the Bolshevik Party in 1917?', 'Vladimir Lenin', 'Hitler', 'Napoleon', 'Bismarck', 'Spearheaded October Revolution.'],
        ['Nazism and the Rise of Hitler', 'नात्सीवाद और हिटलर का उदय', 'Weimar Republic, Treaty of Versailles & WWII.', 'Treaty of Versailles (1919)', 'Economic crisis fueled extreme nationalism.', 'History', 'German parliament is called the:', 'Reichstag', 'Duma', 'Congress', 'Lok Sabha', 'Weimar Republic legislature.'],
        ['India — Size and Location', 'भारत — आकार और स्थिति', 'Latitudes, Tropic of Cancer & IST meridian.', '8°4′N–37°6′N  |  82°30′E IST', 'Tropic of Cancer passes through 8 Indian states.', 'Geography', 'Standard Meridian of India passes near:', 'Mirzapur (82°30′E)', 'Mumbai', 'Chennai', 'Shimla', 'Sets IST = GMT + 5:30.'],
        ['Physical Features of India', 'भारत का भौतिक स्वरूप', 'Himalayas, Northern Plains, Plateau & Islands.', 'Himadri • Himachal • Shiwaliks', 'Deccan Plateau is ancient volcanic rock.', 'Geography', 'Highest peak of the Himalayas in India (Sikkim):', 'Kanchenjunga', 'Aravalli', 'Anai Mudi', 'Dodabetta', '8586 m tall peak.'],
        ['Constitutional Design', 'संविधान निर्माण', 'Making of Indian Constitution & Preamble values.', 'Sovereign, Socialist, Secular, Democratic, Republic', 'Adopted 26 Nov 1949; enforced 26 Jan 1950.', 'Civics', 'Indian Constitution came into force on:', '26 January 1950', '15 August 1947', '26 November 1949', '2 October 1950', 'Celebrated as Republic Day.'],
        ['The Story of Village Palampur', 'पालमपुर गाँव की कहानी', 'Four factors of production & multiple cropping.', 'Land + Labour + Capital + Enterprise', 'Human capital combines the other 3 factors.', 'Economics', 'Which is a fixed capital item?', 'Machinery / tractor', 'Seeds', 'Cash in hand', 'Raw yarn', 'Used over multiple production cycles.']
      ],
      english: [
        ['Tenses & Modals Mastery', 'काल और मॉडल्स', 'Perfect & perfect continuous forms for boards.', 'had + V₃ before V₂ (past perfect)', 'Match sequence of tenses in complex clauses.', 'Grammar', 'By the time we arrived, the train ___ .', 'had left', 'leaves', 'has leave', 'leaving', 'Earlier past action uses had + V₃.'],
        ['Reported Speech', 'अप्रत्यक्ष कथन', 'Statements, commands & WH-questions.', 'this → that | today → that day', 'Keep question wordorder assertive in indirect.', 'Grammar', 'She asked me where I ___ .', 'lived', 'did live', 'am living (past)', 'live (past)', 'No inverted auxiliary after wh-word.'],
        ['Subject-Verb Concord', 'कर्ता-क्रिया अन्विति', 'Either/or, each/every & fractional nouns.', 'Each/Every → singular verb', 'With "either…or", verb agrees with nearest subject.', 'Grammar', 'Every student ___ submitted the assignment.', 'has', 'have', 'are', 'were', '"Every" always takes a singular verb.'],
        ['Analytical Paragraph & Diary', 'विश्लेषणात्मक अनुच्छेद', 'Summarizing charts/data accurately & concisely.', 'Trend → Comparison → Summary', 'Use objective verbs (indicates, rises, declines).', 'Writing', 'Analytical paragraphs should avoid:', 'Personal unsupported opinions', 'Exact numbers', 'Comparisons', 'Clear topic sentence', 'Stick strictly to data shown.']
      ],
      iq: [
        ['Series & Missing Terms', 'श्रृंखला एवं लुप्त पद', 'Quadratic differences & prime series.', 'Check 2nd-level differences', 'Common test pattern in NTSE & Olympiads.', 'Reasoning', 'Next term: 2, 6, 12, 20, 30, ?', '42', '40', '44', '36', 'n(n+1): 6×7 = 42.'],
        ['Blood Relations & Directions', 'रक्त संबंध और दिशा', 'Multi-step family & Pythagoras shortest distance.', 'd = √(x² + y²)', '3-4-5 triangle appears often.', 'Reasoning', 'Walk 3 km North, then 4 km East. Distance from start:', '5 km', '7 km', '6 km', '1 km', '√(3² + 4²) = 5 km.'],
        ['Syllogism & Logical Deductions', 'न्याय निगमन', 'Possibility cases & complementary either-or.', 'Draw minimum overlap Venn diagram', 'Only what holds in ALL valid diagrams is certain.', 'Logic', 'Some cats are dogs. All dogs are pets. Definite:', 'Some cats are pets', 'All cats are pets', 'No cat is pet', 'None', 'Overlap transfers into pets circle.'],
        ['Clocks & Angles', 'घड़ी के कोण', 'Angle between hour & minute hands.', 'θ = |30H − 5.5M|', 'At 3:00 and 9:00 angle is 90°.', 'Reasoning', 'Angle between hands at 3:00:', '90°', '60°', '120°', '45°', '|30(3) − 0| = 90°.']
      ]
    },

    // ── CLASS 10 (COMPLETE 14 MATHS + 13 SCIENCE + 14 SST) ───────────────────
    c10: {
      maths: [
        ['Real Numbers', 'वास्तविक संख्याएँ', 'Fundamental Theorem of Arithmetic, HCF/LCM & irrationality proofs.', 'HCF(a, b) × LCM(a, b) = a × b', 'Reduced p/q terminates iff q = 2ⁿ5ᵐ.', 'Number System', 'If HCF(306, 657) = 9, find LCM(306, 657).', '22338', '21338', '19458', '23338', 'LCM = (306×657)/9 = 22338.'],
        ['Polynomials', 'बहुपद', 'Zeroes of polynomial, parabola intercepts & coefficient relations.', 'α + β = −b/a  |  αβ = c/a', 'Degree n polynomial has at most n real zeroes.', 'Algebra', 'Find sum of zeroes of 2x² − 7x + 3.', '7/2', '−7/2', '3/2', '7', '−(−7)/2 = 7/2.'],
        ['Pair of Linear Equations in Two Variables', 'दो चर वाले रैखिक समीकरण युग्म', 'Consistency conditions, substitution & elimination methods.', 'a₁/a₂ ≠ b₁/b₂ (Unique)  |  a₁/a₂ = b₁/b₂ ≠ c₁/c₂ (Parallel)', 'Eliminate one variable cleanly by equalizing coefficients.', 'Algebra', 'For parallel lines, how many solutions exist?', 'No solution (0)', 'Unique (1)', 'Infinite', 'Exactly 2', 'Parallel lines never intersect.'],
        ['Quadratic Equations', 'द्विघात समीकरण', 'Factorisation, quadratic formula & discriminant nature of roots.', 'x = (−b ± √(b² − 4ac)) / 2a   |   D = b² − 4ac', 'D > 0 real & distinct; D = 0 equal; D < 0 no real roots.', 'Algebra', 'Nature of roots of 2x² − 4x + 2 = 0:', 'Real and equal', 'No real roots', 'Real and distinct', 'Imaginary', 'D = 16 − 16 = 0 ⇒ real & equal roots.'],
        ['Arithmetic Progressions', 'समांतर श्रेढ़ियाँ (AP)', 'nth term, common difference & sum of first n terms.', 'aₙ = a + (n−1)d   |   Sₙ = (n/2)[2a + (n−1)d]', 'Common difference d = aₖ₊₁ − aₖ.', 'Algebra', '10th term of AP: 2, 7, 12, ... is:', '47', '52', '42', '50', '2 + 9×5 = 47.'],
        ['Triangles', 'त्रिभुज', 'Basic Proportionality Theorem (Thales) & similarity criteria.', 'AD/DB = AE/EC (if DE ∥ BC)', 'Ratio of corresponding sides equals similarity scale.', 'Geometry', 'If DE ∥ BC with AD=2, DB=4, AE=3, find EC:', '6', '4', '9', '1.5', '2/4 = 3/EC ⇒ EC = 6.'],
        ['Coordinate Geometry', 'निर्देशांक ज्यामिति', 'Distance formula, section formula & midpoint.', 'd = √[(x₂−x₁)² + (y₂−y₁)²]', 'Midpoint = ((x₁+x₂)/2, (y₁+y₂)/2).', 'Geometry', 'Distance of (3, 4) from origin (0, 0):', '5', '7', '1', '25', '√(3²+4²) = 5.'],
        ['Introduction to Trigonometry', 'त्रिकोणमिति का परिचय', 'Trig ratios, standard angles (0°–90°) & identities.', 'sin²θ + cos²θ = 1   |   1 + tan²θ = sec²θ', 'sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2.', 'Trigonometry', 'Evaluate sin²30° + cos²30°:', '1', '1/2', '√3/2', '0', 'Identity holds for every angle θ.'],
        ['Some Applications of Trigonometry', 'त्रिकोणमिति के कुछ अनुप्रयोग', 'Angles of elevation/depression & heights-distances.', 'tan θ = Opposite / Adjacent', 'Always sketch the right triangle clearly.', 'Trigonometry', 'A 10 m pole casts a 10 m shadow. Sun elevation angle:', '45°', '30°', '60°', '90°', 'tan θ = 10/10 = 1 ⇒ θ = 45°.'],
        ['Circles', 'वृत्त', 'Tangent perpendicular to radius & two-tangent theorem.', 'PA = PB (external point tangents)', 'Radius ⊥ tangent at point of contact.', 'Geometry', 'How many tangents can be drawn from an external point?', '2', '1', 'Infinite', '0', 'Two equal-length tangents.'],
        ['Areas Related to Circles', 'वृत्तों से संबंधित क्षेत्रफल', 'Sector area, arc length & minor/major segments.', 'Sector Area = (θ/360°) × πr²', 'Arc length = (θ/360°) × 2πr.', 'Mensuration', 'Area of a quadrant of radius 7 cm:', '38.5 cm²', '77 cm²', '154 cm²', '44 cm²', '(1/4) × (22/7) × 49 = 38.5 cm².'],
        ['Surface Areas and Volumes', 'पृष्ठीय क्षेत्रफल और आयतन', 'Combined solids: cylinder + hemisphere, cone + cylinder.', 'Sum external exposed surfaces only', 'Volume adds directly for combined solids.', 'Mensuration', 'Ratio of volumes of cylinder & cone (same r, h):', '3 : 1', '1 : 3', '2 : 1', '1 : 2', 'πr²h : (1/3)πr²h = 3 : 1.'],
        ['Statistics', 'सांख्यिकी', 'Grouped mean, median, mode & empirical relation.', '3 Median = Mode + 2 Mean', 'Modal class has maximum frequency.', 'Statistics', 'If Mean = 20 and Median = 22, find Mode:', '26', '24', '18', '28', 'Mode = 3(22) − 2(20) = 66 − 40 = 26.'],
        ['Probability', 'प्रायिकता', 'Theoretical probability, cards, dice & complementary events.', 'P(E) + P(not E) = 1', '0 ≤ P(E) ≤ 1 always.', 'Probability', 'If P(E) = 0.35, find P(not E):', '0.65', '0.35', '1.35', '0.75', '1 − 0.35 = 0.65.']
      ],
      science: [
        ['Chemical Reactions and Equations', 'रासायनिक अभिक्रियाएँ एवं समीकरण', 'Balancing equations, redox & reaction types.', 'Fe + CuSO₄ → FeSO₄ + Cu', 'Oxidation = gain of O / loss of e⁻.', 'chemistry', 'Which type of reaction is CaO + H₂O → Ca(OH)₂?', 'Combination (exothermic)', 'Decomposition', 'Double displacement', 'Neutralisation', 'Two reactants combine into one product releasing heat.'],
        ['Acids, Bases and Salts', 'अम्ल, क्षारक एवं लवण', 'pH scale, chlor-alkali, bleaching powder & Plaster of Paris.', 'pH = 7 (Neutral)  |  <7 Acid  |  >7 Base', 'Plaster of Paris = CaSO₄·½H₂O.', 'chemistry', 'Chemical formula of baking soda is:', 'NaHCO₃', 'Na₂CO₃', 'NaOH', 'CaOCl₂', 'Sodium hydrogen carbonate.'],
        ['Metals and Non-Metals', 'धातु एवं अधातु', 'Reactivity series, ionic bonds & corrosion.', 'K > Na > Ca > Mg > Al > Zn > Fe', 'Ionic compounds have high melting points.', 'chemistry', 'Which metal is liquid at room temperature?', 'Mercury (Hg)', 'Sodium (Na)', 'Iron (Fe)', 'Aluminium (Al)', 'Only liquid metal at room temperature.'],
        ['Carbon and Its Compounds', 'कार्बन एवं उसके यौगिक', 'Covalent bonds, homologous series, ethanol & soaps.', 'CₙH₂ₙ₊₂ (Alkanes)  |  CₙH₂ₙ (Alkenes)', 'Successive homologues differ by −CH₂− (14 u).', 'chemistry', 'Functional group of alcohols is:', '−OH', '−COOH', '−CHO', '−CO−', 'Hydroxyl group defines alcohols.'],
        ['Life Processes', 'जैव प्रक्रम', 'Nutrition, respiration, double circulation & excretion.', 'Nephron = kidney filtration unit', 'Stomata allow CO₂/O₂ exchange.', 'biology', 'Functional unit of the human kidney is:', 'Nephron', 'Neuron', 'Alveolus', 'Villus', 'Each kidney contains ~1 million nephrons.'],
        ['Control and Coordination', 'नियंत्रण एवं समन्वय', 'Reflex arc, brain parts & plant/animal hormones.', 'Cerebellum → balance & posture', 'Auxin drives phototropic bending in shoots.', 'biology', 'Which brain part maintains posture and balance?', 'Cerebellum', 'Cerebrum', 'Medulla', 'Pons', 'Hindbrain centre for balance.'],
        ['How Do Organisms Reproduce?', 'जीव जनन कैसे करते हैं?', 'Binary fission, budding, flowers & human reproduction.', 'Double fertilisation in flowering plants', 'Pollination precedes fertilisation.', 'biology', 'Budding is commonly seen in:', 'Hydra & Yeast', 'Amoeba', 'Humans', 'Frogs', 'Asexual outgrowth detaches into new organism.'],
        ['Heredity', 'आनुवंशिकता', 'Mendel’s monohybrid/dihybrid crosses & sex determination.', 'Monohybrid F₂: 3:1 (pheno) | 1:2:1 (geno)', 'Father’s X/Y chromosome decides baby’s sex.', 'biology', 'Mendel’s F₂ dihybrid phenotypic ratio is:', '9 : 3 : 3 : 1', '3 : 1', '1 : 2 : 1', '1 : 1', 'Classic independent assortment ratio.'],
        ['Light: Reflection and Refraction', 'प्रकाश — परावर्तन तथा अपवर्तन', 'Mirror/lens formula, sign convention & power.', '1/v + 1/u = 1/f  |  1/v − 1/u = 1/f  |  P = 1/f', 'Convex lens power +, concave lens power −.', 'physics', 'Power of a convex lens of f = +25 cm:', '+4 D', '+0.04 D', '−4 D', '+2.5 D', 'f = 0.25 m ⇒ P = 1/0.25 = +4 D.'],
        ['The Human Eye & Colourful World', 'मानव नेत्र तथा रंगबिरंगा संसार', 'Myopia, hypermetropia, prism dispersion & scattering.', 'Myopia → Concave  |  Hypermetropia → Convex', 'Blue sky is caused by scattering of shorter wavelengths.', 'physics', 'Myopia (short-sightedness) is corrected using:', 'Concave lens', 'Convex lens', 'Plane glass', 'Cylindrical mirror', 'Diverges rays onto retina.'],
        ['Electricity', 'विद्युत', 'Ohm’s law, series/parallel resistors & Joule heating.', 'V = IR   |   P = VI = I²R = V²/R', '1 kWh = 3.6 × 10⁶ J.', 'physics', 'Two 6 Ω resistors in parallel give:', '3 Ω', '12 Ω', '6 Ω', '1.5 Ω', '1/R = 1/6 + 1/6 ⇒ R = 3 Ω.'],
        ['Magnetic Effects of Electric Current', 'विद्युत धारा के चुंबकीय प्रभाव', 'Field lines, solenoid, right-hand thumb rule & domestic circuits.', 'Green = Earth | Red = Live | Black = Neutral', 'Field lines never intersect each other.', 'physics', 'Magnetic field inside a long current-carrying solenoid is:', 'Uniform & parallel', 'Zero', 'Circular around ends', 'Random', 'Constant magnitude & direction.'],
        ['Our Environment', 'हमारा पर्यावरण', '10% energy law, food webs & ozone layer.', '10% Law (Lindeman)', 'CFCs deplete stratospheric ozone (O₃).', 'biology', 'How much energy passes to the next trophic level?', '10%', '50%', '90%', '1%', '90% is lost as heat/life processes.']
      ],
      sst: [
        ['The Rise of Nationalism in Europe', 'यूरोप में राष्ट्रवाद का उदय', 'French Revolution, Unification of Italy & Germany.', 'Bismarck → Germany (1871)', 'Liberal nationalism spread after 1815.', 'History', 'Architect of German unification was:', 'Otto von Bismarck', 'Garibaldi', 'Mazzini', 'Napoleon', 'Blood and Iron policy.'],
        ['Nationalism in India', 'भारत में राष्ट्रवाद', 'Non-Cooperation, Dandi March & Civil Disobedience.', '1920 NCM | 1930 Dandi March | 1942 Quit India', 'Purna Swaraj adopted at Lahore Session (1929).', 'History', 'The Dandi Salt March took place in:', '1930', '1920', '1942', '1919', 'Sparked Civil Disobedience Movement.'],
        ['The Making of a Global World', 'भूमंडलीकृत विश्व का बनना', 'Silk routes, trade networks & Bretton Woods.', 'IMF + World Bank (1944)', 'Silk routes linked Asia, Europe & Africa.', 'History', 'Bretton Woods Conference created:', 'IMF & World Bank', 'UN Security Council', 'NATO', 'WHO', 'Post-WWII financial stability.'],
        ['Print Culture and the Modern World', 'मुद्रण संस्कृति और आधुनिक दुनिया', 'Gutenberg press, vernacular newspapers & reform.', 'Gutenberg (c. 1439)', 'Print fueled literacy and social reform in India.', 'History', 'First printed Bible in Europe was by:', 'Johannes Gutenberg', 'Marco Polo', 'Voltaire', 'Erasmus', 'Movable metal type printing.'],
        ['Resources and Development', 'संसाधन एवं विकास', 'Resource planning, soil types & Agenda 21.', 'Black soil (Regur) → Cotton', 'Alluvial soil dominates Northern Plains.', 'Geography', 'Which soil is ideal for cotton cultivation?', 'Black (Regur) soil', 'Laterite', 'Arid', 'Forest soil', 'Moisture-retentive volcanic soil.'],
        ['Agriculture', 'कृषि', 'Cropping seasons, Green Revolution & millets.', 'Kharif | Rabi | Zaid', 'Wheat is the main Rabi crop.', 'Geography', 'Which is a Rabi crop?', 'Wheat', 'Rice', 'Jowar', 'Cotton', 'Sown in winter, harvested in spring.'],
        ['Power-sharing', 'सत्ता की साझेदारी', 'Belgium vs Sri Lanka & horizontal/vertical sharing.', 'Checks & Balances', 'Power sharing reduces social conflict.', 'Civics', 'Power shared among legislature, executive, judiciary is:', 'Horizontal distribution', 'Vertical distribution', 'Monarchy', 'Coalition', 'All three organs sit at equal level.'],
        ['Federalism', 'संघवाद', 'Union, State & Concurrent lists + Panchayati Raj.', '73rd Amendment → Panchayats', 'Residuary subjects go to the Union.', 'Civics', 'Education falls under which list in India?', 'Concurrent List', 'Union List', 'State List', 'Municipal List', 'Both Centre and States can legislate.'],
        ['Political Parties', 'राजनीतिक दल', 'National/state parties, functions & reforms.', 'ECI grants party symbols', 'Multi-party system represents Indian diversity.', 'Civics', 'Who registers and monitors political parties in India?', 'Election Commission of India', 'Supreme Court', 'RBI', 'CAG', 'Constitutional body under Art. 324.'],
        ['Development', 'विकास', 'Per capita income, HDI & sustainability.', 'PCI = Total Income / Population', 'World Bank uses PCI; UNDP adds health & education.', 'Economics', 'Which agency publishes the Human Development Report?', 'UNDP', 'IMF', 'WTO', 'RBI', 'Combines life expectancy, schooling & income.'],
        ['Sectors of the Indian Economy', 'भारतीय अर्थव्यवस्था के क्षेत्रक', 'Primary, secondary, tertiary & MGNREGA.', 'Organised vs Unorganised', 'Tertiary (service) sector contributes largest GDP share.', 'Economics', 'MGNREGA guarantees how many days of wage work?', '100 days', '50 days', '150 days', '365 days', 'Enacted in 2005 for rural livelihoods.'],
        ['Money and Credit', 'मुद्रा और साख', 'RBI, formal vs informal credit & SHGs.', 'Collateral secures bank loans', 'Formal loans offer fair interest rates.', 'Economics', 'Who issues currency notes in India?', 'Reserve Bank of India (RBI)', 'SBI', 'Finance Ministry', 'SEBI', 'Except ₹1 note/coins.'],
        ['Globalisation & Indian Economy', 'वैश्वीकरण और भारतीय अर्थव्यवस्था', 'MNCs, trade barriers & liberalisation (1991).', 'FDI = Foreign Direct Investment', 'WTO promotes freer global trade.', 'Economics', 'Investment made by an MNC is called:', 'Foreign investment', 'Subsidy', 'Tariff', 'Quota', 'Brings capital and technology.']
      ],
      english: [
        ['Integrated Grammar: Tenses & Modals', 'काल एवं मॉडल्स', 'Editing, gap-filling & board grammar drills.', 'Sub + has/have + been + V-ing', 'Check time markers (since, for, yet, already).', 'Grammar', 'She ___ here since 2021.', 'has been living', 'is lived', 'was live', 'lives (only)', '"Since" requires perfect continuous.'],
        ['Reported Speech (Board PYQs)', 'अप्रत्यक्ष कथन', 'Dialogue to paragraph reporting.', 'said → told / asked / requested', 'Match tense shift with reporting verb.', 'Grammar', 'Riya said, "Will you help me?" →', 'Riya asked if I would help her.', 'Riya asked will I help her.', 'Riya told me help her.', 'Riya said I will help.', 'Yes/no question uses if/whether.'],
        ['Determiners & Subject-Verb Concord', 'निर्धारक और अन्विति', 'Few/a few, little/a little & compound subjects.', 'a few = some positive  |  few = almost none', 'Keep singular agreement for "each/neither".', 'Grammar', 'There is ___ hope left, don’t give up.', 'a little', 'a few', 'many', 'several', 'Hope is uncountable → little/a little.'],
        ['Formal Letter & Analytical Paragraph', 'पत्र एवं विश्लेषणात्मक अनुच्छेद', 'Complaint, inquiry, order & data chart writing.', 'Sender → Date → Receiver → Subject → Body', 'Stick to 100–120 words in board writing.', 'Writing', 'Subject line in a formal letter should be:', 'Short and specific (1 line)', 'A full paragraph', 'Blank', 'Written at the bottom', 'States letter purpose instantly.']
      ],
      iq: [
        ['Number & Alphabet Series', 'संख्या एवं अक्षर श्रृंखला', 'Mixed patterns & Olympiad drills.', 'Check alternating sequences', 'Spot primes, squares & n³−1 quickly.', 'Reasoning', 'Next: 1, 8, 27, 64, ?', '125', '100', '128', '81', '5³ = 125.'],
        ['Coding-Decoding & Analogy', 'कोडिंग और सादृश्यता', 'Pair swaps & matrix encoding.', 'Opposite sum = 27', 'Test direct shift before complex rules.', 'Reasoning', 'If A=1, B=2, then SUM = ?', '53', '45', '50', '54', '19 + 21 + 13 = 53.'],
        ['Syllogism & Data Sufficiency', 'न्याय निगमन', 'Two-statement Venn logic.', 'Check ALL possible cases', 'Never assume inverse of "All A are B".', 'Logic', '"All squares are rectangles." Does it mean all rectangles are squares?', 'No', 'Yes', 'Only big ones', 'Always', 'Subset is one-directional.'],
        ['Clocks, Calendars & Direction', 'घड़ी, कैलेंडर और दिशा', 'Relative angle & shortest displacement.', 'θ = |30H − 5.5M|', 'Use Pythagoras for diagonal distance.', 'Aptitude', 'Angle between hands at 6:00:', '180°', '90°', '120°', '360°', 'Opposite straight line.']
      ]
    },

    // ── CLASS 11 (COMPLETE PCM & PCB NCERT PART 1 + PART 2) ────────────────
    c11: {
      physics: [
        ['Units and Measurements', 'मात्रक और मापन', 'SI units, dimensional analysis & significant figures.', '[F] = [MLT⁻²]  |  [E] = [ML²T⁻²]', 'Check dimensional homogeneity of every formula.', 'Measurements', 'Dimensional formula of work/energy is:', '[ML²T⁻²]', '[MLT⁻²]', '[MLT⁻¹]', '[M⁰LT⁻²]', 'W = F × d = [MLT⁻²][L].'],
        ['Motion in a Straight Line', 'सरल रेखा में गति', 'Kinematics, calculus definitions & free fall.', 'v = u + at  |  s = ut + ½at²  |  v² − u² = 2as', 'Acceleration a = dv/dt.', 'Kinematics', 'A ball dropped from rest falls for 2 s (g=10). Velocity:', '20 m/s', '10 m/s', '40 m/s', '5 m/s', 'v = 0 + 10×2 = 20 m/s.'],
        ['Motion in a Plane', 'समतल में गति', 'Vectors, dot/cross product & projectile motion.', 'R = (u² sin 2θ) / g   |   H = (u² sin²θ) / 2g', 'Maximum range occurs at θ = 45°.', 'Kinematics', 'Projectile range is maximum at launch angle:', '45°', '30°', '60°', '90°', 'sin(2×45°) = sin 90° = 1.'],
        ['Laws of Motion', 'गति के नियम', 'Newton’s laws, friction, banking of roads & impulse.', 'F = dp/dt = ma  |  fₘₐₓ = μₛN', 'Banking angle tan θ = v²/(rg).', 'Mechanics', 'SI unit of impulse is:', 'N·s (or kg·m/s)', 'N/s', 'J/s', 'kg/m', 'Impulse = F·Δt = Δp.'],
        ['Work, Energy and Power', 'कार्य, ऊर्जा और शक्ति', 'Work-energy theorem, conservative forces & collisions.', 'Wₙₑₜ = ΔKE  |  P = F · v', 'Momentum is conserved in ALL isolated collisions.', 'Mechanics', 'In an elastic collision, which is conserved?', 'Both momentum & KE', 'Only KE', 'Only force', 'Neither', 'Zero mechanical energy loss.'],
        ['System of Particles & Rotational Motion', 'कणों के निकाय तथा घूर्णी गति', 'Centre of mass, torque, angular momentum & inertia.', 'τ = r × F = Iα   |   L = Iω', 'Parallel axis: I = Iᶜᵐ + Md².', 'Mechanics', 'Rotational analogue of mass is:', 'Moment of inertia (I)', 'Torque', 'Angular speed', 'Force', 'Measures resistance to angular acceleration.'],
        ['Gravitation', 'गुरुत्वाकर्षण', 'Kepler’s laws, orbital & escape velocity.', 'vₑ = √(2gR) ≈ 11.2 km/s', 'Escape velocity is independent of object mass.', 'Gravitation', 'Escape velocity on Earth is approximately:', '11.2 km/s', '7.9 km/s', '9.8 km/s', '3.0 km/s', '√2 times orbital velocity.'],
        ['Mechanical Properties of Solids', 'ठोसों के यांत्रिक गुण', 'Stress, strain, Hooke’s law & Young’s modulus.', 'Y = Stress / Strain = (FL)/(AΔL)', 'SI unit of Young’s modulus is N/m² (Pa).', 'Properties', 'SI unit of strain is:', 'Dimensionless', 'Newton', 'Pascal', 'Metre', 'Ratio of change in length to original length.'],
        ['Mechanical Properties of Fluids', 'तरलों के यांत्रिक गुण', 'Pascal’s law, Bernoulli’s theorem & viscosity.', 'P + ½ρv² + ρgh = constant', 'Equation of continuity: A₁v₁ = A₂v₂.', 'Fluids', 'Hydraulic brakes work on:', 'Pascal’s law', 'Archimedes’ principle', 'Ohm’s law', 'Hooke’s law', 'Pressure transmits equally in enclosed fluid.'],
        ['Thermal Properties of Matter', 'द्रव्य के तापीय गुण', 'Thermal expansion, calorimetry & heat transfer.', 'Q = mcΔT  |  ΔL = LαΔT', 'Wien’s law: λₘT = constant.', 'Thermal', 'Heat required to raise 1 kg water by 1 K is:', '4186 J', '100 J', '42 J', '1000 J', 'Specific heat capacity of water.'],
        ['Thermodynamics', 'ऊष्मागतिकी', 'Zeroth, First & Second laws; Carnot efficiency.', 'ΔQ = ΔU + ΔW   |   η = 1 − T₂/T₁', 'Isothermal ΔU = 0; Adiabatic ΔQ = 0.', 'Thermal', 'In an isothermal process of an ideal gas:', 'ΔU = 0', 'ΔW = 0', 'ΔQ = 0', 'ΔV = 0', 'Internal energy depends only on T.'],
        ['Kinetic Theory', 'अणुगति सिद्धांत', 'Ideal gas pressure, RMS speed & degrees of freedom.', 'vᵣₘₛ = √(3RT/M)', 'KE per mole = (3/2)RT for monoatomic gas.', 'Thermal', 'If temperature T doubles, vᵣₘₛ changes by factor:', '√2', '2', '4', '1/2', 'Proportional to √T.'],
        ['Oscillations', 'दोलन', 'SHM equations, simple pendulum & energy.', 'T = 2π√(L/g)   |   a = −ω²x', 'Max velocity vₘₐₓ = Aω at mean position.', 'Waves', 'Time period of a simple pendulum depends on:', 'Length & g', 'Bob mass', 'Amplitude (small)', 'Bob material', 'Independent of mass.'],
        ['Waves', 'तरंगें', 'Progressive waves, standing waves & beats.', 'v = fλ   |   f_beat = |f₁ − f₂|', 'Open pipe has all harmonics; closed has odd only.', 'Waves', 'Beat frequency of 256 Hz and 260 Hz tuning forks:', '4 Hz', '516 Hz', '258 Hz', '2 Hz', '|260 − 256| = 4 Hz.']
      ],
      chemistry: [
        ['Some Basic Concepts of Chemistry', 'रसायन विज्ञान की कुछ मूल अवधारणाएँ', 'Mole concept, molarity, limiting reagent & stoichiometry.', 'n = m / M  |  N = n × Nₐ', 'Nₐ = 6.022 × 10²³ mol⁻¹.', 'Physical', 'Number of moles in 36 g of H₂O:', '2 mol', '1 mol', '18 mol', '4 mol', 'Molar mass = 18 g/mol ⇒ 36/18 = 2.'],
        ['Structure of Atom', 'परमाणु की संरचना', 'Bohr energy, de Broglie, Heisenberg & quantum numbers.', 'λ = h / (mv)   |   Eₙ = −13.6/n² eV', 'No two electrons share all 4 quantum numbers (Pauli).', 'Physical', 'Maximum electrons in an orbital is:', '2', '6', '8', '10', 'Pauli exclusion principle (opposite spins).'],
        ['Classification of Elements & Periodicity', 'तत्वों का वर्गीकरण एवं आवर्तिता', 'IE, EA, electronegativity & atomic radii trends.', 'Across period → size ↓, IE ↑', 'Fluorine is the most electronegative element.', 'Inorganic', 'Which element has the highest electronegativity?', 'Fluorine (F)', 'Oxygen (O)', 'Chlorine (Cl)', 'Caesium (Cs)', 'Pauling value = 3.98.'],
        ['Chemical Bonding & Molecular Structure', 'रासायनिक आबंधन तथा आणविक संरचना', 'VSEPR, hybridisation & Molecular Orbital Theory.', 'Bond order = ½(N_b − N_a)', 'sp³ (109.5°), sp² (120°), sp (180°).', 'Inorganic', 'Hybridisation of carbon in CH₄ (methane):', 'sp³', 'sp²', 'sp', 'dsp²', '4 σ-bonds, tetrahedral 109.5°.'],
        ['Thermodynamics', 'ऊष्मागतिकी', 'Enthalpy, entropy, Gibbs energy & Hess’s law.', 'ΔG = ΔH − TΔS', 'Spontaneous reaction requires ΔG < 0.', 'Physical', 'A process is spontaneous at constant T, P when:', 'ΔG < 0', 'ΔG > 0', 'ΔG = 0', 'ΔS = 0', 'Negative Gibbs free energy.'],
        ['Equilibrium', 'साम्यावस्था', 'Kc/Kp, Le Chatelier’s principle, pH & buffers.', 'pH = −log[H⁺]   |   Kₚ = Kc(RT)^Δn', 'Increasing pressure shifts toward fewer gas moles.', 'Physical', 'pH of a 0.01 M strong HCl solution is:', '2', '1', '12', '7', '−log(10⁻²) = 2.'],
        ['Redox Reactions', 'अपचयोपचय अभिक्रियाएँ', 'Oxidation number & balancing redox equations.', 'OIL RIG (Oxidation Is Loss)', 'Sum of oxidation numbers in neutral molecule = 0.', 'Physical', 'Oxidation state of Mn in KMnO₄:', '+7', '+6', '+4', '+2', '1 + x + 4(−2) = 0 ⇒ x = +7.'],
        ['Organic Chemistry: Basic Principles (GOC)', 'कार्बनिक रसायन: आधारभूत सिद्धांत', 'IUPAC naming, inductive, resonance & isomerism.', 'Carbocation stability: 3° > 2° > 1°', 'Electrophiles are electron-deficient species.', 'Organic', 'Most stable carbocation is:', '3° (Tertiary)', '2°', '1°', 'Methyl', 'Max hyperconjugation & +I effect.'],
        ['Hydrocarbons', 'हाइड्रोकार्बन', 'Alkanes, alkenes, alkynes, Markovnikov & benzene.', 'Hückel rule: (4n + 2)π e⁻', 'Benzene has 6 delocalised π electrons (n=1).', 'Organic', 'Addition of HBr to unsymmetrical alkene follows:', 'Markovnikov’s rule', 'Ohm’s rule', 'Hund’s rule', 'Pauli rule', 'H goes to C with more hydrogens.']
      ],
      maths: [
        ['Sets', 'समुच्चय', 'Subsets, Venn diagrams & De Morgan’s laws.', 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', 'A set of n elements has 2ⁿ subsets.', 'Algebra', 'Number of subsets of a 3-element set:', '8', '6', '9', '3', '2³ = 8.'],
        ['Relations and Functions', 'संबंध एवं फलन', 'Domain, range, modulus & greatest integer functions.', 'R ⊆ A × B', 'Every input has a unique output in a function.', 'Algebra', 'Domain of f(x) = √(x − 2) is:', '[2, ∞)', '(−∞, 2]', '(0, ∞)', 'ℝ', 'Require x − 2 ≥ 0.'],
        ['Trigonometric Functions', 'त्रिकोणमितीय फलन', 'Radians, compound angles & double-angle identities.', 'sin 2x = 2 sin x cos x', '180° = π radians.', 'Trigonometry', 'Convert 60° to radians:', 'π / 3', 'π / 6', 'π / 4', 'π / 2', '60 × π/180 = π/3.'],
        ['Complex Numbers & Quadratic Equations', 'सम्मिश्र संख्याएँ', 'Imaginary unit i, modulus & conjugate.', 'i² = −1  |  |a + ib| = √(a² + b²)', 'i⁴ = 1 cycles every 4 powers.', 'Algebra', 'Modulus of 3 + 4i is:', '5', '7', '1', '25', '√(9 + 16) = 5.'],
        ['Linear Inequalities', 'रैखिक असमिकाएँ', 'Solving inequalities & number-line intervals.', 'Multiply by −1 ⇒ flip inequality', 'Use open/closed brackets cleanly.', 'Algebra', 'If −2x > 6, then:', 'x < −3', 'x > −3', 'x < 3', 'x > 3', 'Flip sign when dividing by negative.'],
        ['Permutations and Combinations', 'क्रमचय और संचय', 'Factorial, nPr ordering & nCr selection.', 'ⁿCᵣ = n! / [r!(n−r)!]', 'Use nCr when order does NOT matter.', 'Algebra', 'Value of ⁵C₂ is:', '10', '20', '5', '15', '(5×4)/2 = 10.'],
        ['Binomial Theorem', 'द्विपद प्रमेय', 'Expansion for positive integer index.', '(a+b)ⁿ has (n+1) terms', 'Sum of binomial coefficients = 2ⁿ.', 'Algebra', 'Number of terms in (x + y)⁶ is:', '7', '6', '5', '8', 'n + 1 = 7 terms.'],
        ['Sequences and Series', 'अनुक्रम तथा श्रेणी', 'Geometric progression (GP), AM & GM.', 'aₙ = arⁿ⁻¹   |   AM ≥ GM', 'Sum to infinity (|r|<1) = a/(1−r).', 'Algebra', 'Geometric mean of 4 and 9 is:', '6', '6.5', '13', '36', '√(4×9) = 6.'],
        ['Straight Lines', 'सरल रेखाएँ', 'Slope, point-slope, perpendicular distance.', 'y − y₁ = m(x − x₁)', 'Perpendicular lines: m₁m₂ = −1.', 'Coordinate', 'Slope of line 2x + 3y = 6 is:', '−2/3', '2/3', '−3/2', '3/2', 'y = −(2/3)x + 2.'],
        ['Conic Sections', 'शंकु परिच्छेद', 'Circle, parabola, ellipse & hyperbola equations.', 'y² = 4ax  |  x²/a² + y²/b² = 1', 'Ellipse e < 1; Parabola e = 1; Hyperbola e > 1.', 'Coordinate', 'Eccentricity of a parabola is:', '1', '0', '< 1', '> 1', 'Exact standard definition.'],
        ['Introduction to 3D Geometry', 'त्रिविमीय ज्यामिति का परिचय', 'Octants & 3D distance formula.', 'd = √[(x₂−x₁)²+(y₂−y₁)²+(z₂−z₁)²]', '8 octants divide 3D space.', 'Coordinate', 'Distance of (1, 2, 2) from origin:', '3', '5', '√5', '9', '√(1+4+4) = 3.'],
        ['Limits and Derivatives', 'सीमा और अवकलज', 'Standard limits, product/quotient rule.', 'lim(x→0) sin x / x = 1   |   d/dx(xⁿ) = nxⁿ⁻¹', 'Derivative gives instantaneous slope.', 'Calculus', 'd/dx (x⁵) equals:', '5x⁴', 'x⁴', '5x⁵', '4x⁵', 'Power rule nxⁿ⁻¹.'],
        ['Statistics', 'सांख्यिकी', 'Mean deviation, variance & standard deviation.', 'σ = √Variance', 'Variance is always non-negative.', 'Statistics', 'If variance = 16, standard deviation σ is:', '4', '256', '8', '2', '√16 = 4.'],
        ['Probability', 'प्रायिकता', 'Axiomatic probability & mutually exclusive events.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'Disjoint ⇒ P(A ∩ B) = 0.', 'Probability', 'For mutually exclusive A, B, P(A ∩ B) =', '0', '1', '1/2', 'P(A)+P(B)', 'Cannot happen together.']
      ],
      biology: [
        ['The Living World', 'जीव जगत', 'Taxonomy, binomial nomenclature & species hierarchy.', 'Genus species (italicised)', 'Carolus Linnaeus introduced binomial system.', 'Taxonomy', 'Correct binomial format for mango:', 'Mangifera indica', 'mangifera Indica', 'MANGIFERA INDICA', 'Indica mangifera', 'Genus capitalised, species lowercase.'],
        ['Biological Classification', 'जीव जगत का वर्गीकरण', 'Five kingdoms (Whittaker), viruses & lichens.', 'Monera, Protista, Fungi, Plantae, Animalia', 'Lichens = algae + fungi symbiosis.', 'Taxonomy', 'Who proposed the Five Kingdom classification?', 'R. H. Whittaker', 'Linnaeus', 'Mendel', 'Darwin', 'Proposed in 1969.'],
        ['Plant Kingdom', 'वनस्पति जगत', 'Algae, bryophytes, pteridophytes, gymnosperms & angiosperms.', 'Bryophytes = amphibians of plant kingdom', 'Angiosperms bear flowers & fruits.', 'Botany', 'Which group is called amphibians of the plant kingdom?', 'Bryophytes', 'Algae', 'Gymnosperms', 'Pteridophytes', 'Need water for fertilisation.'],
        ['Animal Kingdom', 'प्राणी जगत', 'Symmetry, coelom, chordates & major phyla.', 'Coelomates • Pseudocoelomates • Acoelomates', 'Notochord defines phylum Chordata.', 'Zoology', 'Water vascular system is unique to:', 'Echinodermata', 'Mollusca', 'Annelida', 'Porifera', 'Classic NEET question.'],
        ['Morphology of Flowering Plants', 'पुष्पी पादपों की आकारिकी', 'Root, stem, leaf, inflorescence & floral formula.', 'Actinomorphic ⊕ | Zygomorphic %', 'Placentation describes ovule arrangement.', 'Botany', 'Edible part of mango fruit is:', 'Mesocarp', 'Epicarp', 'Endocarp', 'Seed coat', 'Fleshy middle wall.'],
        ['Anatomy of Flowering Plants', 'पुष्पी पादपों का शारीर', 'Tissue systems, dicot/monocot stems & roots.', 'Dicot stem → ring vascular bundles', 'Casparian strip regulates water in endodermis.', 'Botany', 'Casparian strips are present in:', 'Endodermis', 'Epidermis', 'Pith', 'Cortex', 'Made of waxy suberin.'],
        ['Structural Organisation in Animals', 'प्राणियों में संरचनात्मक संगठन', 'Animal tissues & frog anatomy.', '4 tissues: Epithelial, Connective, Muscular, Neural', 'Frog heart is 3-chambered.', 'Zoology', 'How many chambers are in a frog’s heart?', '3', '4', '2', '1', '2 atria + 1 ventricle.'],
        ['Cell: The Unit of Life', 'कोशिका: जीवन की इकाई', 'Prokaryotic vs eukaryotic organelles & fluid mosaic.', '70S (prokaryote) | 80S (eukaryote)', 'Ribosomes are non-membrane bound.', 'Cell Biology', 'Protein synthesis takes place on:', 'Ribosomes', 'Lysosomes', 'Vacuoles', 'Peroxisomes', 'Found free or on RER.'],
        ['Biomolecules', 'जैव अणु', 'Proteins, enzymes, lipids & nucleic acids.', 'Enzymes lower activation energy', 'Peptide bond joins amino acids.', 'Biochemistry', 'Bond linking amino acids in proteins:', 'Peptide bond', 'Glycosidic bond', 'Phosphodiester', 'Ionic', 'Forms polypeptide chains.'],
        ['Cell Cycle and Cell Division', 'कोशिका चक्र और कोशिका विभाजन', 'Interphase (G₁/S/G₂), mitosis & meiosis.', 'S phase → DNA replication', 'Crossing over happens in Pachytene (Prophase I).', 'Cell Biology', 'DNA replication occurs in which phase?', 'S phase', 'G₁ phase', 'G₂ phase', 'M phase', 'Synthesis phase doubles DNA content.'],
        ['Photosynthesis in Higher Plants', 'उच्च पादपों में प्रकाश संश्लेषण', 'Light reaction, Calvin (C₃) & C₄ pathways.', 'RuBisCO fixes CO₂ in C₃ cycle', 'ATP & NADPH drive sugar synthesis in stroma.', 'Plant Physiology', 'First stable product of C₄ pathway is:', 'OAA (4-carbon)', '3-PGA', 'Glucose', 'Pyruvate', 'Oxaloacetic acid.'],
        ['Respiration in Plants', 'पादप में श्वसन', 'Glycolysis, Krebs cycle & ETS.', '1 Glucose → 2 Pyruvate (Glycolysis)', 'Glycolysis occurs in cytoplasm.', 'Plant Physiology', 'Site of the Krebs cycle is:', 'Mitochondrial matrix', 'Cytoplasm', 'Chloroplast', 'Nucleus', 'Produces NADH & FADH₂.'],
        ['Plant Growth and Development', 'पादप वृद्धि एवं परिवर्धन', 'Auxin, gibberellin, cytokinin, ethylene & ABA.', 'ABA = stress/abscission hormone', 'Ethylene ripens fruit.', 'Plant Physiology', 'Gaseous plant hormone that ripens fruits:', 'Ethylene', 'Auxin', 'Cytokinin', 'Gibberellin', 'Key gaseous PGR.'],
        ['Breathing and Exchange of Gases', 'श्वसन और गैसों का विनिमय', 'Lung volumes, O₂-Hb curve & CO₂ transport.', 'Partial pressure gradient drives diffusion', 'Mostly CO₂ travels as bicarbonate (HCO₃⁻).', 'Human Physiology', 'Most O₂ in blood is transported bound to:', 'Haemoglobin', 'Plasma only', 'Platelets', 'WBCs', 'Forms oxyhaemoglobin.'],
        ['Body Fluids and Circulation', 'शरीर द्रव तथा परिसंचरण', 'Cardiac cycle, ECG & blood groups.', 'SA node = pacemaker of heart', 'Universal donor O⁻; universal recipient AB⁺.', 'Human Physiology', 'Natural pacemaker of the human heart is:', 'SA node', 'AV node', 'Bundle of His', 'Aorta', 'Initiates rhythmic electrical impulses.'],
        ['Excretory Products & Elimination', 'उत्सर्जी उत्पाद एवं उनका निष्कासन', 'Nephron urine formation & RAAS regulation.', 'GFR ≈ 125 mL/min (180 L/day)', 'Loop of Henle creates counter-current gradient.', 'Human Physiology', 'Primary nitrogenous waste in humans is:', 'Urea', 'Uric acid', 'Ammonia', 'Glucose', 'Ureotelic excretion.'],
        ['Locomotion and Movement', 'गमन एवं संचलन', 'Sliding filament theory, actin/myosin & joints.', 'Sarcomere = functional muscle unit', 'Ca²⁺ binds troponin to expose actin sites.', 'Human Physiology', 'Contractile proteins of skeletal muscle:', 'Actin & Myosin', 'Keratin & Collagen', 'Insulin & Glucagon', 'Albumin & Globulin', 'Drive sliding filament contraction.'],
        ['Neural Control and Coordination', 'तंत्रिकीय नियंत्रण एवं समन्वय', 'Neuron action potential & brain regions.', 'Depolarisation = Na⁺ influx', 'Synapse passes impulses via neurotransmitters.', 'Human Physiology', 'Resting membrane potential is maintained by:', 'Na⁺/K⁺ pump', 'Insulin', 'Melatonin', 'Platelets', '3 Na⁺ out, 2 K⁺ in.'],
        ['Chemical Coordination & Integration', 'रासायनिक समन्वय तथा एकीकरण', 'Endocrine glands & major hormones.', 'Pituitary → Master gland', 'Deficiency of insulin causes diabetes mellitus.', 'Human Physiology', 'Hormone regulating calcium levels in blood:', 'Parathormone & Calcitonin', 'Adrenaline', 'Oxytocin', 'Testosterone', 'Antagonistic pair.']
      ]
    },

    // ── CLASS 12 (COMPLETE PCM & PCB NCERT PART 1 + PART 2) ────────────────
    c12: {
      physics: [
        ['Electric Charges and Fields', 'वैद्युत आवेश तथा क्षेत्र', 'Coulomb’s law, dipoles & Gauss’s theorem.', 'F = k q₁q₂ / r²   |   Φ = qᵢₙ / ε₀', 'Field lines never form closed loops.', 'Electrostatics', 'SI unit of electric flux is:', 'N·m²/C (or V·m)', 'N/C', 'C/m²', 'J/C', 'Φ = E · A.'],
        ['Electrostatic Potential and Capacitance', 'स्थिरवैद्युत विभव तथा धारिता', 'Equipotential surfaces & capacitor combinations.', 'C = ε₀A / d   |   U = ½CV²', 'Parallel C = C₁+C₂; Series 1/C = 1/C₁+1/C₂.', 'Electrostatics', 'Energy stored in a capacitor C charged to V:', '½CV²', 'CV²', 'CV', '½C/V', 'Standard electrostatic energy formula.'],
        ['Current Electricity', 'विद्युत धारा', 'Drift velocity, Kirchhoff’s laws & Wheatstone bridge.', 'I = n e A vᵈ   |   ∑I = 0', 'Balanced Wheatstone bridge: R₁/R₂ = R₃/R₄.', 'Current', 'Kirchhoff’s junction rule expresses conservation of:', 'Charge', 'Energy', 'Momentum', 'Mass', 'No charge accumulates at a junction.'],
        ['Moving Charges and Magnetism', 'गतिमान आवेश और चुंबकत्व', 'Biot-Savart, Ampere’s law & Lorentz force.', 'F = q(v × B)   |   B(solenoid) = μ₀nI', 'Magnetic force does zero work on charge.', 'Magnetism', 'Work done by magnetic force on a moving charge:', 'Zero', 'qvB', 'mv²/r', 'Infinite', 'Always perpendicular to velocity v.'],
        ['Magnetism and Matter', 'चुंबकत्व एवं द्रव्य', 'Bar magnets, dia/para/ferromagnetic materials.', 'χ < 0 (dia), χ > 0 small (para), χ >> 1 (ferro)', 'Soft iron suits electromagnets.', 'Magnetism', 'Which material is weakly repelled by a magnet?', 'Diamagnetic', 'Paramagnetic', 'Ferromagnetic', 'Superconductor only', 'Negative susceptibility χ < 0.'],
        ['Electromagnetic Induction', 'वैद्युत चुंबकीय प्रेरण', 'Faraday’s laws, Lenz’s law & mutual inductance.', 'ε = −dΦ/dt   |   U = ½LI²', 'Lenz’s law follows energy conservation.', 'EMI', 'SI unit of magnetic flux is:', 'Weber (Wb)', 'Tesla (T)', 'Henry (H)', 'Farad (F)', '1 Wb = 1 T·m².'],
        ['Alternating Current', 'प्रत्यावर्ती धारा', 'RMS values, LCR resonance & transformers.', 'Vᵣₘₛ = V₀/√2   |   ω₀ = 1/√(LC)', 'At resonance Z = R (min) and power factor = 1.', 'AC', 'At LCR resonance, phase difference φ is:', '0°', '90°', '45°', '180°', 'X_L = X_C so purely resistive.'],
        ['Electromagnetic Waves', 'वैद्युत चुंबकीय तरंगें', 'Displacement current & full EM spectrum.', 'c = 1/√(μ₀ε₀) = 3 × 10⁸ m/s', 'Radio → Micro → IR → Visible → UV → X → Gamma.', 'EM Waves', 'EM wave with the highest frequency is:', 'Gamma rays', 'X-rays', 'UV rays', 'Radio waves', 'Shortest wavelength, highest energy.'],
        ['Ray Optics and Optical Instruments', 'किरण प्रकाशिकी एवं प्रकाशिक यंत्र', 'TIR, lens maker formula & microscope/telescope.', '1/f = (n−1)(1/R₁ − 1/R₂)', 'TIR needs denser→rarer & i > critical angle.', 'Optics', 'Optical fibres work on the principle of:', 'Total internal reflection', 'Diffraction', 'Polarisation', 'Interference', 'Low-loss light guiding.'],
        ['Wave Optics', 'तरंग प्रकाशिकी', 'Huygens, Young’s double slit & diffraction.', 'β = λD / d', 'Coherent sources maintain constant phase.', 'Optics', 'If slit separation d halves in YDSE, fringe width β:', 'Doubles', 'Halves', 'Stays same', 'Quadruples', 'β is inversely proportional to d.'],
        ['Dual Nature of Radiation & Matter', 'विकिरण तथा द्रव्य की द्वैत प्रकृति', 'Photoelectric effect & de Broglie wavelength.', 'Kₘₐₓ = hν − Φ₀   |   λ = h/p', 'Intensity controls current; frequency controls energy.', 'Modern', 'Kinetic energy of photoelectrons depends on:', 'Frequency (ν)', 'Intensity', 'Exposure time', 'Beam width', 'Above threshold frequency ν₀.'],
        ['Atoms', 'परमाणु', 'Bohr hydrogen spectrum & energy levels.', 'Eₙ = −13.6 / n² eV', 'Lyman (UV), Balmer (Visible), Paschen (IR).', 'Modern', 'Energy of ground state (n=1) of H atom:', '−13.6 eV', '−3.4 eV', '−1.5 eV', '0 eV', '−13.6 / 1² = −13.6 eV.'],
        ['Nuclei', 'नाभिक', 'Mass defect, binding energy, fission & fusion.', 'E = Δm c²   |   R = R₀ A¹/³', 'Nuclear density is nearly constant for all nuclei.', 'Modern', 'Highest binding energy per nucleon is near:', 'Fe-56', 'U-235', 'H-2', 'He-4', 'Most stable nucleus region.'],
        ['Semiconductor Electronics', 'अर्धचालक इलेक्ट्रॉनिकी', 'p-n junction diode, rectifier & forward/reverse bias.', 'Doping: Group 15 → n-type, Group 13 → p-type', 'Forward bias lowers depletion barrier.', 'Electronics', 'A p-n junction diode used to convert AC to DC is a:', 'Rectifier', 'Amplifier', 'Oscillator', 'Capacitor', 'Conducts only in forward half-cycle.']
      ],
      chemistry: [
        ['Solutions', 'विलयन', 'Raoult’s law & colligative properties.', 'π = iCRT   |   ΔT_b = iK_b m', 'Ideal solutions have ΔH_mix = 0, ΔV_mix = 0.', 'Physical', 'Which is a colligative property?', 'Osmotic pressure', 'Density', 'Colour', 'Viscosity', 'Depends only on solute particle count.'],
        ['Electrochemistry', 'वैद्युत रसायन', 'Nernst equation, Kohlrausch & Faraday’s laws.', 'E = E° − (0.059/n) log Q', 'ΔG° = −nFE°.', 'Physical', 'SI unit of molar conductivity (Λₘ):', 'S·m²·mol⁻¹', 'S/m', 'Ω·m', 'C/mol', 'Conductivity divided by concentration.'],
        ['Chemical Kinetics', 'रासायनिक बलगतिकी', 'Rate law, 0th/1st order & Arrhenius equation.', 't₁/₂ (1st order) = 0.693 / k', 'First-order half-life is independent of [R]₀.', 'Physical', 'Unit of rate constant k for a 1st-order reaction:', 's⁻¹', 'mol L⁻¹ s⁻¹', 'L mol⁻¹ s⁻¹', 'Dimensionless', 'Always reciprocal time.'],
        ['d- and f-Block Elements', 'd एवं f-ब्लॉक के तत्व', 'Variable oxidation states, colour & lanthanoid contraction.', 'Unpaired d-e⁻ → coloured & paramagnetic', 'KMnO₄ and K₂Cr₂O₇ are strong oxidisers.', 'Inorganic', 'Colour in transition metal ions is due to:', 'd–d transitions', 's–s transitions', 'Radioactivity', 'Low density', 'Absorption of visible light.'],
        ['Coordination Compounds', 'उपसहसंयोजन यौगिक', 'Ligands, Werner, VBT & Crystal Field Theory.', 'Δₜ = (4/9)Δ₀', 'Strong-field ligands (CN⁻, CO) cause pairing.', 'Inorganic', 'Coordination number of Fe in [Fe(CN)₆]⁴⁻:', '6', '4', '2', '3', 'Six monodentate CN⁻ ligands.'],
        ['Haloalkanes and Haloarenes', 'हैलोऐल्केन तथा हैलोऐरीन', 'SN1/SN2 mechanisms & elimination.', 'SN1: 3°>2°>1°  |  SN2: 1°>2°>3°', 'SN2 proceeds with complete Walden inversion.', 'Organic', 'Which mechanism proceeds in a single concerted step?', 'SN2', 'SN1', 'Both', 'Neither', 'Bimolecular backside attack.'],
        ['Alcohols, Phenols and Ethers', 'ऐल्कोहॉल, फ़ीनॉल एवं ईथर', 'Acidic character, Lucas test & Williamson synthesis.', 'Lucas: 3° instant, 2° ~5 min, 1° slow', 'Phenol is more acidic than alcohols (resonance).', 'Organic', 'Best reagent to distinguish 1°, 2°, 3° alcohols:', 'Lucas reagent (ZnCl₂/HCl)', 'Tollen’s', 'Fehling’s', 'I₂ only', 'Based on turbidity speed.'],
        ['Aldehydes, Ketones & Carboxylic Acids', 'ऐल्डिहाइड, कीटोन एवं कार्बोक्सिलिक अम्ल', 'Nucleophilic addition, Tollen’s & aldol condensation.', 'Aldehydes give Tollen’s silver mirror', 'Ketones do NOT reduce Fehling’s/Tollen’s.', 'Organic', 'Silver mirror test (Tollen’s) is given by:', 'Aldehydes', 'Ketones', 'Alkanes', 'Ethers', 'Oxidises −CHO to −COO⁻.'],
        ['Amines', 'ऐमीन', 'Basicity order, Gabriel phthalimide & diazonium salts.', 'Carbylamine test → 1° amines only', 'Aqueous ethyl amines: 2° > 1° > 3°.', 'Organic', 'Which test detects ONLY primary (1°) amines?', 'Carbylamine test', 'Lucas test', 'Iodoform', 'Benedict’s', 'Forms foul-smelling isocyanide.'],
        ['Biomolecules', 'जैव-अणु', 'Glucose, amino acids, proteins, DNA & RNA.', 'DNA: A-T, G-C  |  RNA: A-U, G-C', 'Denaturation breaks 2°/3° protein structure.', 'Organic', 'Base present in RNA instead of Thymine:', 'Uracil', 'Adenine', 'Cytosine', 'Guanine', 'Standard DNA vs RNA difference.']
      ],
      maths: [
        ['Relations and Functions', 'संबंध एवं फलन', 'Reflexive, symmetric, transitive & bijective maps.', 'f⁻¹ exists ⇔ bijection', 'Bijective = injective (1–1) + surjective (onto).', 'Algebra', 'A function is invertible if and only if it is:', 'Bijective', 'Only one-one', 'Only onto', 'Constant', 'Both injective and surjective.'],
        ['Inverse Trigonometric Functions', 'प्रतिलोम त्रिकोणमितीय फलन', 'Principal value branches & identities.', 'sin⁻¹x + cos⁻¹x = π/2', 'Range of sin⁻¹x is [−π/2, π/2].', 'Trigonometry', 'Principal value of sin⁻¹(1/2) is:', 'π/6', 'π/3', 'π/2', '5π/6', 'sin 30° = 1/2.'],
        ['Matrices', 'आव्यूह', 'Matrix operations, transpose, symmetric/skew-symmetric.', '(AB)ᵀ = BᵀAᵀ', 'Diagonal of skew-symmetric matrix is zero.', 'Algebra', 'If A is skew-symmetric, then Aᵀ =', '−A', 'A', 'I', '0', 'Definition of skew-symmetry.'],
        ['Determinants', 'सारणिक', 'Minors, cofactors, adjoint & Cramer’s/matrix inverse.', 'A⁻¹ = adj(A) / |A|  (|A| ≠ 0)', '|kA| = kⁿ |A| for n×n matrix.', 'Algebra', 'If A is 2×2 and |A| = 5, find |3A|:', '45', '15', '25', '8', '3² × 5 = 45.'],
        ['Continuity and Differentiability', 'सांतत्य तथा अवकलनीयता', 'Chain rule, implicit, logarithmic & parametric derivatives.', 'd/dx(eˣ) = eˣ  |  d/dx(ln x) = 1/x', 'Every differentiable function is continuous.', 'Calculus', 'Derivative of sin(2x) is:', '2 cos(2x)', 'cos(2x)', '−2 cos(2x)', '2 sin(2x)', 'Apply chain rule ×2.'],
        ['Application of Derivatives', 'अवकलज के अनुप्रयोग', 'Rate of change, increasing/decreasing & maxima/minima.', 'f′(c) = 0, f″(c) < 0 ⇒ local max', 'Second derivative test classifies extrema.', 'Calculus', 'At a local maximum (smooth curve), f″(c) is:', 'Negative (< 0)', 'Positive (> 0)', 'Zero only', 'Undefined', 'Concave downward at a peak.'],
        ['Integrals', 'समाकलन', 'Indefinite substitution, parts & definite integration.', '∫xⁿ dx = xⁿ⁺¹/(n+1) + C', 'King’s property: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx.', 'Calculus', 'Evaluate ∫ 2x dx:', 'x² + C', '2x² + C', 'x + C', '2 + C', 'Derivative of x² is 2x.'],
        ['Application of Integrals', 'समाकलनों के अनुप्रयोग', 'Area under simple curves (lines, circles, parabolas).', 'Area = ∫ₐᵇ |y| dx', 'Always take absolute value for below-axis regions.', 'Calculus', 'Area bounded by y = x, x-axis & x = 4:', '8 sq units', '16 sq units', '4 sq units', '12 sq units', '½ × 4 × 4 = 8.'],
        ['Differential Equations', 'अवकल समीकरण', 'Order, degree, variable separable & linear ODE.', 'IF = e^(∫ P dx)', 'Order = highest derivative order.', 'Calculus', 'Order of d²y/dx² + 3 dy/dx + y = 0:', '2', '1', '3', '0', 'Highest derivative is 2nd order.'],
        ['Vector Algebra', 'सदिश बीजगणित', 'Dot product, cross product & projections.', 'a · b = ab cos θ  |  |a × b| = ab sin θ', 'a ⊥ b ⇔ a · b = 0.', 'Vectors', 'If a · b = 0 (non-zero vectors), angle between them is:', '90°', '0°', '180°', '45°', 'cos 90° = 0.'],
        ['Three Dimensional Geometry', 'त्रिविमीय ज्यामिति', 'Direction cosines, lines & shortest distance.', 'l² + m² + n² = 1', 'Skew lines use scalar triple / cross formula.', '3D Geo', 'If direction cosines are l, m, n, then l²+m²+n² =', '1', '0', '3', '−1', 'Unit vector magnitude squared.'],
        ['Linear Programming', 'रैखिक प्रोग्रामन', 'Feasible region, corner-point method & optimization.', 'Optimum always at a corner point', 'Shade constraints carefully on bounded polygon.', 'LPP', 'Optimal value of objective Z = ax+by occurs at:', 'Corner points', 'Midpoint of x-axis', 'Outside feasible area', 'Never bounded', 'Corner-point theorem.'],
        ['Probability', 'प्रायिकता', 'Conditional probability, Bayes’ theorem & independence.', 'P(A|B) = P(A ∩ B) / P(B)', 'Independent ⇒ P(A ∩ B) = P(A)P(B).', 'Probability', 'For independent events with P(A)=0.4, P(B)=0.5, P(A∩B)=', '0.2', '0.9', '0.45', '0.1', '0.4 × 0.5 = 0.2.']
      ],
      biology: [
        ['Sexual Reproduction in Flowering Plants', 'पुष्पी पादपों में लैंगिक जनन', 'Microsporogenesis, embryo sac & double fertilisation.', 'PEN = triploid (3n)', 'Zygote (2n) + Endosperm (3n).', 'Botany', 'Ploidy of endosperm in angiosperms is:', 'Triploid (3n)', 'Haploid (n)', 'Diploid (2n)', 'Tetraploid', 'Triple fusion nucleus.'],
        ['Human Reproduction', 'मानव जनन', 'Gametogenesis, menstrual cycle & embryonic stages.', 'LH surge triggers ovulation (Day 14)', 'Implantation happens at blastocyst stage.', 'Zoology', 'Ovulation is triggered directly by surge in:', 'LH', 'FSH only', 'Progesterone', 'Oxytocin', 'Mid-cycle luteinizing hormone peak.'],
        ['Reproductive Health', 'जनन स्वास्थ्य', 'Contraception, STIs & ART (IVF, ZIFT, GIFT).', 'ZIFT = zygote into fallopian tube', 'Barrier methods prevent both pregnancy & STIs.', 'Zoology', 'Transfer of ovum from donor to fallopian tube:', 'GIFT', 'ZIFT', 'IUT', 'IUI', 'Gamete Intra Fallopian Transfer.'],
        ['Principles of Inheritance & Variation', 'वंशागति तथा विविधता के सिद्धांत', 'Linkage, codominance, pedigree & chromosomal disorders.', 'Down syndrome = Trisomy 21', 'Blood group AB shows codominance.', 'Genetics', 'Human ABO blood group AB exhibits:', 'Codominance', 'Recessiveness', 'Deletion', 'Linkage', 'Both Iᴬ and Iᴮ express equally.'],
        ['Molecular Basis of Inheritance', 'वंशागति का आणविक आधार', 'DNA structure, Chargaff, replication & Lac operon.', 'A = T,  G = C  (dsDNA)', 'AUG is start codon; UAA/UAG/UGA are stop.', 'Genetics', 'If A = 22% in dsDNA, Cytosine (C) equals:', '28%', '22%', '44%', '56%', 'G+C = 100−44 = 56 ⇒ C = 28%.'],
        ['Evolution', 'विकास', 'Hardy–Weinberg, natural selection & homologous organs.', 'p² + 2pq + q² = 1  (p + q = 1)', 'Homology = divergent evolution.', 'Evolution', 'In Hardy–Weinberg equilibrium, p + q =', '1', '0', '2', '0.5', 'Sum of allele frequencies.'],
        ['Human Health and Disease', 'मानव स्वास्थ्य तथा रोग', 'Immunity, vaccines, malaria & HIV.', 'Plasmodium → Anopheles mosquito', 'Active immunity produces memory cells.', 'Health', 'Vector transmitting malaria parasite is:', 'Female Anopheles', 'Aedes', 'Culex', 'Housefly', 'Carries Plasmodium sporozoites.'],
        ['Microbes in Human Welfare', 'मानव कल्याण में सूक्ष्मजीव', 'Antibiotics, sewage treatment & biofertilisers.', 'Penicillin ← Penicillium notatum', 'Methanogens generate biogas (CH₄).', 'Microbiology', 'Which microbe produces citric acid commercially?', 'Aspergillus niger', 'Lactobacillus', 'Rhizobium', 'E. coli', 'Classic industrial microbe PYQ.'],
        ['Biotechnology: Principles & Processes', 'जैव प्रौद्योगिकी: सिद्धांत व प्रक्रम', 'Restriction enzymes, PCR & gel electrophoresis.', 'EcoRI cuts palindromic GAATTC', 'PCR: Denaturation → Annealing → Extension.', 'Biotech', 'Enzyme used in PCR DNA amplification:', 'Taq polymerase', 'DNA ligase', 'Pepsin', 'Amylase', 'Heat-stable enzyme from Thermus aquaticus.'],
        ['Biotechnology and Its Applications', 'जैव प्रौद्योगिकी एवं उसके उपयोग', 'Bt cotton, gene therapy & insulin.', 'Cry genes kill insect pests', 'First clinical gene therapy treated ADA deficiency.', 'Biotech', 'Bt cotton expresses toxin gene from:', 'Bacillus thuringiensis', 'E. coli', 'Yeast', 'Rhizobium', 'Targets bollworm larvae.'],
        ['Organisms and Populations', 'जीव और समष्टियाँ', 'Population growth curves & interactions.', 'dN/dt = rN (exponential)', 'Mutualism (+,+), Parasitism (+,−).', 'Ecology', 'Interaction where both species benefit:', 'Mutualism', 'Competition', 'Predation', 'Parasitism', 'Example: lichen / mycorrhizae.'],
        ['Ecosystem', 'पारितंत्र', 'Productivity, decomposition & ecological pyramids.', 'GPP − R = NPP', 'Energy pyramid is ALWAYS upright.', 'Ecology', 'Which ecological pyramid is always upright?', 'Pyramid of energy', 'Biomass (sea)', 'Number (tree)', 'None', 'Energy decreases at each trophic level.'],
        ['Biodiversity and Conservation', 'जैव-विविधता एवं संरक्षण', 'In-situ vs ex-situ conservation & hotspots.', 'S = c Aᶻ (species–area)', 'National parks = in-situ; seed banks = ex-situ.', 'Ecology', 'Example of ex-situ conservation is:', 'Seed bank / Zoological park', 'National park', 'Biosphere reserve', 'Sacred grove', 'Conserved outside natural habitat.']
      ]
    }
  };

  // Build full flat CHAPTER_CATALOG array once
  const CHAPTER_CATALOG = [];
  Object.keys(CLASS_SPECS).forEach(cls => {
    const subjMap = CLASS_SPECS[cls];
    Object.keys(subjMap).forEach(subj => {
      const built = buildFromSpec(cls, subj, subjMap[subj]);
      built.forEach(ch => {
        if (RICH_OVERRIDES[ch.id]) {
          Object.assign(ch, RICH_OVERRIDES[ch.id]);
          ch.totalQuestions = ch.questions.length;
        }
        CHAPTER_CATALOG.push(ch);
      });
    });
  });

  function getChaptersForSubject(classLevel, stream, subject, sciTag = 'all') {
    const cls = normalizeClassId(classLevel);
    if (subject === 'pcm_all') {
      return CHAPTER_CATALOG.filter(ch => ch.classLevel === cls && ['physics', 'chemistry', 'maths'].includes(ch.subject));
    }
    if (subject === 'pcb_all') {
      return CHAPTER_CATALOG.filter(ch => ch.classLevel === cls && ['physics', 'chemistry', 'biology'].includes(ch.subject));
    }
    let list = CHAPTER_CATALOG.filter(ch => ch.classLevel === cls && ch.subject === subject);
    if (subject === 'science' && (cls === 'c9' || cls === 'c10') && sciTag && sciTag !== 'all') {
      list = list.filter(ch => ch.sciTag === sciTag);
    }
    return list.sort((a, b) => (a.chapterNo || 1) - (b.chapterNo || 1));
  }

  function getRelevantChapters(goal, stream, showAll = false) {
    if (showAll) return CHAPTER_CATALOG.slice();
    const cls = normalizeClassId(goal);
    const subjects = getSubjectsForClass(cls, stream).filter(s => s !== 'pcm_all' && s !== 'pcb_all');
    return CHAPTER_CATALOG.filter(ch => ch.classLevel === cls && subjects.includes(ch.subject));
  }

  function getChapterById(id) {
    return CHAPTER_CATALOG.find(c => c.id === id) || null;
  }

  function getChapterMetrics(ch, save) {
    const raw = save?.chapterStats?.[ch.id] || { attempted: 0, correct: 0, conceptRead: false, testsDone: 0, bestScorePct: 0 };
    const attempted = Math.max(0, Number(raw.attempted) || 0);
    const correct = Math.max(0, Math.min(attempted, Number(raw.correct) || 0));
    const totalQ = Number(ch.totalQuestions || (ch.questions?.length || 5));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const pct = Math.min(100, Math.round((attempted / Math.max(1, totalQ)) * 100));
    const remaining = Math.max(0, totalQ - attempted);
    let status = 'Not Started';
    let statusKey = 'not_started';
    if (attempted >= totalQ && accuracy >= 80) {
      status = 'Mastered';
      statusKey = 'mastered';
    } else if (attempted > 0 || raw.conceptRead || raw.testsDone > 0) {
      const displayPct = pct > 0 ? pct : (raw.conceptRead ? 15 : 0);
      status = `In Progress • ${displayPct}%`;
      statusKey = 'in_progress';
    }
    return {
      attempted,
      correct,
      accuracy,
      pct: (attempted === 0 && raw.conceptRead) ? 15 : pct,
      remaining,
      totalQ,
      status,
      statusKey,
      conceptRead: !!raw.conceptRead,
      testsDone: Number(raw.testsDone) || 0,
      bestScorePct: Math.max(0, Number(raw.bestScorePct) || 0)
    };
  }

  function normalizeQuestionMeta(rawQ, ch) {
    if (!rawQ) return null;
    const opts = Array.isArray(rawQ.options) ? rawQ.options.slice() : [];
    const ansIdx = Number(rawQ.answerIdx) || 0;
    return {
      prompt: rawQ.prompt,
      options: opts,
      answerIdx: ansIdx,
      correctAnswer: opts[ansIdx] ?? '',
      explain: rawQ.explain || '',
      eq: rawQ.eq || '',
      formula: rawQ.formula || '',
      hint: rawQ.hint || '',
      cat: ch?.subject || rawQ.cat || 'general',
      chapterId: ch?.id || '',
      chapter: ch?.title || '',
      isPyq: !!rawQ.isPyq,
      pyqTag: rawQ.pyqTag || '',
      source: rawQ.isPyq ? (rawQ.pyqTag || 'Board Core') : 'Chapter Practice'
    };
  }

  function validateQuizSet(questions) {
    if (!Array.isArray(questions)) return { valid: [], rejected: 0 };
    const valid = [];
    let rejected = 0;
    const seen = new Set();
    for (const raw of questions) {
      if (!raw || typeof raw !== 'object') { rejected++; continue; }
      const p = String(raw.prompt || raw.q || '').trim();
      const opts = Array.isArray(raw.options) ? raw.options.map(x => String(x ?? '').trim()).filter(Boolean) : [];
      const ans = Number(raw.answerIdx);
      const norm = p.toLowerCase();
      if (p.length < 5 || opts.length < 2 || !Number.isInteger(ans) || ans < 0 || ans >= opts.length || seen.has(norm)) {
        rejected++;
        continue;
      }
      seen.add(norm);
      valid.push(raw);
    }
    return { valid, rejected };
  }

  window.DimagRushLearning = {
    TRACK_META,
    SUBJECT_LABELS,
    CHAPTER_CATALOG,
    normalizeClassId,
    classBucket,
    isSeniorClass,
    getSubjectsForClass,
    getExamOptionsForClass,
    getSubjectLabel,
    getSubjectIcon,
    getChaptersForSubject,
    getRelevantChapters,
    getChapterById,
    getChapterMetrics,
    normalizeQuestionMeta,
    validateQuizSet
  };
})();
