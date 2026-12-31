/* ============================================================================
   DimagRush 3.0 — Chapter-Wise NCERT Learning Center
   - School-accurate subjects for Indian curriculum (Classes 6–12)
     • Classes 6–8:  Mathematics, Science (unified), SST, English, IQ & Reasoning
     • Classes 9–10: Mathematics, Science (with Physics/Chemistry/Biology tags), SST, English, IQ
     • Classes 11–12 PCM: Physics, Chemistry, Mathematics (+ PCM Combined)
     • Classes 11–12 PCB: Physics, Chemistry, Biology (+ PCB Combined)
   - Sequential NCERT-aligned chapters with:
     • Short Notes (summary, definitions, exam points)
     • Formula Sheet (expression, symbols, SI units, worked example — or key dates/rules for SST/English)
     • Chapter-specific Practice Quiz & Chapter Test questions
   - Strict real metrics derived only from saved student attempts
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

  function classBucket(goal) {
    const g = String(goal || 'c10').toLowerCase();
    if (['c6', 'c7', 'c8', 'c68'].includes(g)) return 'c68';
    if (['c9', 'c10', 'c910', 'fun'].includes(g)) return 'c910';
    return 'c1112';
  }

  function isSeniorClass(goal) {
    const g = String(goal || 'c10').toLowerCase();
    return ['c11', 'c12', 'c1112', 'jee_main', 'jee_adv', 'neet'].includes(g);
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
    if (!isSeniorClass(classLevel)) {
      return ['maths', 'science', 'sst', 'english', 'iq'];
    }
    return stream === 'pcb'
      ? ['physics', 'chemistry', 'biology', 'pcb_all']
      : ['physics', 'chemistry', 'maths', 'pcm_all'];
  }

  function getExamOptionsForClass(classLevel, stream) {
    const g = String(classLevel || 'c10').toLowerCase();
    if (['c6', 'c7', 'c8'].includes(g)) {
      return [
        { id: 'school', label: 'School Exams', label_hi: 'स्कूल परीक्षाएँ', sub: 'Focused NCERT & school level' }
      ];
    }
    if (['c9', 'c10'].includes(g)) {
      return [
        { id: 'board', label: 'School / Board Exam', label_hi: 'स्कूल / बोर्ड परीक्षा', sub: g === 'c10' ? 'Class 10 Board & NCERT prep' : 'Class 9 NCERT & exam prep' },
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

  // Helper to construct concise question records cleanly
  const q = (prompt, options, answerIdx, explain, meta = {}) => ({
    prompt, options, answerIdx, explain,
    eq: meta.eq || '',
    formula: meta.formula || '',
    hint: meta.hint || '',
    isPyq: !!meta.isPyq,
    pyqTag: meta.pyqTag || ''
  });

  // =========================================================================
  // COMPREHENSIVE CHAPTER-WISE NCERT CATALOG
  // Every subject in Classes 6–8, 9–10, 11–12 PCM & PCB has ordered chapters
  // with Short Notes, Formula/Key Facts Sheet, and Chapter-Specific Questions.
  // =========================================================================
  const CHAPTER_CATALOG = [
    // ================= CLASSES 6–8: MATHEMATICS =================
    {
      id: 'c68_m_1', classBucket: 'c68', subject: 'maths', chapterNo: 1, totalQuestions: 6,
      title: 'Integers & Number Operations', title_hi: 'पूर्णांक एवं संख्या संक्रियाएँ',
      summary: 'Positive/negative numbers, number line rules, and BODMAS order.',
      summary_hi: 'धनात्मक व ऋणात्मक संख्याएँ, संख्या रेखा और BODMAS नियम।',
      intro: 'Integers extend whole numbers to include negative values. Mastering sign rules prevents the most common arithmetic mistakes in higher classes.',
      concepts: ['Additive inverse: a + (−a) = 0', 'Same signs multiply to positive; opposite signs give negative', 'BODMAS: Brackets, Orders, Division/Multiplication, Addition/Subtraction'],
      notes: ['Zero is neither positive nor negative.', 'Subtracting a negative number equals adding its positive value: 5 − (−3) = 8.', 'Always evaluate brackets from innermost to outermost.'],
      examPoints: ['Watch sign changes right after a minus sign outside a bracket.', 'Product of an even count of negative integers is positive.'],
      formulas: [
        { name: 'Sign Rules (Multiplication)', expr: '(−a) × (−b) = +ab  |  (−a) × (+b) = −ab', symbols: 'a, b = positive integers', units: 'Dimensionless', example: '(−4) × (−6) = +24 and (−4) × 6 = −24.' },
        { name: 'Distributive Property', expr: 'a × (b + c) = ab + ac', symbols: 'a, b, c = integers', units: 'Dimensionless', example: '7 × 102 = 7 × (100 + 2) = 700 + 14 = 714.' }
      ],
      questions: [
        q('Evaluate: (−8) + 15 − (−3)', ['10', '4', '−10', '20'], 0, '−8 + 15 = 7, and 7 − (−3) = 7 + 3 = 10.', { eq: '(−8) + 15 − (−3)' }),
        q('What is (−6) × (−7)?', ['42', '−42', '13', '−13'], 0, 'Negative × Negative = Positive ⇒ 6 × 7 = 42.'),
        q('Using BODMAS, solve: 20 − 4 × 3 + 2', ['10', '50', '6', '14'], 0, 'Multiply first: 4 × 3 = 12. Then 20 − 12 + 2 = 10.', { eq: '20 − 4 × 3 + 2' }),
        q('What is the additive inverse of −19?', ['19', '−19', '0', '1/19'], 0, 'Adding 19 to −19 gives 0, so the additive inverse is 19.'),
        q('Find the product of (−2) × (−3) × (−4).', ['−24', '24', '−9', '12'], 0, 'Three (odd count) negative factors yield a negative product: −24.'),
        q('Evaluate: 48 ÷ (−6) + 5', ['−3', '3', '−13', '13'], 0, '48 ÷ (−6) = −8; −8 + 5 = −3.', { isPyq: true, pyqTag: 'NCERT Core' })
      ]
    },
    {
      id: 'c68_m_2', classBucket: 'c68', subject: 'maths', chapterNo: 2, totalQuestions: 6,
      title: 'Fractions, Decimals & Percentages', title_hi: 'भिन्न, दशमलव एवं प्रतिशत',
      summary: 'Comparing fractions, reciprocals, decimals, and percent change.',
      summary_hi: 'भिन्नों की तुलना, व्युत्क्रम, दशमलव और प्रतिशत गणना।',
      intro: 'Fractions, decimals, and percentages are three ways of expressing the same ratio. Converting fluidly saves huge time in school exams.',
      concepts: ['To divide fractions, multiply by the reciprocal', 'Percent means "out of 100"', 'Discount % is always calculated on Marked Price (MP)'],
      notes: ['½ = 0.5 = 50%, ¼ = 0.25 = 25%, ¾ = 0.75 = 75%.', 'Always reduce fractions to lowest terms before final answers.'],
      examPoints: ['Percent increase/decrease divides by the ORIGINAL value, never the new value.'],
      formulas: [
        { name: 'Fraction Division', expr: '(a/b) ÷ (c/d) = (a/b) × (d/c)', symbols: 'b, c, d ≠ 0', units: 'Ratio', example: '(2/3) ÷ (4/9) = (2/3) × (9/4) = 3/2.' },
        { name: 'Percentage Change', expr: '% Change = ((New − Old) / Old) × 100', symbols: 'Old = base value', units: '%', example: 'From 50 to 60: (10/50) × 100 = 20% increase.' }
      ],
      questions: [
        q('Convert 3/4 into a percentage.', ['75%', '60%', '34%', '80%'], 0, '3/4 × 100 = 75%.'),
        q('What is (2/5) ÷ (4/15)?', ['3/2', '8/75', '2/3', '5/6'], 0, '(2/5) × (15/4) = 30/20 = 3/2.'),
        q('Find 20% of 250.', ['50', '25', '40', '60'], 0, '10% of 250 = 25, so 20% = 50.'),
        q('A shirt price rises from ₹400 to ₹460. Find the % increase.', ['15%', '13%', '60%', '20%'], 0, 'Increase = 60. (60/400) × 100 = 15%.', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('Write 0.375 as a fraction in simplest form.', ['3/8', '3/4', '37/100', '5/12'], 0, '375/1000 divided by 125 equals 3/8.'),
        q('What is 1.5 × 0.4?', ['0.6', '6.0', '0.06', '1.9'], 0, '15 × 4 = 60; place 2 decimal digits → 0.60 = 0.6.')
      ]
    },
    {
      id: 'c68_m_3', classBucket: 'c68', subject: 'maths', chapterNo: 3, totalQuestions: 6,
      title: 'Simple Equations & Perimeter/Area', title_hi: 'सरल समीकरण एवं परिमाप-क्षेत्रफल',
      summary: 'Solving linear equations and finding area/perimeter of shapes.',
      summary_hi: 'रैखिक समीकरण हल करना तथा आकृतियों का क्षेत्रफल व परिमाप।',
      intro: 'Algebra turns word puzzles into equations, while mensuration connects numbers to physical lengths and flat surfaces.',
      concepts: ['Keep an equation balanced by doing the same operation on both sides', 'Perimeter measures boundary length; Area measures inside space'],
      notes: ['Triangle area = ½ × base × height.', 'Rectangle perimeter = 2(l + b); Area = l × b.'],
      examPoints: ['Always write units: cm/m for perimeter and cm²/m² for area.'],
      formulas: [
        { name: 'Rectangle & Triangle', expr: 'P = 2(l + b)  |  A_rect = l × b  |  A_tri = ½bh', symbols: 'l = length, b = breadth/base, h = height', units: 'P in m/cm, A in m²/cm²', example: 'Rectangle 8 cm × 5 cm: P = 26 cm, A = 40 cm².' },
        { name: 'Simple Interest', expr: 'SI = (P × R × T) / 100', symbols: 'P = Principal, R = Rate %, T = Time (yrs)', units: '₹', example: '₹1000 at 5% for 2 yrs: SI = ₹100.' }
      ],
      questions: [
        q('Solve for x: 3x + 5 = 20', ['5', '6', '4', '15'], 0, '3x = 15 ⇒ x = 5.', { eq: '3x + 5 = 20' }),
        q('Perimeter of a rectangle of length 12 cm and breadth 7 cm:', ['38 cm', '84 cm', '19 cm', '34 cm'], 0, '2 × (12 + 7) = 38 cm.'),
        q('Area of a triangle with base 10 cm and height 6 cm:', ['30 cm²', '60 cm²', '16 cm²', '20 cm²'], 0, '½ × 10 × 6 = 30 cm².'),
        q('Find Simple Interest on ₹2000 at 6% p.a. for 3 years.', ['₹360', '₹120', '₹240', '₹480'], 0, 'SI = (2000 × 6 × 3)/100 = ₹360.', { isPyq: true, pyqTag: 'School Exam' }),
        q('Solve: 2(x − 3) = 14', ['10', '7', '8', '4'], 0, 'x − 3 = 7 ⇒ x = 10.'),
        q('If a square has perimeter 36 m, what is its area?', ['81 m²', '36 m²', '18 m²', '144 m²'], 0, 'Side = 36/4 = 9 m ⇒ Area = 9² = 81 m².')
      ]
    },

    // ================= CLASSES 6–8: SCIENCE (UNIFIED) =================
    {
      id: 'c68_s_1', classBucket: 'c68', subject: 'science', chapterNo: 1, totalQuestions: 6,
      title: 'Food, Nutrition & Components', title_hi: 'भोजन, पोषण एवं घटक',
      summary: 'Carbohydrates, proteins, vitamins, minerals & deficiency diseases.',
      summary_hi: 'कार्बोहाइड्रेट, प्रोटीन, विटामिन, खनिज और अभाव रोग।',
      intro: 'A balanced diet supplies energy, builds body tissues, and protects us from deficiency diseases.',
      concepts: ['Carbohydrates and fats are energy-giving foods', 'Proteins are body-building nutrients', 'Vitamins and minerals protect against disease'],
      notes: ['Iodine turns starch blue-black.', 'Vitamin C prevents scurvy; Vitamin D prevents rickets; Iron prevents anaemia.'],
      examPoints: ['Deficiency table (Vitamin A/B1/C/D, Iron, Iodine) is a top school exam question.'],
      formulas: [
        { name: 'Starch Test', expr: 'Starch + Iodine solution → Blue-Black colour', symbols: 'Chemical food test', units: 'Visual observation', example: 'Potato slice turns blue-black with iodine drops.' },
        { name: 'Key Deficiencies', expr: 'Vit A→Night blindness | Vit C→Scurvy | Vit D→Rickets', symbols: 'Water/fat-soluble vitamins', units: 'Concept rule', example: 'Citrus fruits prevent scurvy.' }
      ],
      questions: [
        q('Which reagent tests for the presence of starch in food?', ['Iodine solution', 'Benedict solution', 'Copper sulphate alone', 'Vinegar'], 0, 'Starch turns blue-black when dilute iodine solution is added.'),
        q('Deficiency of Vitamin C causes:', ['Scurvy', 'Rickets', 'Goitre', 'Anaemia'], 0, 'Vitamin C deficiency leads to bleeding gums (scurvy).', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('Which nutrient is mainly responsible for body building and repair?', ['Proteins', 'Carbohydrates', 'Roughage', 'Water'], 0, 'Proteins help grow and repair body tissues.'),
        q('Goitre is caused by deficiency of:', ['Iodine', 'Calcium', 'Iron', 'Vitamin B1'], 0, 'Iodine is needed for thyroid hormone synthesis.'),
        q('Which vitamin helps the body absorb calcium for strong bones?', ['Vitamin D', 'Vitamin A', 'Vitamin C', 'Vitamin K'], 0, 'Vitamin D prevents rickets and strengthens bones.'),
        q('Dietary fibre (roughage) helps mainly in:', ['Smooth digestion & bowel movement', 'Giving instant energy', 'Building muscles', 'Clotting blood'], 0, 'Roughage adds bulk and helps remove undigested food.')
      ]
    },
    {
      id: 'c68_s_2', classBucket: 'c68', subject: 'science', chapterNo: 2, totalQuestions: 6,
      title: 'Motion, Force & Pressure', title_hi: 'गति, बल एवं दाब',
      summary: 'Speed, uniform motion, contact/non-contact forces & pressure.',
      summary_hi: 'चाल, एकसमान गति, संपर्क व असंपर्क बल तथा दाब।',
      intro: 'Every push or pull is a force. Understanding how speed, friction, and pressure act makes everyday physics intuitive.',
      concepts: ['Speed = Distance / Time (SI unit m/s)', 'Friction opposes relative motion between two surfaces', 'Pressure = Force / Area (SI unit Pascal, Pa)'],
      notes: ['Smaller contact area produces larger pressure (e.g., sharp knife).', 'Gravity and magnetism are non-contact forces.'],
      examPoints: ['Convert km/h to m/s by multiplying by 5/18.'],
      formulas: [
        { name: 'Speed & Distance', expr: 'v = d / t', symbols: 'v = speed, d = distance, t = time', units: 'm/s', example: '120 m in 6 s ⇒ v = 20 m/s.' },
        { name: 'Pressure', expr: 'P = F / A', symbols: 'P = pressure, F = force, A = area', units: 'Pascal (Pa = N/m²)', example: '20 N on 4 m² ⇒ P = 5 Pa.' }
      ],
      questions: [
        q('What is the SI unit of speed?', ['m/s', 'km/h', 'm/s²', 'N'], 0, 'Distance in metres divided by time in seconds gives m/s.'),
        q('A cyclist covers 150 m in 10 s. What is the speed?', ['15 m/s', '1.5 m/s', '1500 m/s', '10 m/s'], 0, 'v = 150 / 10 = 15 m/s.'),
        q('Which of the following is a non-contact force?', ['Gravitational force', 'Frictional force', 'Muscular force', 'Normal push'], 0, 'Gravity acts at a distance without physical contact.'),
        q('SI unit of pressure is:', ['Pascal (Pa)', 'Newton (N)', 'Joule (J)', 'Watt (W)'], 0, '1 Pascal = 1 N/m².', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('Why do school bags have wide straps?', ['To reduce pressure on shoulders', 'To increase pressure', 'To increase friction', 'To reduce weight'], 0, 'Increasing area reduces pressure (P = F/A).'),
        q('Convert 36 km/h to m/s.', ['10 m/s', '20 m/s', '18 m/s', '5 m/s'], 0, '36 × 5/18 = 10 m/s.')
      ]
    },
    {
      id: 'c68_s_3', classBucket: 'c68', subject: 'science', chapterNo: 3, totalQuestions: 6,
      title: 'Cell — Structure & Functions', title_hi: 'कोशिका — संरचना एवं कार्य',
      summary: 'Plant vs animal cells, nucleus, mitochondria & cell wall.',
      summary_hi: 'पादप व जंतु कोशिका में अंतर, केंद्रक और कोशिकांग।',
      intro: 'The cell is the basic structural and functional unit of all living organisms, discovered by Robert Hooke in 1665.',
      concepts: ['Plant cells have a rigid cell wall & chloroplasts', 'Nucleus controls cell activities and carries genetic material', 'Mitochondria release energy as ATP'],
      notes: ['Cytoplasm holds cell organelles.', 'Vacuoles are large in mature plant cells and small/absent in animal cells.'],
      examPoints: ['Memorize 3 clear differences between plant cells and animal cells.'],
      formulas: [
        { name: 'Plant vs Animal Cell', expr: 'Plant: Cell Wall + Chloroplast + Large Vacuole', symbols: 'Key structural differences', units: 'Biology rule', example: 'Cell wall gives plants rigid shape.' }
      ],
      questions: [
        q('Who first observed and named the "cell"?', ['Robert Hooke', 'Charles Darwin', 'Isaac Newton', 'Louis Pasteur'], 0, 'Robert Hooke observed cork cells in 1665.'),
        q('Which structure is present ONLY in plant cells (not animal cells)?', ['Cell wall', 'Cell membrane', 'Nucleus', 'Cytoplasm'], 0, 'Plant cells possess a cellulose cell wall outside the membrane.', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('Which organelle is called the "powerhouse of the cell"?', ['Mitochondria', 'Ribosome', 'Vacuole', 'Golgi body'], 0, 'Mitochondria generate ATP energy.'),
        q('Which green plastid helps plants perform photosynthesis?', ['Chloroplast', 'Nucleolus', 'Lysosome', 'Centrosome'], 0, 'Chloroplasts contain chlorophyll.'),
        q('The jelly-like fluid filling the cell is called:', ['Cytoplasm', 'Plasma', 'Lymph', 'Xylem'], 0, 'Cytoplasm surrounds organelles inside the cell membrane.'),
        q('Which part acts as the control centre of the cell?', ['Nucleus', 'Cell wall', 'Vacuole', 'Stomata'], 0, 'The nucleus directs cell functions and contains chromosomes.')
      ]
    },

    // ================= CLASSES 6–8: SOCIAL SCIENCE (SST) =================
    {
      id: 'c68_sst_1', classBucket: 'c68', subject: 'sst', chapterNo: 1, totalQuestions: 5,
      title: 'Indian Constitution & Democracy', title_hi: 'भारतीय संविधान एवं लोकतंत्र',
      summary: 'Preamble, Fundamental Rights & basic democratic principles.',
      summary_hi: 'प्रस्तावना, मौलिक अधिकार और लोकतंत्र के मूल सिद्धांत।',
      intro: 'The Indian Constitution is the supreme law of India, guaranteeing equality, freedom, and justice to every citizen.',
      concepts: ['Adopted on 26 Nov 1949; came into force on 26 Jan 1950', 'Three organs: Legislature, Executive, Judiciary', 'Six Fundamental Rights protect citizens'],
      notes: ['Dr. B. R. Ambedkar was Chairman of the Drafting Committee.', 'Universal Adult Franchise grants voting rights to all citizens aged 18+.'],
      examPoints: ['Know the difference between Republic Day (26 Jan 1950) and Independence Day (15 Aug 1947).'],
      formulas: [
        { name: 'Key Constitutional Dates', expr: '26 Nov 1949 (Adopted)  |  26 Jan 1950 (Enforced)', symbols: 'Historical milestones', units: 'Timeline', example: '26 January is celebrated as Republic Day.' }
      ],
      questions: [
        q('When did the Constitution of India come into effect?', ['26 January 1950', '15 August 1947', '26 November 1949', '2 October 1950'], 0, 'It came into force on 26 January 1950 (Republic Day).', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('Who chaired the Drafting Committee of the Indian Constitution?', ['Dr. B. R. Ambedkar', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Sardar Patel'], 0, 'Dr. B. R. Ambedkar chaired the Drafting Committee.'),
        q('Which organ of government interprets laws and delivers justice?', ['Judiciary', 'Legislature', 'Executive', 'Panchayat'], 0, 'The Judiciary ensures laws follow the Constitution.'),
        q('What is the minimum voting age in India?', ['18 years', '21 years', '16 years', '25 years'], 0, 'Universal Adult Franchise allows citizens aged 18 and above to vote.'),
        q('How many Fundamental Rights does the Indian Constitution guarantee?', ['6', '5', '7', '10'], 0, 'Currently there are 6 Fundamental Rights.')
      ]
    },
    {
      id: 'c68_sst_2', classBucket: 'c68', subject: 'sst', chapterNo: 2, totalQuestions: 5,
      title: 'Earth, Latitudes & Resources', title_hi: 'पृथ्वी, अक्षांश एवं संसाधन',
      summary: 'Equator, Tropics, renewable vs non-renewable resources.',
      summary_hi: 'भूमध्य रेखा, कर्क/मकर रेखा और नवीकरणीय संसाधन।',
      intro: 'Geography explains how Earth’s tilt, latitudes, and natural resources shape climate and human life.',
      concepts: ['Equator is at 0° latitude', 'Tropic of Cancer passes through India (23.5° N)', 'Renewable resources replenish naturally (solar, wind)'],
      notes: ['Greenwich Prime Meridian is 0° longitude.', 'Conservation means using resources wisely for future generations.'],
      examPoints: ['Distinguish latitudes (horizontal circles) from longitudes (vertical semicircles).'],
      formulas: [
        { name: 'Key Lines of Latitude', expr: 'Equator 0° | Cancer 23.5°N | Capricorn 23.5°S', symbols: 'Global reference grid', units: 'Degrees', example: 'Tropic of Cancer passes through 8 Indian states.' }
      ],
      questions: [
        q('Which line of latitude passes through the middle of India?', ['Tropic of Cancer (23.5° N)', 'Tropic of Capricorn', 'Arctic Circle', 'Equator'], 0, 'The Tropic of Cancer runs through central India.'),
        q('Which of these is a renewable resource?', ['Solar energy', 'Coal', 'Petroleum', 'Natural gas'], 0, 'Solar energy replenishes continuously.'),
        q('The Prime Meridian passes through:', ['Greenwich (London)', 'New Delhi', 'Paris', 'Tokyo'], 0, '0° longitude passes through Greenwich, UK.'),
        q('How many time zones/degrees correspond to 1 hour of Earth’s rotation?', ['15°', '10°', '24°', '30°'], 0, '360° ÷ 24 hours = 15° per hour.', { isPyq: true, pyqTag: 'NCERT Core' }),
        q('The Equator lies at what degree of latitude?', ['0°', '23.5°', '66.5°', '90°'], 0, 'The Equator is 0° latitude.')
      ]
    },

    // ================= CLASSES 6–8: ENGLISH =================
    {
      id: 'c68_e_1', classBucket: 'c68', subject: 'english', chapterNo: 1, totalQuestions: 5,
      title: 'Tenses & Subject-Verb Agreement', title_hi: 'काल (Tenses) एवं वाक्य संरचना',
      summary: 'Simple, continuous & perfect tenses with agreement rules.',
      summary_hi: 'सरल, सतत और पूर्ण काल तथा कर्ता-क्रिया सहमति।',
      intro: 'Clear tense usage and matching singular/plural verbs make English writing accurate and high-scoring.',
      concepts: ['Singular subjects take singular verbs (She plays)', 'Present Continuous: is/am/are + verb-ing', 'Past Simple uses V2 form (She wrote a letter)'],
      notes: ['With "he/she/it" in Present Simple, add -s/-es to the verb.', 'With "did", always use base verb V1 (Did she go?).'],
      examPoints: ['Never combine "did" with past form (wrong: "did went").'],
      formulas: [
        { name: 'Present Tense Structures', expr: 'Simple: S + V1(s/es) | Continuous: is/am/are + V-ing', symbols: 'S = Subject, V = Verb', units: 'Grammar rule', example: 'He reads daily. / They are reading now.' }
      ],
      questions: [
        q('Choose the correct verb: "She ____ to school every day."', ['walks', 'walk', 'walking', 'walked'], 0, 'Singular third-person subject "She" takes "walks" in Simple Present.'),
        q('Choose the correct sentence:', ['Did he finish his homework?', 'Did he finished his homework?', 'Does he finished his homework?', 'Did he finishes?'], 0, 'Always use base verb (V1) after "did".', { isPyq: true, pyqTag: 'Grammar Core' }),
        q('Fill in the blank: "Neither Riya nor her friends ____ coming."', ['are', 'is', 'was', 'has'], 0, 'With "neither...nor", verb agrees with the nearer subject ("friends" → are).'),
        q('Identify the tense: "They are playing cricket."', ['Present Continuous', 'Simple Present', 'Past Continuous', 'Present Perfect'], 0, '"are + V-ing" indicates Present Continuous.'),
        q('Past tense form of the verb "teach" is:', ['taught', 'teached', 'teaching', 'teaches'], 0, '"Teach" is an irregular verb: teach → taught → taught.')
      ]
    },
    {
      id: 'c68_e_2', classBucket: 'c68', subject: 'english', chapterNo: 2, totalQuestions: 5,
      title: 'Articles, Prepositions & Vocabulary', title_hi: 'आर्टिकल्स, प्रीपोज़िशन एवं शब्दावली',
      summary: 'Correct use of a/an/the, in/on/at, synonyms & antonyms.',
      summary_hi: 'a/an/the, in/on/at का सही प्रयोग तथा पर्यायवाची-विलोम।',
      intro: 'Articles depend on sound (not spelling), and prepositions depend on exact time or place context.',
      concepts: ['Use "an" before vowel sounds (an hour, an honest boy)', 'Use "the" for specific/unique things (the sun)', 'Time: AT exact time, ON days/dates, IN months/years'],
      notes: ['"a university" uses "a" because it starts with a /y/ consonant sound.'],
      examPoints: ['Focus on pronunciation when choosing between "a" and "an".'],
      formulas: [
        { name: 'Prepositions of Time', expr: 'AT (5 PM)  |  ON (Monday)  |  IN (July / 2026)', symbols: 'Precision hierarchy', units: 'Grammar rule', example: 'The exam is on Monday at 9 AM in March.' }
      ],
      questions: [
        q('Fill in: "He is ____ honest student."', ['an', 'a', 'the', 'no article'], 0, '"Honest" starts with a silent h (vowel sound /o/), so use "an".', { isPyq: true, pyqTag: 'Grammar Core' }),
        q('Fill in: "The train arrives ____ 6:30 PM."', ['at', 'on', 'in', 'by of'], 0, 'Use "at" for exact clock times.'),
        q('Choose the antonym of "Generous":', ['Selfish', 'Kind', 'Helpful', 'Brave'], 0, '"Selfish" is the opposite of generous.'),
        q('Fill in: "She was born ____ 15 August."', ['on', 'at', 'in', 'to'], 0, 'Use "on" for specific dates and days.'),
        q('Choose the synonym of "Rapid":', ['Fast', 'Slow', 'Weak', 'Silent'], 0, '"Rapid" means very fast or quick.')
      ]
    },

    // ================= CLASSES 6–8: IQ & REASONING =================
    {
      id: 'c68_iq_1', classBucket: 'c68', subject: 'iq', chapterNo: 1, totalQuestions: 5,
      title: 'Number Patterns & Series', title_hi: 'संख्या पैटर्न एवं शृंखला',
      summary: 'Spotting gaps, squares, doubling & alternating patterns.',
      summary_hi: 'अंतर, वर्ग, दोगुना और एकांतर संख्या पैटर्न पहचानें।',
      intro: 'Every number series hides a simple rule. Always check the difference between consecutive terms first.',
      concepts: ['Constant difference: arithmetic pattern (+d)', 'Growing difference: +2, +3, +4 or +3, +5, +7', 'Squares: 1, 4, 9, 16, 25, 36...'],
      notes: ['If numbers jump fast, test multiplication (×2, ×3).'],
      examPoints: ['Write differences underneath the sequence before guessing.'],
      formulas: [
        { name: 'Perfect Squares Quick List', expr: '1, 4, 9, 16, 25, 36, 49, 64, 81, 100', symbols: 'n² for n = 1 to 10', units: 'Pattern hint', example: 'Next after 25, 36, 49 is 64.' }
      ],
      questions: [
        q('Complete the series: 3, 6, 12, 24, ?', ['48', '36', '30', '42'], 0, 'Each term doubles (×2): 24 × 2 = 48.'),
        q('Complete the series: 2, 5, 10, 17, 26, ?', ['37', '35', '39', '36'], 0, 'Differences are +3, +5, +7, +9, next is +11 ⇒ 26 + 11 = 37.', { isPyq: true, pyqTag: 'Olympiad' }),
        q('Find the odd one out: 9, 16, 25, 30, 36', ['30', '9', '16', '25'], 0, 'All others are perfect squares; 30 is not.'),
        q('If CAT = 24 (3+1+20), what is DOG?', ['26', '24', '28', '22'], 0, 'D=4, O=15, G=7 ⇒ 4 + 15 + 7 = 26.'),
        q('Next number: 5, 10, 20, 35, 55, ?', ['80', '75', '85', '70'], 0, 'Differences: +5, +10, +15, +20, next +25 ⇒ 55 + 25 = 80.')
      ]
    },

    // ================= CLASSES 9–10: MATHEMATICS =================
    {
      id: 'c910_m_1', classBucket: 'c910', subject: 'maths', chapterNo: 1, totalQuestions: 6,
      title: 'Real Numbers & Polynomials', title_hi: 'वास्तविक संख्याएँ एवं बहुपद',
      summary: 'HCF × LCM identity, irrational proofs & zeroes of polynomials.',
      summary_hi: 'HCF × LCM नियम, अपरिमेय संख्याएँ और बहुपद के शून्यक।',
      intro: 'Strong fundamentals in HCF/LCM and polynomial roots unlock algebra and Board exam marks.',
      concepts: ['For two positive integers: HCF(a, b) × LCM(a, b) = a × b', 'Quadratic polynomial ax² + bx + c has at most 2 real zeroes', 'Sum of zeroes α + β = −b/a; Product αβ = c/a'],
      notes: ['√2, √3, √5 are irrational numbers.', 'A graph intersecting the x-axis k times has k real zeroes.'],
      examPoints: ['HCF × LCM = Product holds ONLY for two numbers, not three.'],
      formulas: [
        { name: 'HCF–LCM Relation', expr: 'HCF(a, b) × LCM(a, b) = a × b', symbols: 'a, b = positive integers', units: 'Number theory', example: 'HCF(6,20)=2, LCM=60 ⇒ 2×60 = 120 = 6×20.' },
        { name: 'Zeroes of Quadratic', expr: 'α + β = −b/a  |  αβ = c/a', symbols: 'p(x) = ax² + bx + c (a ≠ 0)', units: 'Algebra', example: 'For x² − 5x + 6: sum = 5, product = 6.' }
      ],
      questions: [
        q('If HCF(12, 18) = 6, find LCM(12, 18).', ['36', '24', '72', '18'], 0, 'LCM = (12 × 18) / 6 = 36.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Find the sum of zeroes of p(x) = 2x² − 8x + 6.', ['4', '−4', '3', '−3'], 0, 'α + β = −b/a = −(−8)/2 = 4.'),
        q('Product of zeroes of x² + 7x + 10 is:', ['10', '−7', '7', '−10'], 0, 'αβ = c/a = 10/1 = 10.'),
        q('Which of the following is an irrational number?', ['√5', '√9', '0.25', '22/7'], 0, '5 is not a perfect square, so √5 is irrational.'),
        q('The prime factorization of 140 is:', ['2² × 5 × 7', '2 × 5² × 7', '2² × 3 × 7', '4 × 35'], 0, '140 = 4 × 5 × 7 = 2² × 5 × 7.'),
        q('A cubic polynomial can have at most how many real zeroes?', ['3', '2', '1', '4'], 0, 'A polynomial of degree n has at most n zeroes.')
      ]
    },
    {
      id: 'c910_m_2', classBucket: 'c910', subject: 'maths', chapterNo: 2, totalQuestions: 6,
      title: 'Linear & Quadratic Equations', title_hi: 'रैखिक एवं द्विघात समीकरण',
      summary: 'Discriminant D = b²−4ac, nature of roots & consistent lines.',
      summary_hi: 'विविक्तकर, मूलों की प्रकृति और रैखिक समीकरण युग्म।',
      intro: 'Solving pairs of linear equations and classifying quadratic roots are among the highest-weightage Class 10 Board chapters.',
      concepts: ['D > 0: 2 distinct real roots; D = 0: equal roots; D < 0: no real roots', 'Parallel lines: a₁/a₂ = b₁/b₂ ≠ c₁/c₂ (no solution)', 'Intersecting lines: a₁/a₂ ≠ b₁/b₂ (unique solution)'],
      notes: ['Always rewrite equations in standard form ax² + bx + c = 0 before identifying a, b, c.'],
      examPoints: ['Find k for equal roots by setting b² − 4ac = 0.'],
      formulas: [
        { name: 'Quadratic Formula', expr: 'x = (−b ± √(b² − 4ac)) / 2a', symbols: 'D = b² − 4ac (Discriminant)', units: 'Algebra', example: 'x² − 5x + 6 = 0 ⇒ D=1 ⇒ x = 3, 2.' },
        { name: 'Pair Consistency Check', expr: 'a₁/a₂ ≠ b₁/b₂ ⇒ Unique Solution', symbols: 'aᵢx + bᵢy + cᵢ = 0', units: 'Coordinate rule', example: 'Intersecting lines meet at 1 point.' }
      ],
      questions: [
        q('Find the discriminant of 2x² − 4x + 3 = 0.', ['−8', '8', '40', '0'], 0, 'D = (−4)² − 4(2)(3) = 16 − 24 = −8 (no real roots).', { isPyq: true, pyqTag: 'Board Core' }),
        q('For what value of k does x² + kx + 9 = 0 have equal real roots?', ['±6', '3', '9', '±3'], 0, 'Set D = k² − 36 = 0 ⇒ k = ±6.'),
        q('Solve for x: x² − 9x + 20 = 0', ['4 and 5', '2 and 10', '−4 and −5', '1 and 20'], 0, 'Factor: (x − 4)(x − 5) = 0 ⇒ x = 4, 5.'),
        q('Lines with a₁/a₂ = b₁/b₂ ≠ c₁/c₂ are:', ['Parallel (no solution)', 'Intersecting', 'Coincident', 'Perpendicular'], 0, 'Same slope but different intercept means parallel lines.'),
        q('If x + y = 10 and x − y = 4, what is x?', ['7', '3', '6', '5'], 0, 'Add both equations: 2x = 14 ⇒ x = 7.'),
        q('Nature of roots for D = 0 is:', ['Two equal real roots', 'No real roots', 'Two distinct roots', 'Imaginary roots'], 0, 'When D = 0, both roots equal −b/(2a).')
      ]
    },
    {
      id: 'c910_m_3', classBucket: 'c910', subject: 'maths', chapterNo: 3, totalQuestions: 6,
      title: 'Trigonometry & Identities', title_hi: 'त्रिकोणमिति एवं सर्वसमिकाएँ',
      summary: 'Standard angle ratios (0°–90°) and Pythagorean identities.',
      summary_hi: 'मानक कोण अनुपात और त्रिकोणमितीय सर्वसमिकाएँ।',
      intro: 'Trigonometry links acute angles of a right triangle to side ratios and powers Heights & Distances applications.',
      concepts: ['sin θ = P/H, cos θ = B/H, tan θ = P/B', 'sin²θ + cos²θ = 1', '1 + tan²θ = sec²θ'],
      notes: ['sin 30° = ½, cos 60° = ½, tan 45° = 1, sin 60° = √3/2.', 'Angle of elevation looks up from horizontal; depression looks down.'],
      examPoints: ['Memorize the 0°, 30°, 45°, 60°, 90° table cleanly.'],
      formulas: [
        { name: 'Pythagorean Identity', expr: 'sin²θ + cos²θ = 1  |  sec²θ − tan²θ = 1', symbols: 'θ = angle', units: 'Dimensionless', example: 'If sin θ = 3/5, cos θ = √(1 − 9/25) = 4/5.' },
        { name: 'Standard Values', expr: 'sin 30°=½ | cos 60°=½ | tan 45°=1 | tan 60°=√3', symbols: 'Exact Board ratios', units: 'Ratio', example: '2 tan²45° = 2(1)² = 2.' }
      ],
      questions: [
        q('What is the value of sin²30° + cos²30°?', ['1', '0', '1/2', '√3/2'], 0, 'By identity sin²θ + cos²θ = 1 for every angle θ.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Evaluate: 2 tan 45° + cos 60°', ['2.5', '1.5', '3', '2'], 0, '2(1) + 0.5 = 2.5.'),
        q('If sin A = 3/5 (acute), find cos A.', ['4/5', '3/4', '5/4', '2/5'], 0, 'cos A = √(1 − 9/25) = √(16/25) = 4/5.'),
        q('What is tan 60°?', ['√3', '1/√3', '1', '0'], 0, 'tan 60° = sin 60° / cos 60° = (√3/2)/(1/2) = √3.'),
        q('Simplify: sec²θ − tan²θ', ['1', '0', 'sin²θ', '−1'], 0, 'Standard identity: 1 + tan²θ = sec²θ ⇒ sec²θ − tan²θ = 1.'),
        q('A 10 m tall pole casts a 10 m shadow. Sun’s angle of elevation is:', ['45°', '30°', '60°', '90°'], 0, 'tan θ = 10/10 = 1 ⇒ θ = 45°.')
      ]
    },

    // ================= CLASSES 9–10: SCIENCE (with Physics/Chemistry/Biology tags) =================
    {
      id: 'c910_s_1', classBucket: 'c910', subject: 'science', sciTag: 'physics', chapterNo: 1, totalQuestions: 6,
      title: 'Light: Reflection & Refraction', title_hi: 'प्रकाश: परावर्तन एवं अपवर्तन',
      summary: 'Mirror & lens formulas, magnification, refractive index & power.',
      summary_hi: 'दर्पण व लेंस सूत्र, आवर्धन और लेंस की क्षमता।',
      intro: 'Ray optics describes how mirrors reflect and lenses bend light to form real or virtual images.',
      concepts: ['Mirror formula: 1/f = 1/v + 1/u', 'Lens formula: 1/f = 1/v − 1/u', 'Power of lens P = 1/f (in metres), unit dioptre (D)'],
      notes: ['Convex lens has +f; concave lens has −f.', 'Object distance u is always negative in Cartesian sign convention.'],
      examPoints: ['Convert focal length from cm to m before finding power in Dioptre!'],
      formulas: [
        { name: 'Mirror & Lens Formula', expr: 'Mirror: 1/f = 1/v + 1/u  |  Lens: 1/f = 1/v − 1/u', symbols: 'f = focal length, v = image, u = object', units: 'm or cm consistently', example: 'Lens f=+20 cm ⇒ P = 1/0.20 = +5 D.' },
        { name: 'Lens Power', expr: 'P = 1 / f (in m)', symbols: 'P = power', units: 'Dioptre (D = m⁻¹)', example: 'f = −50 cm = −0.5 m ⇒ P = −2 D.' }
      ],
      questions: [
        q('A convex lens has focal length +25 cm. What is its power?', ['+4 D', '+0.04 D', '−4 D', '+2.5 D'], 0, 'f = +0.25 m ⇒ P = 1/0.25 = +4 D.', { isPyq: true, pyqTag: 'Board Core' }),
        q('In the Cartesian sign convention, object distance u is always:', ['Negative', 'Positive', 'Zero', 'Infinite'], 0, 'Objects are placed to the left of the lens/mirror, so u < 0.'),
        q('Which mirror is used as a rear-view mirror in vehicles?', ['Convex mirror', 'Concave mirror', 'Plane mirror', 'Cylindrical mirror'], 0, 'Convex mirrors always form erect, diminished images with a wider field of view.'),
        q('Speed of light in vacuum is approximately:', ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10⁵ m/s', '340 m/s'], 0, 'c ≈ 3 × 10⁸ m/s.'),
        q('If magnification m = −1 for a concave mirror, the image is:', ['Real, inverted & same size', 'Virtual & erect', 'Diminished & real', 'Magnified & virtual'], 0, 'Negative m = real & inverted; |m| = 1 means same size.'),
        q('Power of a concave lens of focal length 50 cm is:', ['−2 D', '+2 D', '−0.5 D', '−5 D'], 0, 'f = −0.5 m ⇒ P = 1/(−0.5) = −2 D.')
      ]
    },
    {
      id: 'c910_s_2', classBucket: 'c910', subject: 'science', sciTag: 'chemistry', chapterNo: 2, totalQuestions: 6,
      title: 'Acids, Bases, Salts & Reactions', title_hi: 'अम्ल, क्षार, लवण एवं अभिक्रियाएँ',
      summary: 'pH scale, neutralization, balancing equations & everyday salts.',
      summary_hi: 'pH स्केल, उदासीनीकरण, समीकरण संतुलन और प्रमुख लवण।',
      intro: 'Chemical reactions rearrange atoms while conserving mass. The pH scale quickly classifies acids, bases, and neutral solutions.',
      concepts: ['pH < 7 acidic, pH = 7 neutral, pH > 7 basic', 'Acid + Base → Salt + Water (Neutralization)', 'Baking soda = NaHCO₃; Washing soda = Na₂CO₃·10H₂O'],
      notes: ['Acids turn blue litmus red; bases turn red litmus blue.', 'Law of conservation of mass requires balanced equations.'],
      examPoints: ['Tooth decay starts when mouth pH drops below 5.5.'],
      formulas: [
        { name: 'Neutralization Reaction', expr: 'Acid + Base → Salt + H₂O', symbols: 'e.g., HCl + NaOH → NaCl + H₂O', units: 'Chemical eq.', example: 'Used in antacids to calm excess stomach acid.' },
        { name: 'pH Scale', expr: '0–6.9 Acidic  |  7 Neutral  |  7.1–14 Basic', symbols: '[H⁺] concentration scale', units: 'Dimensionless', example: 'Pure water has pH = 7.' }
      ],
      questions: [
        q('What is the chemical formula of baking soda?', ['NaHCO₃', 'Na₂CO₃', 'CaCO₃', 'NaOH'], 0, 'Sodium hydrogen carbonate (baking soda) is NaHCO₃.', { isPyq: true, pyqTag: 'Board Core' }),
        q('A solution turns red litmus blue. Its pH is likely:', ['10', '4', '2', '7'], 0, 'Bases turn red litmus blue and have pH > 7.'),
        q('What happens when an acid reacts with a base?', ['Neutralization (Salt + Water)', 'Combustion', 'Sublimation', 'Electrolysis'], 0, 'Acid + Base → Salt + Water.'),
        q('Which gas pops with a burning splinter when zinc reacts with dilute HCl?', ['Hydrogen (H₂)', 'Oxygen (O₂)', 'Carbon dioxide (CO₂)', 'Nitrogen (N₂)'], 0, 'Metal + Acid → Salt + H₂ gas.'),
        q('What is the pH of pure neutral water at 25°C?', ['7', '0', '14', '5.5'], 0, 'Pure water is neutral with pH = 7.'),
        q('Chemical name of Plaster of Paris is:', ['Calcium sulphate hemihydrate', 'Sodium carbonate', 'Calcium chloride', 'Magnesium hydroxide'], 0, 'CaSO₄·½H₂O.')
      ]
    },
    {
      id: 'c910_s_3', classBucket: 'c910', subject: 'science', sciTag: 'biology', chapterNo: 3, totalQuestions: 6,
      title: 'Life Processes & Heredity', title_hi: 'जैव प्रक्रम एवं आनुवंशिकता',
      summary: 'Photosynthesis, respiration, transport & Mendel’s ratios.',
      summary_hi: 'प्रकाश संश्लेषण, श्वसन, परिवहन और मेंडल के अनुपात।',
      intro: 'Living organisms sustain life through nutrition, respiration, transport, and excretion, passing traits across generations via DNA.',
      concepts: ['Chlorophyll absorbs light for photosynthesis', 'Xylem transports water; Phloem transports food', 'Mendel F₂ monohybrid phenotypic ratio = 3:1'],
      notes: ['Arteries carry blood away from heart; veins carry blood back.', 'Nephrons are the filtration units inside human kidneys.'],
      examPoints: ['Memorize the balanced photosynthesis equation and 3:1 / 9:3:3:1 ratios.'],
      formulas: [
        { name: 'Photosynthesis Equation', expr: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', symbols: 'Sunlight + Chlorophyll required', units: 'Balanced eq.', example: 'Produces glucose and releases oxygen.' }
      ],
      questions: [
        q('Which plant tissue transports water and minerals upward?', ['Xylem', 'Phloem', 'Stomata', 'Epidermis'], 0, 'Xylem conducts water from roots to leaves.', { isPyq: true, pyqTag: 'Board Core' }),
        q('What is the F₂ phenotypic ratio of Mendel’s monohybrid cross?', ['3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1', '1 : 1'], 0, 'Dominant to recessive phenotype ratio is 3:1.'),
        q('Functional filtration unit of the human kidney is:', ['Nephron', 'Neuron', 'Alveoli', 'Villus'], 0, 'Each kidney contains about a million nephrons.'),
        q('During photosynthesis, plants release which gas?', ['Oxygen (O₂)', 'Carbon dioxide (CO₂)', 'Nitrogen (N₂)', 'Methane (CH₄)'], 0, 'Splitting of water during light reaction releases O₂.'),
        q('Which vessels carry blood away from the heart under high pressure?', ['Arteries', 'Veins', 'Capillaries only', 'Lymph ducts'], 0, 'Arteries have thick elastic walls to withstand high pressure.'),
        q('Where does breakdown of pyruvate using oxygen take place?', ['Mitochondria', 'Cytoplasm', 'Nucleus', 'Cell wall'], 0, 'Aerobic respiration completes inside mitochondria.')
      ]
    },
    {
      id: 'c910_s_4', classBucket: 'c910', subject: 'science', sciTag: 'physics', chapterNo: 4, totalQuestions: 6,
      title: 'Electricity & Ohm’s Law', title_hi: 'विद्युत एवं ओम का नियम',
      summary: 'V = IR, series/parallel resistors, electric power & heating.',
      summary_hi: 'ओम का नियम, श्रेणी/समानांतर परिपथ और विद्युत शक्ति।',
      intro: 'Electricity circuits obey Ohm’s law and conservation of charge/energy. Mastering series vs parallel saves easy numerical marks.',
      concepts: ['V = I × R (constant temperature)', 'Series: R_eq = R₁ + R₂ (same current)', 'Parallel: 1/R_eq = 1/R₁ + 1/R₂ (same voltage)'],
      notes: ['Electric power P = VI = I²R = V²/R.', 'Commercial unit of energy: 1 kWh = 3.6 × 10⁶ J.'],
      examPoints: ['Always double-check whether resistors are in series or parallel!'],
      formulas: [
        { name: 'Ohm’s Law & Power', expr: 'V = I R  |  P = V I = I²R = V²/R', symbols: 'V (V), I (A), R (Ω), P (W)', units: 'SI: V, A, Ω, W', example: '12 V across 4 Ω ⇒ I = 3 A, P = 36 W.' },
        { name: 'Joule Heating', expr: 'H = I² R t', symbols: 'H = heat energy, t = time (s)', units: 'Joule (J)', example: 'Basis of electric iron and toaster coils.' }
      ],
      questions: [
        q('A 12 V battery drives current through a 4 Ω resistor. Find I.', ['3 A', '48 A', '0.33 A', '8 A'], 0, 'I = V/R = 12/4 = 3 A.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Two 6 Ω resistors connected in parallel have equivalent resistance:', ['3 Ω', '12 Ω', '6 Ω', '1.5 Ω'], 0, '1/R = 1/6 + 1/6 = 2/6 ⇒ R = 3 Ω.'),
        q('What is the SI unit of electrical resistance?', ['Ohm (Ω)', 'Volt (V)', 'Ampere (A)', 'Watt (W)'], 0, 'Resistance is measured in Ohms (Ω).'),
        q('1 kWh (unit of electrical energy) equals:', ['3.6 × 10⁶ J', '3.6 × 10³ J', '1000 J', '360 J'], 0, '1000 W × 3600 s = 3.6 × 10⁶ J.'),
        q('In a series circuit, which quantity remains the same in every resistor?', ['Electric current (I)', 'Voltage (V)', 'Resistance (R)', 'Power (P)'], 0, 'There is only one path for charge flow in series.'),
        q('Power dissipated by 2 A current through a 5 Ω resistor is:', ['20 W', '10 W', '50 W', '2.5 W'], 0, 'P = I²R = 4 × 5 = 20 W.')
      ]
    },

    // ================= CLASSES 9–10: SST =================
    {
      id: 'c910_sst_1', classBucket: 'c910', subject: 'sst', chapterNo: 1, totalQuestions: 5,
      title: 'Nationalism in India', title_hi: 'भारत में राष्ट्रवाद',
      summary: 'Satyagraha, Non-Cooperation, Salt March & Quit India milestones.',
      summary_hi: 'सत्याग्रह, असहयोग, दांडी मार्च और प्रमुख आंदोलन।',
      intro: 'Mass movements led by Mahatma Gandhi united diverse Indian communities in the struggle for independence.',
      concepts: ['Champaran (1917), Kheda & Ahmedabad (1918)', 'Non-Cooperation Movement launched in 1920–21', 'Dandi Salt March started 12 March 1930'],
      notes: ['Jallianwala Bagh massacre occurred on 13 April 1919 in Amritsar.', 'Poona Pact (1932) was signed between Gandhiji and Dr. B. R. Ambedkar.'],
      examPoints: ['Year + event matching appears in nearly every Class 10 Board paper.'],
      formulas: [
        { name: 'Key Timeline', expr: '1919 Jallianwala | 1920 Non-Coop | 1930 Dandi March | 1942 Quit India', symbols: 'Freedom struggle milestones', units: 'Years', example: 'Civil Disobedience began with breaking the salt law.' }
      ],
      questions: [
        q('In which year did Mahatma Gandhi launch the Dandi Salt March?', ['1930', '1919', '1920', '1942'], 0, 'The Salt March began on 12 March 1930.', { isPyq: true, pyqTag: 'Board Core' }),
        q('The Jallianwala Bagh massacre occurred on:', ['13 April 1919', '15 August 1947', '26 January 1930', '9 August 1942'], 0, '13 April 1919, Amritsar (Baisakhi day).'),
        q('Which pact was signed in 1932 regarding reserved seats?', ['Poona Pact', 'Lahore Pact', 'Lucknow Pact', 'Gandhi-Irwin Pact'], 0, 'Signed between Mahatma Gandhi and Dr. B. R. Ambedkar.'),
        q('Which incident led Gandhi to call off Non-Cooperation in 1922?', ['Chauri Chaura', 'Salt March', 'Rowlatt Act', 'Simon Commission'], 0, 'Violence at Chauri Chaura (UP) in Feb 1922.'),
        q('Who composed the national song "Vande Mataram"?', ['Bankim Chandra Chattopadhyay', 'Rabindranath Tagore', 'Sarojini Naidu', 'Subhas Bose'], 0, 'Composed by Bankim Chandra Chattopadhyay in Anandamath.')
      ]
    },
    {
      id: 'c910_sst_2', classBucket: 'c910', subject: 'sst', chapterNo: 2, totalQuestions: 5,
      title: 'Federalism & Resources', title_hi: 'संघवाद एवं संसाधन विकास',
      summary: 'Union/State/Concurrent lists, soil types & sustainable development.',
      summary_hi: 'संघ-राज्य-समवर्ती सूचियाँ और सतत विकास।',
      intro: 'India shares power between Union and State governments under the Constitution, while sustainable planning protects soil and water.',
      concepts: ['Union List: Defence, Currency, Foreign Affairs', 'State List: Police, Agriculture', 'Concurrent List: Education, Forests'],
      notes: ['Alluvial soil is the most widespread and fertile soil in northern plains.', 'Black soil (regur) is ideal for growing cotton.'],
      examPoints: ['Know 2 examples each from Union, State, and Concurrent Lists.'],
      formulas: [
        { name: 'Three-List System', expr: 'Union (Defence) | State (Police) | Concurrent (Education)', symbols: '7th Schedule of Constitution', units: 'Civics rule', example: 'If Concurrent laws clash, Union law prevails.' }
      ],
      questions: [
        q('Which subject belongs to the Concurrent List?', ['Education', 'Defence', 'Currency', 'Foreign Affairs'], 0, 'Both Union and State governments can legislate on Education.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Which soil type is best suited for cotton cultivation?', ['Black (Regur) soil', 'Laterite soil', 'Desert soil', 'Mountain soil'], 0, 'Black cotton soil holds moisture well.'),
        q('How many levels of government operate in India’s federal system (after 1992)?', ['Three (Union, State, Local)', 'Two only', 'One', 'Four'], 0, 'The 73rd & 74th Amendments strengthened local Panchayati Raj/Municipalities.'),
        q('Which soil covers the largest area in the northern Indian plains?', ['Alluvial soil', 'Red soil', 'Arid soil', 'Laterite soil'], 0, 'Deposited by Indus, Ganga, and Brahmaputra rivers.'),
        q('Defence and Banking fall under which list?', ['Union List', 'State List', 'Concurrent List', 'Residuary only'], 0, 'National-importance subjects stay on the Union List.')
      ]
    },

    // ================= CLASSES 9–10: ENGLISH =================
    {
      id: 'c910_e_1', classBucket: 'c910', subject: 'english', chapterNo: 1, totalQuestions: 5,
      title: 'Active–Passive & Reported Speech', title_hi: 'वाच्य परिवर्तन एवं प्रत्यक्ष-अप्रत्यक्ष कथन',
      summary: 'Converting voice, tense backshift & pronouns cleanly.',
      summary_hi: 'Active-Passive और Direct-Indirect नियम।',
      intro: 'Class 9–10 grammar heavily tests transforming Active to Passive voice and Direct to Indirect speech without shifting meaning.',
      concepts: ['Passive voice ALWAYS uses be-form + V3 (Past Participle)', 'In Reported Speech, Present Simple shifts to Past Simple', 'Universal truths do NOT change tense in indirect speech'],
      notes: ['"She wrote a song" → "A song was written by her."', '"today" → "that day", "tomorrow" → "the next day".'],
      examPoints: ['Check pronouns AND time expressions carefully in MCQ options.'],
      formulas: [
        { name: 'Voice Conversion Rule', expr: 'Active: S + V + O  →  Passive: O + be + V3 + by S', symbols: 'V3 = past participle', units: 'Grammar', example: 'He writes notes → Notes are written by him.' }
      ],
      questions: [
        q('Passive of "She painted the wall":', ['The wall was painted by her.', 'The wall is painted by her.', 'The wall painted by her.', 'The wall was painting.'], 0, 'Simple Past passive = was/were + V3.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Indirect of: He said, "I am busy today."', ['He said that he was busy that day.', 'He said that I am busy today.', 'He said he is busy that day.', 'He said he was busy today.'], 0, 'Backshift "am" → "was", "today" → "that day".'),
        q('Indirect of: The teacher said, "The Earth moves around the Sun."', ['The teacher said that the Earth moves around the Sun.', 'The teacher said the Earth moved.', 'The teacher asked if Earth moves.', 'The teacher told Earth moving.'], 0, 'Universal truths retain Simple Present tense.'),
        q('Passive of "They will complete the project":', ['The project will be completed by them.', 'The project is completed.', 'The project would completed.', 'The project was complete.'], 0, 'Future Simple passive = will be + V3.'),
        q('Reported form of "tomorrow" is:', ['the next day', 'yesterday', 'that day', 'now'], 0, '"tomorrow" shifts to "the next day" / "the following day".')
      ]
    },

    // ================= CLASSES 9–10: IQ & REASONING =================
    {
      id: 'c910_iq_1', classBucket: 'c910', subject: 'iq', chapterNo: 1, totalQuestions: 5,
      title: 'Series, Coding & Direction Sense', title_hi: 'शृंखला, कोडिंग एवं दिशा ज्ञान',
      summary: 'Alphabet shifts, Pythagoras direction problems & logic traps.',
      summary_hi: 'अक्षर कोडिंग, दिशा परीक्षण और तार्किक प्रश्न।',
      intro: 'Logical reasoning sharpens problem-solving speed and prepares you for Olympiads, NTSE, and competitive exams.',
      concepts: ['EJOTY gives alphabet positions: E=5, J=10, O=15, T=20, Y=25', 'Shortest distance uses Pythagoras: √(Δx² + Δy²)', 'Test 1st and 2nd differences on number series'],
      notes: ['Draw a tiny N-E-S-W compass for every direction question.'],
      examPoints: ['3–4–5 and 5–12–13 right-triangle triples save time in directions.'],
      formulas: [
        { name: 'Shortest Distance', expr: 'd = √(Δx² + Δy²)', symbols: 'Δx = East–West net, Δy = North–South net', units: 'Same as steps', example: '3 km North + 4 km East ⇒ d = 5 km.' }
      ],
      questions: [
        q('A girl walks 3 km North, then 4 km East. Distance from start?', ['5 km', '7 km', '6 km', '4.5 km'], 0, '√(3² + 4²) = √25 = 5 km.', { isPyq: true, pyqTag: 'NTSE Pattern' }),
        q('If BOOK is coded as CPPL, how is PEN coded?', ['QFO', 'QEN', 'OFO', 'QEM'], 0, 'Each letter shifts +1: P→Q, E→F, N→O.'),
        q('Complete: 1, 4, 9, 16, 25, ?', ['36', '30', '35', '49'], 0, 'Consecutive perfect squares: 6² = 36.'),
        q('Facing South, you turn Left. Which direction do you face now?', ['East', 'West', 'North', 'South'], 0, 'From South, turning left (counter-clockwise) faces East.'),
        q('Find the missing term: 4, 9, 19, 39, ?', ['79', '69', '59', '80'], 0, 'Rule: ×2 + 1 each step ⇒ 39 × 2 + 1 = 79.')
      ]
    },

    // ================= CLASSES 11–12 PCM & PCB: PHYSICS =================
    {
      id: 'c1112_p_1', classBucket: 'c1112', subject: 'physics', chapterNo: 1, totalQuestions: 6,
      title: 'Kinematics & Projectile Motion', title_hi: 'गतिकी एवं प्रक्षेप्य गति',
      summary: 'Equations of motion, relative velocity & projectile range.',
      summary_hi: 'गति के समीकरण, आपेक्षिक वेग और प्रक्षेप्य गति।',
      intro: 'Kinematics breaks complex 2D motion into clean horizontal (a = 0) and vertical (a = −g) equations.',
      concepts: ['Time of flight T = 2u sin θ / g', 'Max height H = u² sin²θ / (2g)', 'Range R = u² sin(2θ) / g (max at 45°)'],
      notes: ['Horizontal velocity u cos θ stays constant (ignoring air drag).', 'Angles θ and (90° − θ) give equal horizontal range.'],
      examPoints: ['At the highest point of a projectile, velocity is NOT zero — it equals u cos θ!'],
      formulas: [
        { name: 'Projectile Formulas', expr: 'R = u²sin(2θ)/g  |  H = u²sin²θ/(2g)  |  T = 2u sinθ/g', symbols: 'u = speed, θ = launch angle, g = 9.8 m/s²', units: 'R, H in m; T in s', example: 'u=20 m/s, θ=45°, g=10 ⇒ R = 40 m.' },
        { name: 'Constant Acceleration', expr: 'v = u + at  |  s = ut + ½at²  |  v² = u² + 2as', symbols: 'u, v = velocities, a = acceleration', units: 'm, m/s, m/s²', example: 'u=0, a=4, t=3 ⇒ s = 18 m.' }
      ],
      questions: [
        q('At what launch angle is the horizontal range of a projectile maximum?', ['45°', '30°', '60°', '90°'], 0, 'sin(2θ) is maximum (=1) when 2θ = 90° ⇒ θ = 45°.', { isPyq: true, pyqTag: 'Board / JEE' }),
        q('At the highest point of a projectile launched at angle θ, its speed is:', ['u cos θ', '0', 'u sin θ', 'u'], 0, 'Vertical velocity becomes 0; horizontal velocity u cos θ remains.'),
        q('A body starts from rest with a = 4 m/s². Distance covered in 5 s:', ['50 m', '20 m', '100 m', '25 m'], 0, 's = ½(4)(5²) = 50 m.'),
        q('Two angles that give the same projectile range for speed u are:', ['30° and 60°', '30° and 45°', '45° and 60°', '20° and 50°'], 0, 'Complementary angles θ and 90° − θ give equal range.'),
        q('For u = 20 m/s, θ = 30°, g = 10 m/s², find time of flight.', ['2 s', '4 s', '1 s', '3 s'], 0, 'T = 2(20)(0.5)/10 = 2 s.'),
        q('Dimensional formula of acceleration is:', ['[LT⁻²]', '[LT⁻¹]', '[MLT⁻²]', '[L²T⁻¹]'], 0, 'm/s² ⇒ [LT⁻²].')
      ]
    },
    {
      id: 'c1112_p_2', classBucket: 'c1112', subject: 'physics', chapterNo: 2, totalQuestions: 6,
      title: 'Laws of Motion & Work-Energy', title_hi: 'गति के नियम एवं कार्य-ऊर्जा प्रमेय',
      summary: 'Newton’s laws, friction, work-energy theorem & power.',
      summary_hi: 'न्यूटन के नियम, घर्षण, कार्य-ऊर्जा प्रमेय और शक्ति।',
      intro: 'Forces govern acceleration, and energy conservation lets you solve tricky mechanics problems in 2 lines.',
      concepts: ['F_net = ma = dp/dt', 'Work done W = F · d cos θ', 'Work-Energy Theorem: W_net = ΔKE = ½mv² − ½mu²'],
      notes: ['Static friction adjusts itself up to μₛN.', 'Centripetal force does zero work since it is perpendicular to velocity.'],
      examPoints: ['Doubling speed quadruples kinetic energy (KE ∝ v²).'],
      formulas: [
        { name: 'Work–Energy Theorem', expr: 'W_net = ΔKE = ½mv² − ½mu²', symbols: 'm = mass, u/v = speeds', units: 'Joule (J)', example: '2 kg moving at 4 m/s has KE = 16 J.' },
        { name: 'Friction Limit', expr: 'f_max = μₛ N', symbols: 'μₛ = coeff. of static friction, N = normal', units: 'Newton (N)', example: 'Horizontal surface: N = mg.' }
      ],
      questions: [
        q('If the speed of a moving body doubles, its kinetic energy becomes:', ['4 times', '2 times', 'Half', '8 times'], 0, 'KE = ½mv² ⇒ (2v)² gives 4× KE.', { isPyq: true, pyqTag: 'Board / NEET' }),
        q('Work done by a force perpendicular to displacement (θ = 90°) is:', ['0', 'Fd', '−Fd', '½Fd'], 0, 'cos 90° = 0 ⇒ W = 0.'),
        q('Rate of change of linear momentum equals:', ['Net force', 'Impulse', 'Velocity', 'Power'], 0, 'Newton’s 2nd law: F_net = dp/dt.'),
        q('A 3 kg object accelerates at 4 m/s². Net force acting on it:', ['12 N', '7 N', '0.75 N', '24 N'], 0, 'F = ma = 3 × 4 = 12 N.'),
        q('Which of the following is a conservative force?', ['Gravitational force', 'Kinetic friction', 'Air drag', 'Viscous force'], 0, 'Work by gravity depends only on endpoints, not path.'),
        q('SI unit of mechanical power is:', ['Watt (J/s)', 'Joule', 'Newton', 'Kilowatt-hour'], 0, 'Power = Work / Time ⇒ J/s = Watt.')
      ]
    },
    {
      id: 'c1112_p_3', classBucket: 'c1112', subject: 'physics', chapterNo: 3, totalQuestions: 6,
      title: 'Electrostatics & Capacitors', title_hi: 'स्थिर वैद्युतिकी एवं संधारित्र',
      summary: 'Coulomb’s law, electric field, Gauss law & capacitor networks.',
      summary_hi: 'कूलॉम का नियम, विद्युत क्षेत्र, गॉस प्रमेय और संधारित्र।',
      intro: 'Class 12 electrostatics builds on inverse-square forces and charge storage in capacitors.',
      concepts: ['F = k q₁q₂ / r² (k = 9 × 10⁹ N·m²/C²)', 'Series capacitors: 1/C_eq = 1/C₁ + 1/C₂', 'Parallel capacitors: C_eq = C₁ + C₂'],
      notes: ['Energy stored in capacitor U = ½CV² = Q²/(2C).', 'Electric field inside a conductor in electrostatic equilibrium is zero.'],
      examPoints: ['Capacitor series/parallel formulas are OPPOSITE to resistor formulas!'],
      formulas: [
        { name: 'Coulomb’s Law', expr: 'F = k q₁q₂ / r²', symbols: 'k = 1/(4πε₀) = 9×10⁹', units: 'Newton (N)', example: 'Force reduces to 1/4 if distance doubles.' },
        { name: 'Capacitor Energy', expr: 'U = ½ C V²', symbols: 'C = capacitance (F), V = voltage (V)', units: 'Joule (J)', example: '4 µF at 10 V ⇒ U = 200 µJ.' }
      ],
      questions: [
        q('Two 4 µF capacitors in series have equivalent capacitance:', ['2 µF', '8 µF', '4 µF', '16 µF'], 0, '1/C = 1/4 + 1/4 = 1/2 ⇒ C = 2 µF.', { isPyq: true, pyqTag: 'Board / JEE' }),
        q('If distance between two point charges doubles, electrostatic force becomes:', ['One-fourth (F/4)', 'Half (F/2)', 'Double (2F)', 'Four times (4F)'], 0, 'By inverse-square law, F ∝ 1/r².'),
        q('SI unit of capacitance is:', ['Farad (F)', 'Henry (H)', 'Tesla (T)', 'Coulomb (C)'], 0, '1 F = 1 C/V.'),
        q('Electric field inside a hollow charged metallic conductor is:', ['Zero', 'Maximum', 'Constant non-zero', 'Infinite'], 0, 'Charges reside strictly on the outer surface.'),
        q('Energy stored in a capacitor of capacitance C charged to potential V is:', ['½CV²', 'CV²', '½CV', '2CV²'], 0, 'U = ½CV² = Q²/(2C).'),
        q('SI unit of electric flux is:', ['N·m²/C', 'N/C', 'J/C', 'C/m²'], 0, 'Φ = E · A ⇒ (N/C) · m².')
      ]
    },

    // ================= CLASSES 11–12 PCM & PCB: CHEMISTRY =================
    {
      id: 'c1112_c_1', classBucket: 'c1112', subject: 'chemistry', chapterNo: 1, totalQuestions: 6,
      title: 'Mole Concept & Atomic Structure', title_hi: 'मोल संकल्पना एवं परमाणु संरचना',
      summary: 'Moles, molarity, quantum numbers & Bohr model basics.',
      summary_hi: 'मोल, मोलरता, क्वांटम संख्याएँ और बोहर मॉडल।',
      intro: 'Stoichiometry turns balanced chemical formulas into exact masses, volumes, and particle counts.',
      concepts: ['1 mole = 6.022 × 10²³ entities (Avogadro’s number)', 'n = m / M (mass / molar mass)', 'Molarity M = moles of solute / Volume in Litres'],
      notes: ['At STP, 1 mol of ideal gas occupies ≈ 22.4 L.', 'Pauli exclusion: max 2 electrons per orbital with opposite spins.'],
      examPoints: ['Convert solution volume from mL to L before calculating molarity!'],
      formulas: [
        { name: 'Moles & Molarity', expr: 'n = m / M  |  M = n / V(L)', symbols: 'm (g), M (g/mol), V (L)', units: 'mol, mol/L', example: '18 g H₂O = 1 mol.' },
        { name: 'Ideal Gas Equation', expr: 'P V = n R T', symbols: 'R = 8.314 J/(mol·K), T in Kelvin', units: 'SI: Pa, m³, K', example: 'K = °C + 273.15.' }
      ],
      questions: [
        q('How many moles are in 36 g of water (H₂O, M = 18 g/mol)?', ['2 mol', '1 mol', '0.5 mol', '18 mol'], 0, 'n = 36/18 = 2 moles.', { isPyq: true, pyqTag: 'Board / NEET' }),
        q('Avogadro’s constant Nₐ is approximately:', ['6.022 × 10²³ mol⁻¹', '6.022 × 10²² mol⁻¹', '3.0 × 10⁸', '1.6 × 10⁻¹⁹'], 0, '1 mole contains 6.022 × 10²³ particles.'),
        q('Maximum number of electrons in a single orbital is:', ['2', '6', '8', '10'], 0, 'By Pauli exclusion principle, max 2 electrons with opposite spins.'),
        q('Molarity of 0.5 mol NaCl dissolved in 250 mL solution is:', ['2 M', '0.5 M', '1 M', '4 M'], 0, 'V = 0.25 L ⇒ M = 0.5 / 0.25 = 2 M.'),
        q('Which quantum number determines the shape of an orbital?', ['Azimuthal (l)', 'Principal (n)', 'Magnetic (m)', 'Spin (s)'], 0, 'l = 0(s spherical), 1(p dumbbell), 2(d).'),
        q('At STP, 1 mole of an ideal gas occupies about:', ['22.4 L', '11.2 L', '44.8 L', '1 L'], 0, 'Standard molar volume at STP ≈ 22.4 L.')
      ]
    },
    {
      id: 'c1112_c_2', classBucket: 'c1112', subject: 'chemistry', chapterNo: 2, totalQuestions: 6,
      title: 'Thermodynamics & GOC', title_hi: 'ऊष्मागतिकी एवं कार्बनिक रसायन',
      summary: 'Gibbs free energy, spontaneity, hybridization & carbocations.',
      summary_hi: 'गिब्स ऊर्जा, संकरण और कार्बधनायन स्थायित्व।',
      intro: 'Thermodynamics predicts if a reaction happens spontaneously, while General Organic Chemistry explains why organic intermediates stabilize.',
      concepts: ['ΔG = ΔH − TΔS (< 0 for spontaneous process)', 'Carbocation stability: 3° > 2° > 1° > CH₃⁺', 'Hybridization: sp³ (tetrahedral), sp² (planar), sp (linear)'],
      notes: ['Hyperconjugation and +I effect stabilize alkyl carbocations.', 'For exothermic process, ΔH < 0.'],
      examPoints: ['At equilibrium, ΔG = 0!'],
      formulas: [
        { name: 'Gibbs Free Energy', expr: 'ΔG = ΔH − TΔS', symbols: 'ΔH = enthalpy, ΔS = entropy, T (K)', units: 'kJ/mol', example: 'ΔG < 0: spontaneous; ΔG = 0: equilibrium.' }
      ],
      questions: [
        q('A reaction is spontaneous at constant T and P when:', ['ΔG < 0', 'ΔG > 0', 'ΔG = 0', 'ΔH > 0 always'], 0, 'Negative Gibbs free energy change indicates spontaneity.', { isPyq: true, pyqTag: 'Board / JEE' }),
        q('Which carbocation is MOST stable?', ['3° (tert-butyl)', '2° (isopropyl)', '1° (ethyl)', 'CH₃⁺ (methyl)'], 0, 'More α-hydrogens give stronger hyperconjugation and +I stabilization.'),
        q('Hybridization of carbon in methane (CH₄) is:', ['sp³', 'sp²', 'sp', 'dsp²'], 0, '4 sigma bonds ⇒ tetrahedral sp³ (109.5°).'),
        q('Shape of a molecule with sp² hybridization (like BF₃) is:', ['Trigonal planar', 'Linear', 'Tetrahedral', 'Octahedral'], 0, 'Bond angle ≈ 120°, flat trigonal planar.'),
        q('At chemical equilibrium, ΔG equals:', ['0', '−∞', '+1', 'ΔH'], 0, 'Zero driving force exists at equilibrium.'),
        q('Which bond order corresponds to an O₂ molecule (double bond)?', ['2', '1', '3', '1.5'], 0, 'O=O has bond order 2.')
      ]
    },

    // ================= CLASSES 11–12 PCM: MATHEMATICS =================
    {
      id: 'c1112_m_1', classBucket: 'c1112', subject: 'maths', chapterNo: 1, totalQuestions: 6,
      title: 'Limits & Derivatives', title_hi: 'सीमाएँ एवं अवकलन',
      summary: 'Standard limits, power rule, product/chain rule & slope.',
      summary_hi: 'मानक सीमाएँ, श्रृंखला नियम और अवकलज।',
      intro: 'Differential calculus measures instantaneous rate of change and tangent slope at any point on a curve.',
      concepts: ['limₓ→₀ (sin x)/x = 1', 'd/dx(xⁿ) = n xⁿ⁻¹', 'Product rule: (uv)′ = u′v + uv′'],
      notes: ['Derivative of a constant is 0.', 'd/dx(sin x) = cos x; d/dx(cos x) = −sin x; d/dx(eˣ) = eˣ.'],
      examPoints: ['Always check 0/0 indeterminate form before substituting the limit!'],
      formulas: [
        { name: 'Power & Chain Rules', expr: 'd/dx(xⁿ) = n xⁿ⁻¹  |  d/dx[f(g(x))] = f′(g(x))·g′(x)', symbols: 'x = variable', units: 'Calculus', example: 'd/dx(x⁴) = 4x³.' },
        { name: 'Standard Trigonometric Limit', expr: 'limₓ→₀ (sin x) / x = 1', symbols: 'x in radians', units: 'Limit rule', example: 'limₓ→₀ (sin 3x)/x = 3.' }
      ],
      questions: [
        q('Find d/dx (x⁵).', ['5x⁴', 'x⁴', '5x⁵', '4x⁵'], 0, 'Power rule: n xⁿ⁻¹ = 5x⁴.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Evaluate: limₓ→₀ (sin 5x) / x', ['5', '1', '0', '1/5'], 0, 'Multiply & divide by 5: 5 × lim (sin 5x)/(5x) = 5.'),
        q('Derivative of cos(x) with respect to x is:', ['−sin x', 'sin x', '−cos x', 'tan x'], 0, 'd/dx(cos x) = −sin x.'),
        q('Find d/dx (e³ˣ).', ['3e³ˣ', 'e³ˣ', '3xe³ˣ', 'e³'], 0, 'By chain rule: e³ˣ × d/dx(3x) = 3e³ˣ.'),
        q('Derivative of a constant number 42 is:', ['0', '42', '1', '42x'], 0, 'A constant never changes, so its rate of change is 0.'),
        q('Slope of tangent to y = x² at x = 3 is:', ['6', '9', '3', '12'], 0, 'dy/dx = 2x ⇒ at x=3, slope = 6.')
      ]
    },
    {
      id: 'c1112_m_2', classBucket: 'c1112', subject: 'maths', chapterNo: 2, totalQuestions: 6,
      title: 'Matrices, Determinants & Integrals', title_hi: 'आव्यूह, सारणिक एवं समाकलन',
      summary: '2×2 determinants, transpose rules & definite integral properties.',
      summary_hi: 'सारणिक, आव्यूह परिवर्त और निश्चित समाकलन गुणधर्म।',
      intro: 'Matrices solve systems of linear equations compactly, while integrals compute exact areas under curves.',
      concepts: ['det [[a,b],[c,d]] = ad − bc', '(AB)ᵀ = Bᵀ Aᵀ (reversal law)', 'King property: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx'],
      notes: ['Don’t forget "+ C" in indefinite integrals.', 'Matrix multiplication is NOT commutative in general (AB ≠ BA).'],
      examPoints: ['A square matrix is invertible only when |A| ≠ 0.'],
      formulas: [
        { name: '2×2 Determinant', expr: 'det [[a, b], [c, d]] = ad − bc', symbols: 'a,b,c,d = entries', units: 'Scalar', example: 'det [[3,2],[1,4]] = 12 − 2 = 10.' },
        { name: 'Power Integration', expr: '∫ xⁿ dx = xⁿ⁺¹/(n+1) + C  (n ≠ −1)', symbols: 'C = constant', units: 'Calculus', example: '∫₀² x dx = [x²/2]₀² = 2.' }
      ],
      questions: [
        q('Find the determinant of [[4, 2], [3, 5]].', ['14', '26', '−14', '20'], 0, '4(5) − 2(3) = 20 − 6 = 14.', { isPyq: true, pyqTag: 'Board Core' }),
        q('Evaluate: ∫₀³ 2x dx', ['9', '6', '3', '18'], 0, '[x²]₀³ = 9 − 0 = 9.'),
        q('A square matrix A has an inverse ONLY if:', ['|A| ≠ 0', '|A| = 0', 'A is diagonal', 'A is symmetric'], 0, 'Non-singular matrices (|A| ≠ 0) are invertible.'),
        q('Which equality is ALWAYS true for conformable matrices A and B?', ['(AB)ᵀ = BᵀAᵀ', 'AB = BA', '(AB)ᵀ = AᵀBᵀ', '(A+B)⁻¹ = A⁻¹ + B⁻¹'], 0, 'Transpose reverses the order of multiplication.'),
        q('Find ∫ cos(x) dx.', ['sin x + C', '−sin x + C', 'cos x + C', 'sec x + C'], 0, 'Since d/dx(sin x) = cos x, ∫cos x dx = sin x + C.'),
        q('For an odd function f(−x) = −f(x), ∫₋ₐᵃ f(x) dx equals:', ['0', '2∫₀ᵃ f(x)dx', 'a', '1'], 0, 'Areas on left and right cancel symmetrically to zero.')
      ]
    },

    // ================= CLASSES 11–12 PCB: BIOLOGY =================
    {
      id: 'c1112_b_1', classBucket: 'c1112', subject: 'biology', chapterNo: 1, totalQuestions: 6,
      title: 'Cell Cycle, Mitosis & Meiosis', title_hi: 'कोशिका चक्र, समसूत्री एवं अर्धसूत्री विभाजन',
      summary: 'Interphase (G1, S, G2), crossing over & chromosome reduction.',
      summary_hi: 'अंतरावस्था, क्रॉसिंग ओवर और गुणसूत्र विभाजन।',
      intro: 'Cell division underpins growth, repair, and genetic diversity in sexually reproducing organisms.',
      concepts: ['DNA replication happens during S (synthesis) phase', 'Mitosis is equational (2n → 2n)', 'Meiosis I is reductional (2n → n); crossing over in Pachytene'],
      notes: ['Prophase I has 5 substages: L-Z-P-D-D.', 'Mitosis yields 2 identical cells; meiosis yields 4 haploid cells.'],
      examPoints: ['S phase doubles DNA content (2C→4C) but keeps chromosome count unchanged!'],
      formulas: [
        { name: 'Mitosis vs Meiosis', expr: 'Mitosis: 2n → 2(2n)  |  Meiosis: 2n → 4(n)', symbols: 'n = haploid chromosome count', units: 'Genetics rule', example: 'Human gametes have n = 23 chromosomes.' }
      ],
      questions: [
        q('DNA replication takes place during which phase of interphase?', ['S phase', 'G1 phase', 'G2 phase', 'M phase'], 0, 'DNA synthesis doubles during S phase.', { isPyq: true, pyqTag: 'Board / NEET' }),
        q('Crossing over occurs in which substage of Prophase I?', ['Pachytene', 'Leptotene', 'Zygotene', 'Diakinesis'], 0, 'Non-sister chromatids exchange segments during Pachytene.'),
        q('How many daughter cells are formed at the end of meiosis?', ['4 haploid cells', '2 diploid cells', '4 diploid cells', '2 haploid cells'], 0, 'Meiosis produces 4 genetically distinct haploid cells.'),
        q('Which phase aligns chromosomes along the equatorial plate?', ['Metaphase', 'Anaphase', 'Prophase', 'Telophase'], 0, 'Best stage to study chromosome morphology.'),
        q('Mitosis is called equational division because:', ['Daughter cells keep same chromosome number (2n)', 'DNA halves', 'Cells stay tiny', 'No nucleus forms'], 0, 'Chromosome count stays 2n → 2n.'),
        q('If a diploid cell has 2n = 46, each gamete after meiosis has:', ['23 chromosomes', '46 chromosomes', '92 chromosomes', '12 chromosomes'], 0, 'Reductional division halves the chromosome set.')
      ]
    },
    {
      id: 'c1112_b_2', classBucket: 'c1112', subject: 'biology', chapterNo: 2, totalQuestions: 6,
      title: 'Molecular Inheritance & Genetics', title_hi: 'वंशागति का आण्विक आधार',
      summary: 'DNA structure, Chargaff’s rule, replication & transcription.',
      summary_hi: 'DNA संरचना, चारगाफ नियम, प्रतिकृति और अनुलेखन।',
      intro: 'DNA encodes the blueprint of life using four nitrogenous bases (A, T, G, C), replicated semiconservatively before cell division.',
      concepts: ['Chargaff’s rule for dsDNA: A = T, G = C', 'A pairs with T via 2 H-bonds; G with C via 3 H-bonds', 'DNA replication is semiconservative (Meselson & Stahl)'],
      notes: ['RNA uses Uracil (U) instead of Thymine (T).', 'AUG is the universal start codon (codes for Methionine).'],
      examPoints: ['Calculate % bases using A+T+G+C = 100% cleanly.'],
      formulas: [
        { name: 'Chargaff’s Rule (dsDNA)', expr: 'A = T,  G = C  |  A + G = T + C = 50%', symbols: 'Double-stranded DNA bases', units: '%', example: 'If A = 20%, T = 20%, so G = C = 30%.' }
      ],
      questions: [
        q('In double-stranded DNA, if Adenine is 22%, what is Cytosine?', ['28%', '22%', '44%', '56%'], 0, 'A=T=22% ⇒ A+T=44% ⇒ G+C=56% ⇒ C=28%.', { isPyq: true, pyqTag: 'Board / NEET' }),
        q('Which scientist duo proved DNA replication is semiconservative?', ['Meselson and Stahl', 'Watson and Crick', 'Mendel and Morgan', 'Fleming and Koch'], 0, 'Used ¹⁵N heavy nitrogen in E. coli (1958).'),
        q('Which base is found in RNA instead of Thymine?', ['Uracil (U)', 'Adenine (A)', 'Cytosine (C)', 'Guanine (G)'], 0, 'RNA replaces Thymine with Uracil.'),
        q('How many hydrogen bonds join Guanine and Cytosine?', ['3', '2', '1', '4'], 0, 'G≡C has 3 hydrogen bonds; A=T has 2.'),
        q('Which codon acts as the start codon in translation?', ['AUG', 'UAA', 'UAG', 'UGA'], 0, 'AUG codes for Methionine and initiates translation.'),
        q('Making mRNA from a DNA template is called:', ['Transcription', 'Translation', 'Replication', 'Transduction'], 0, 'DNA → mRNA is transcription.')
      ]
    }
  ];

  // Get ordered chapters matching a specific class & subject (with optional Science tag filter)
  function getChaptersForSubject(classLevel, stream, subject, sciTag = 'all') {
    const bucket = classBucket(classLevel);
    if (subject === 'pcm_all') {
      return CHAPTER_CATALOG.filter(ch => ch.classBucket === 'c1112' && ['physics', 'chemistry', 'maths'].includes(ch.subject));
    }
    if (subject === 'pcb_all') {
      return CHAPTER_CATALOG.filter(ch => ch.classBucket === 'c1112' && ['physics', 'chemistry', 'biology'].includes(ch.subject));
    }
    let list = CHAPTER_CATALOG.filter(ch => ch.classBucket === bucket && ch.subject === subject);
    if (subject === 'science' && bucket === 'c910' && sciTag && sciTag !== 'all') {
      list = list.filter(ch => ch.sciTag === sciTag);
    }
    return list.sort((a, b) => (a.chapterNo || 1) - (b.chapterNo || 1));
  }

  function getRelevantChapters(goal, stream, showAll = false) {
    if (showAll) return CHAPTER_CATALOG.slice();
    const bucket = classBucket(goal);
    const subjects = getSubjectsForClass(goal, stream).filter(s => s !== 'pcm_all' && s !== 'pcb_all');
    return CHAPTER_CATALOG.filter(ch => ch.classBucket === bucket && subjects.includes(ch.subject));
  }

  function getChapterById(id) {
    return CHAPTER_CATALOG.find(c => c.id === id) || null;
  }

  function getChapterMetrics(ch, save) {
    const raw = save?.chapterStats?.[ch.id] || { attempted: 0, correct: 0, conceptRead: false, testsDone: 0 };
    const attempted = Math.max(0, Number(raw.attempted) || 0);
    const correct = Math.max(0, Math.min(attempted, Number(raw.correct) || 0));
    const totalQ = Number(ch.totalQuestions || (ch.questions?.length || 6));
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
      testsDone: Number(raw.testsDone) || 0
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
