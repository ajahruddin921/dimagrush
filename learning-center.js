/* ============================================================================
   DimagRush 2.0 — Structured Learning Center, NCERT Chapter Data & Quality Gate
   - Data-driven chapter architecture (10 sections per chapter)
   - Personalized track filtering by student goal & stream
   - Per-chapter metrics derived strictly from real student save data (no fake stats)
   - Question quality metadata & strict validator (never fabricates PYQs)
   ============================================================================ */
(function () {
  'use strict';

  const TRACK_META = {
    c6: { label: 'Class 6', bucket: 'c68', num: 6, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c7: { label: 'Class 7', bucket: 'c68', num: 7, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c8: { label: 'Class 8', bucket: 'c68', num: 8, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c9: { label: 'Class 9', bucket: 'c910', num: 9, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c10: { label: 'Class 10', bucket: 'c910', num: 10, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c11: { label: 'Class 11', bucket: 'c1112', num: 11, streams: ['pcm', 'pcb'], subjects: ['physics', 'chemistry', 'maths', 'biology'] },
    c12: { label: 'Class 12', bucket: 'c1112', num: 12, streams: ['pcm', 'pcb'], subjects: ['physics', 'chemistry', 'maths', 'biology'] },
    c68: { label: 'Class 6–8', bucket: 'c68', num: 8, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c910: { label: 'Class 9–10', bucket: 'c910', num: 10, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] },
    c1112: { label: 'Class 11–12', bucket: 'c1112', num: 11, streams: ['pcm', 'pcb'], subjects: ['physics', 'chemistry', 'maths', 'biology', 'iq'] },
    jee_main: { label: 'JEE Main', bucket: 'c1112', num: 11, streams: ['pcm'], subjects: ['physics', 'chemistry', 'maths'] },
    jee_adv: { label: 'JEE Advanced', bucket: 'c1112', num: 12, streams: ['pcm'], subjects: ['physics', 'chemistry', 'maths'] },
    neet: { label: 'NEET', bucket: 'c1112', num: 11, streams: ['pcb'], subjects: ['biology', 'physics', 'chemistry'] },
    govt: { label: 'Govt Exams', bucket: 'c910', num: 12, streams: ['govt'], subjects: ['series', 'coding', 'blood', 'direction', 'analogy', 'syllogism'] },
    lang: { label: 'Languages', bucket: 'c10', num: 10, streams: ['languages'], subjects: ['languages'] },
    fun: { label: 'General Practice', bucket: 'c910', num: 10, streams: ['pcm', 'pcb'], subjects: ['maths', 'physics', 'chemistry', 'biology', 'iq'] }
  };

  function classBucket(goal) {
    const g = String(goal || 'c10').toLowerCase();
    if (['c6', 'c7', 'c8', 'c68'].includes(g)) return 'c68';
    if (['c9', 'c10', 'c910', 'fun'].includes(g)) return 'c910';
    return 'c1112';
  }

  const SUBJECT_LABELS = {
    maths: { en: 'Mathematics', hi: 'गणित' },
    physics: { en: 'Physics', hi: 'भौतिकी' },
    chemistry: { en: 'Chemistry', hi: 'रसायन विज्ञान' },
    biology: { en: 'Biology', hi: 'जीव विज्ञान' },
    iq: { en: 'IQ & Reasoning', hi: 'तर्कशक्ति एवं IQ' },
    series: { en: 'Number & Letter Series', hi: 'शृंखला परीक्षण' },
    coding: { en: 'Coding-Decoding', hi: 'कोडिंग-डिकोडिंग' },
    blood: { en: 'Blood Relations', hi: 'रक्त संबंध' },
    direction: { en: 'Direction Sense', hi: 'दिशा परीक्षण' },
    analogy: { en: 'Analogy', hi: 'सादृश्यता' },
    syllogism: { en: 'Syllogism', hi: 'न्याय निगमन' }
  };

  const CHAPTER_SECTIONS = [
    { key: 'intro', label: 'Introduction', keyI18n: 'lc.secIntro' },
    { key: 'concepts', label: 'Important Concepts', keyI18n: 'lc.secConcepts' },
    { key: 'notes', label: 'Short Notes', keyI18n: 'lc.secNotes' },
    { key: 'formulas', label: 'Formula Sheet', keyI18n: 'lc.secFormulas' },
    { key: 'basic', label: 'Basic Practice', keyI18n: 'lc.secBasic' },
    { key: 'ncert', label: 'NCERT Practice', keyI18n: 'lc.secNcert' },
    { key: 'application', label: 'Application Questions', keyI18n: 'lc.secApp' },
    { key: 'pyq', label: 'Previous-Year Questions', keyI18n: 'lc.secPyq' },
    { key: 'test', label: 'Chapter Test', keyI18n: 'lc.secTest' }
  ];

  // Clean, honest, NCERT-aligned chapter catalog (PYQs intentionally NOT fabricated!)
  const CHAPTER_CATALOG = [
    // Class 6–8
    {
      id: 'c68_m_num', classLevel: 'c68', subject: 'maths', stream: 'pcm', totalQuestions: 10, examTags: ['NCERT', 'Foundation'],
      title: 'Integers, Fractions & Percentages', title_hi: 'पूर्णांक, भिन्न एवं प्रतिशत',
      intro: 'Build fast numerical fluency with signed numbers, fractions, ratios, and percentage changes used across every exam.',
      intro_hi: 'धनात्मक-ऋणात्मक संख्याओं, भिन्नों, अनुपात और प्रतिशत बदलाव में तेज़ गणना कौशल विकसित करें।',
      concepts: ['Number line rules for adding/subtracting integers', 'Multiplying & dividing fractions by reciprocals', 'Converting fractions to decimals and percentages'],
      concepts_hi: ['पूर्णांकों के जोड़-घटाव के संख्या रेखा नियम', 'व्युत्क्रम द्वारा भिन्नों का गुणा व भाग', 'भिन्नों को दशमलव व प्रतिशत में बदलना'],
      notes: ['Two negatives multiplied give a positive: (-a)(-b) = +ab.', 'Percent increase = ((New - Old) / Old) × 100%.', 'Always reduce fractions to lowest terms before comparing.'],
      notes_hi: ['दो ऋणात्मक संख्याओं का गुणनफल धनात्मक होता है।', 'प्रतिशत वृद्धि = ((नया - पुराना) / पुराना) × 100%।', 'तुलना से पहले भिन्न को सरलतम रूप में लिखें।'],
      formulas: ['Percent = (Part / Whole) × 100', 'a/b ÷ c/d = (a/b) × (d/c)', 'SI = (P × R × T) / 100'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c68_s_force', classLevel: 'c68', subject: 'physics', stream: 'pcm', totalQuestions: 10, examTags: ['NCERT', 'Foundation'],
      title: 'Motion, Speed & Force', title_hi: 'गति, चाल एवं बल',
      intro: 'Understand distance vs. displacement, uniform speed, balanced forces, and everyday friction.',
      intro_hi: 'दूरी व विस्थापन, एकसमान चाल, संतुलित बल और दैनिक घर्षण को समझें।',
      concepts: ['Speed = Distance / Time with SI unit m/s', 'Balanced forces keep net acceleration zero', 'Friction opposes relative motion between surfaces'],
      concepts_hi: ['चाल = दूरी / समय (SI मात्रक m/s)', 'संतुलित बलों से त्वरण शून्य रहता है', 'घर्षण संपर्क सतहों की सापेक्ष गति का विरोध करता है'],
      notes: ['Convert km/h to m/s by multiplying by 5/18.', 'Pressure increases when contact area decreases (P = F/A).'],
      notes_hi: ['km/h को m/s में बदलने के लिए 5/18 से गुणा करें।', 'क्षेत्रफल कम होने पर दाब बढ़ता है (P = F/A)।'],
      formulas: ['v = d / t', 'P = F / A', '1 m/s = 3.6 km/h'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c68_b_cell', classLevel: 'c68', subject: 'biology', stream: 'pcb', totalQuestions: 10, examTags: ['NCERT', 'Foundation'],
      title: 'Cell — Structure & Functions', title_hi: 'कोशिका — संरचना एवं कार्य',
      intro: 'Explore the basic unit of life, comparing plant and animal cells and the roles of key organelles.',
      intro_hi: 'जीवन की मूल इकाई कोशिका, पादप व जंतु कोशिका में अंतर और मुख्य कोशिकांगों के कार्य जानें।',
      concepts: ['Cell membrane controls entry and exit of materials', 'Plant cells have a rigid cell wall and chloroplasts', 'Nucleus directs cell activities and holds DNA'],
      concepts_hi: ['कोशिका झिल्ली पदार्थों का आवागमन नियंत्रित करती है', 'पादप कोशिका में कोशिका भित्ति व हरितलवक होते हैं', 'केंद्रक कोशिका की गतिविधियों का नियंत्रण करता है'],
      notes: ['Mitochondria generate ATP energy.', 'Vacuoles are much larger in mature plant cells.'],
      notes_hi: ['माइटोकॉन्ड्रिया ATP ऊर्जा उत्पन्न करता है।', 'परिपक्व पादप कोशिकाओं में रिक्तिका बड़ी होती है।'],
      formulas: [],
      pyqStatus: 'unverified_empty'
    },
    // Class 9–10
    {
      id: 'c910_m_quad', classLevel: 'c910', subject: 'maths', stream: 'pcm', totalQuestions: 12, examTags: ['NCERT', 'Board'],
      title: 'Linear & Quadratic Equations', title_hi: 'रैखिक एवं द्विघात समीकरण',
      intro: 'Solve pairs of linear equations, factor quadratics, and analyze real roots using the discriminant.',
      intro_hi: 'रैखिक समीकरण युग्म हल करें, द्विघात गुणनखंड निकालें और विविक्तकर से मूलों की प्रकृति जाँचें।',
      concepts: ['Discriminant D = b² - 4ac classifies roots', 'Sum of roots α + β = -b/a and product αβ = c/a', 'Consistent vs. parallel linear lines via coefficient ratios'],
      concepts_hi: ['विविक्तकर D = b² - 4ac मूलों की प्रकृति बताता है', 'मूलों का योग α + β = -b/a तथा गुणनफल αβ = c/a', 'गुणांकों के अनुपात से रेखाओं की संगति जाँचें'],
      notes: ['D > 0: two distinct real roots; D = 0: equal real roots; D < 0: no real roots.', 'Check substitution in the original equation to catch sign errors.'],
      notes_hi: ['D > 0: दो भिन्न वास्तविक मूल; D = 0: समान मूल; D < 0: कोई वास्तविक मूल नहीं।', 'चिह्न की गलती से बचने के लिए मूल समीकरण में मान रखकर जाँचें।'],
      formulas: ['x = (-b ± √(b² - 4ac)) / 2a', 'D = b² - 4ac', 'α + β = -b/a, αβ = c/a'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c910_p_laws', classLevel: 'c910', subject: 'physics', stream: 'pcm', totalQuestions: 12, examTags: ['NCERT', 'Board'],
      title: 'Motion, Laws of Motion & Electricity', title_hi: 'गति, गति के नियम एवं विद्युत',
      intro: 'Master kinematic equations, Newton’s three laws, Ohm’s law, and series/parallel resistor networks.',
      intro_hi: 'गति के समीकरण, न्यूटन के तीनों नियम, ओम का नियम और श्रेणी/समानांतर परिपथों में महारत हासिल करें।',
      concepts: ['Acceleration is rate of change of velocity', 'F = ma relates net force to mass and acceleration', 'Voltage, current, and resistance follow V = IR'],
      concepts_hi: ['वेग परिवर्तन की दर को त्वरण कहते हैं', 'F = ma परिणामी बल, द्रव्यमान व त्वरण को जोड़ता है', 'ओम का नियम: V = IR'],
      notes: ['In series, current stays same; in parallel, voltage stays same.', 'Power P = VI = I²R = V²/R.'],
      notes_hi: ['श्रेणीक्रम में धारा समान रहती है; समानांतर क्रम में विभवांतर समान रहता है।', 'विद्युत शक्ति P = VI = I²R = V²/R।'],
      formulas: ['v = u + at', 's = ut + ½at²', 'F = ma', 'V = IR', 'P = VI'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c910_c_acid', classLevel: 'c910', subject: 'chemistry', stream: 'pcm', totalQuestions: 12, examTags: ['NCERT', 'Board'],
      title: 'Chemical Reactions, Acids & Bases', title_hi: 'रासायनिक अभिक्रियाएँ, अम्ल एवं क्षार',
      intro: 'Balance equations, recognize reaction types, and apply the pH scale to acids, bases, and salts.',
      intro_hi: 'समीकरण संतुलित करें, अभिक्रिया के प्रकार पहचानें और pH स्केल के अनुप्रयोग सीखें।',
      concepts: ['Law of conservation of mass in balancing equations', 'pH < 7 acidic, pH = 7 neutral, pH > 7 basic', 'Neutralization: Acid + Base → Salt + Water'],
      concepts_hi: ['द्रव्यमान संरक्षण का नियम', 'pH < 7 अम्लीय, pH = 7 उदासीन, pH > 7 क्षारीय', 'उदासीनीकरण: अम्ल + क्षार → लवण + जल'],
      notes: ['Baking soda is NaHCO₃; washing soda is Na₂CO₃·10H₂O.', 'Oxidation is loss of electrons; reduction is gain.'],
      notes_hi: ['बेकिंग सोडा NaHCO₃ तथा धावन सोडा Na₂CO₃·10H₂O है।', 'ऑक्सीकरण = इलेक्ट्रॉन की हानि; अपचयन = इलेक्ट्रॉन की प्राप्ति।'],
      formulas: ['pH = -log₁₀[H⁺]', 'Acid + Base → Salt + H₂O'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c910_b_life', classLevel: 'c910', subject: 'biology', stream: 'pcb', totalQuestions: 12, examTags: ['NCERT', 'Board'],
      title: 'Life Processes & Heredity', title_hi: 'जैव प्रक्रम एवं आनुवंशिकता',
      intro: 'Cover photosynthesis, respiration, human circulation, and Mendel’s basic monohybrid cross ratios.',
      intro_hi: 'प्रकाश संश्लेषण, श्वसन, परिसंचरण और मेंडल के एकसंकर संकरण अनुपात समझें।',
      concepts: ['Chlorophyll traps light energy for photosynthesis', 'Aerobic respiration yields far more ATP than anaerobic', 'Mendel F₂ monohybrid phenotypic ratio is 3:1'],
      concepts_hi: ['क्लोरोफिल प्रकाश ऊर्जा को अवशोषित करता है', 'वायवीय श्वसन में अवायवीय से अधिक ATP बनता है', 'मेंडल का F₂ लक्षण अनुपात 3:1 होता है'],
      notes: ['Xylem transports water upward; phloem transports food.', 'Arteries carry blood away from the heart.'],
      notes_hi: ['जाइलम जल का संवहन करता है; फ्लोएम भोजन का।', 'धमनियाँ रक्त को हृदय से दूर ले जाती हैं।'],
      formulas: ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'],
      pyqStatus: 'unverified_empty'
    },
    // Class 11–12 / JEE / NEET
    {
      id: 'c1112_p_kin', classLevel: 'c1112', subject: 'physics', stream: 'pcm', totalQuestions: 15, examTags: ['NCERT', 'JEE Main', 'NEET'],
      title: 'Kinematics & Work-Energy Theorem', title_hi: 'गतिकी एवं कार्य-ऊर्जा प्रमेय',
      intro: 'Apply vector projections, projectile range formulas, and energy conservation to competitive exam problems.',
      intro_hi: 'सदिश वियोजन, प्रक्षेप्य गति और ऊर्जा संरक्षण को प्रतियोगी परीक्षाओं के प्रश्नों पर लागू करें।',
      concepts: ['Horizontal range R = u²sin(2θ)/g (max at 45°)', 'Work done by perpendicular force is zero (cos 90° = 0)', 'Net work equals change in kinetic energy (W = ΔKE)'],
      concepts_hi: ['क्षैतिज परास R = u²sin(2θ)/g (45° पर अधिकतम)', 'लंबवत बल द्वारा किया गया कार्य शून्य होता है', 'कुल कार्य = गतिज ऊर्जा में परिवर्तन (W = ΔKE)'],
      notes: ['Break 2D motion into independent x and y axes.', 'Check dimensional formula [MLT⁻²] for force sanity checks.'],
      notes_hi: ['2D गति को स्वतंत्र x व y अक्षों में विभाजित करें।', 'समीकरण जाँच के लिए विमीय सूत्र का उपयोग करें।'],
      formulas: ['R = u² sin(2θ) / g', 'v² = u² + 2as', 'W = F d cos θ', 'U = ½LI²'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c1112_c_goc', classLevel: 'c1112', subject: 'chemistry', stream: 'pcm', totalQuestions: 15, examTags: ['NCERT', 'JEE Main', 'NEET'],
      title: 'GOC, Bonding & Thermodynamics', title_hi: 'सामान्य कार्बनिक रसायन एवं ऊष्मागतिकी',
      intro: 'Analyze carbocation stability, hybridization, resonance, and first-law thermodynamic signs cleanly.',
      intro_hi: 'कार्बधनायन स्थायित्व, संकरण, अनुनाद और ऊष्मागतिकी के प्रथम नियम के चिह्न समझें।',
      concepts: ['Carbocation stability: 3° > 2° > 1° > CH₃⁺ (hyperconjugation)', 'sp³ (tetrahedral), sp² (trigonal planar), sp (linear)', 'Gibbs free energy ΔG = ΔH - TΔS determines spontaneity'],
      concepts_hi: ['कार्बधनायन स्थायित्व: 3° > 2° > 1° > CH₃⁺', 'sp³ चतुष्फलकीय, sp² समतलीय त्रिकोणीय, sp रेखीय', 'स्वत: प्रवर्तन के लिए ΔG = ΔH - TΔS < 0'],
      notes: ['Always track sign convention for heat and work.', 'Resonance delocalizes charge and lowers potential energy.'],
      notes_hi: ['ऊष्मा और कार्य की चिह्न परिपाटी हमेशा ध्यान रखें।', 'अनुनाद आवेश को फैलाता है और ऊर्जा घटाता है।'],
      formulas: ['ΔG = ΔH - TΔS', 'PV = nRT', 'pH = -log[H⁺]'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c1112_m_calc', classLevel: 'c1112', subject: 'maths', stream: 'pcm', totalQuestions: 15, examTags: ['NCERT', 'JEE Main', 'JEE Adv'],
      title: 'Calculus — Limits, Derivatives & Integrals', title_hi: 'कलन — सीमा, अवकलन एवं समाकलन',
      intro: 'Strengthen standard limits, differentiation rules, and definite integral symmetry properties.',
      intro_hi: 'मानक सीमाएँ, अवकलन के नियम और निश्चित समाकलन के सममिति गुणों को मज़बूत करें।',
      concepts: ['King property: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx', 'Chain rule: d/dx[f(g(x))] = f′(g(x))·g′(x)', 'Check continuity before differentiability at piecewise points'],
      concepts_hi: ['किंग गुणधर्म: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx', 'श्रृंखला नियम: d/dx[f(g(x))] = f′(g(x))·g′(x)', 'अवकलनीयता से पहले सातत्य की जाँच करें'],
      notes: ['Don’t forget the constant +C in indefinite integrals.', 'Symmetry properties save huge time in JEE definite integrals.'],
      notes_hi: ['अनिश्चित समाकलन में स्थिरांक +C न भूलें।', 'सममिति गुण JEE समाकलन में समय बचाते हैं।'],
      formulas: ['∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx', 'd/dx(xⁿ) = nxⁿ⁻¹', 'limₓ→₀ (sin x)/x = 1'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'c1112_b_gen', classLevel: 'c1112', subject: 'biology', stream: 'pcb', totalQuestions: 15, examTags: ['NCERT', 'NEET'],
      title: 'Genetics, Cell Cycle & Physiology', title_hi: 'आनुवंशिकी, कोशिका चक्र एवं कार्यिकी',
      intro: 'Revise high-yield NCERT Biology concepts: DNA replication, mitosis vs. meiosis, and human endocrine hormones.',
      intro_hi: 'उच्च-उपयोगी NCERT जीव विज्ञान: DNA प्रतिकृति, समसूत्री बनाम अर्धसूत्री विभाजन व अंतःस्रावी हार्मोन।',
      concepts: ['DNA replication is semiconservative (Meselson & Stahl)', 'Meiosis I reduces chromosome number from 2n to n', 'Insulin lowers blood glucose; glucagon raises it'],
      concepts_hi: ['DNA प्रतिकृति अर्ध-संरक्षी होती है', 'अर्धसूत्री विभाजन I में गुणसूत्र संख्या आधी हो जाती है', 'इंसुलिन ग्लूकोज़ घटाता है; ग्लूकागोन बढ़ाता है'],
      notes: ['Read every NCERT diagram caption and summary table carefully.', 'Match enzymes to exact reaction steps.'],
      notes_hi: ['NCERT के प्रत्येक चित्र व सारणी को ध्यान से पढ़ें।', 'एंज़ाइमों का सही चरणों से मिलान करें।'],
      formulas: [],
      pyqStatus: 'unverified_empty'
    },
    // JEE & NEET Focused Tracks
    {
      id: 'jee_p_em', classLevel: 'jee_main', subject: 'physics', stream: 'pcm', totalQuestions: 15, examTags: ['JEE Main', 'JEE Adv'],
      title: 'Electrostatics, Capacitors & Inductors', title_hi: 'स्थिर वैद्युतिकी, संधारित्र एवं प्रेरक',
      intro: 'Solve series/parallel capacitor combinations, Gauss law symmetries, and magnetic energy storage problems.',
      intro_hi: 'संधारित्र संयोजन, गॉस नियम सममिति और चुंबकीय ऊर्जा संचयन के प्रश्न हल करें।',
      concepts: ['Series capacitors: 1/C_eq = 1/C₁ + 1/C₂', 'Parallel capacitors: C_eq = C₁ + C₂', 'Inductor magnetic energy U = ½LI²'],
      concepts_hi: ['श्रेणी संधारित्र: 1/C_eq = 1/C₁ + 1/C₂', 'समानांतर संधारित्र: C_eq = C₁ + C₂', 'प्रेरक ऊर्जा U = ½LI²'],
      notes: ['Notice capacitor series/parallel formulas are opposite to resistors.'],
      notes_hi: ['ध्यान दें कि संधारित्र के सूत्र प्रतिरोध के विपरीत होते हैं।'],
      formulas: ['1/C_eq = 1/C₁ + 1/C₂', 'U = ½CV² = ½LI²', 'F = kq₁q₂/r²'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'neet_b_eco', classLevel: 'neet', subject: 'biology', stream: 'pcb', totalQuestions: 15, examTags: ['NEET', 'NCERT'],
      title: 'Biomolecules, Enzymes & Ecology', title_hi: 'जैव अणु, एंज़ाइम एवं पारिस्थितिकी',
      intro: 'Master key NCERT definitions for carbohydrates, enzyme kinetics, biodiversity hotspots, and energy pyramids.',
      intro_hi: 'कार्बोहाइड्रेट, एंज़ाइम गतिकी, जैव विविधता और ऊर्जा पिरामिड के मुख्य NCERT तथ्य दोहराएँ।',
      concepts: ['Glucose formula is C₆H₁₂O₆ (hexose sugar)', '10% energy law across trophic levels', 'Pyramid of energy is always upright'],
      concepts_hi: ['ग्लूकोज़ का सूत्र C₆H₁₂O₆ है', 'पोषी स्तरों में 10% ऊर्जा नियम लागू होता है', 'ऊर्जा का पिरामिड सदैव सीधा होता है'],
      notes: ['Practice assertion-reason style stems by verifying each clause independently.'],
      notes_hi: ['कथन-कारण प्रश्नों में दोनों वाक्यों को अलग-अलग सत्यापित करें।'],
      formulas: ['C₆H₁₂O₆'],
      pyqStatus: 'unverified_empty'
    },
    // Govt Exams
    {
      id: 'govt_r_series', classLevel: 'govt', subject: 'series', stream: 'govt', totalQuestions: 12, examTags: ['SSC', 'RRB', 'Banking'],
      title: 'Number & Letter Series Mastery', title_hi: 'संख्या एवं अक्षर शृंखला दक्षता',
      intro: 'Spot differences, squares, cubes, prime jumps, and alphabet shifts rapidly in timed exams.',
      intro_hi: 'अंतर, वर्ग, घन, अभाज्य संख्या व अक्षर क्रम को समय सीमा में तुरंत पहचानना सीखें।',
      concepts: ['Check 1st differences first, then 2nd differences', 'Memorize squares up to 30 and cubes up to 15', 'EJOTY (5, 10, 15, 20, 25) speeds up alphabet positions'],
      concepts_hi: ['पहले पहला अंतर जाँचें, फिर दूसरा अंतर', '30 तक वर्ग व 15 तक घन याद रखें', 'EJOTY से अक्षर स्थान तेज़ी से ज्ञात करें'],
      notes: ['Look for alternating sub-series when numbers jump up and down.'],
      notes_hi: ['जब संख्याएँ घटें-बढ़ें तो एकांतर शृंखला जाँचें।'],
      formulas: ['n(n+1), n²±1, n³±1'],
      pyqStatus: 'unverified_empty'
    },
    {
      id: 'govt_r_code', classLevel: 'govt', subject: 'coding', stream: 'govt', totalQuestions: 12, examTags: ['SSC', 'RRB', 'Banking'],
      title: 'Coding-Decoding, Directions & Logic', title_hi: 'कोडिंग-डिकोडिंग, दिशा एवं तर्कशक्ति',
      intro: 'Practice shift coding, reverse coding, blood relations trees, and Pythagoras direction problems.',
      intro_hi: 'शिफ़्ट कोडिंग, विपरीत क्रम, रक्त संबंध आरेख और दिशा के पाइथागोरस प्रश्न हल करें।',
      concepts: ['Draw a simple N-E-S-W compass before tracking turns', 'Use family-tree markers (+ male, - female) for blood relations', 'Final shortest distance often forms a 3-4-5 right triangle'],
      concepts_hi: ['मोड़ देखने से पहले N-E-S-W आरेख बनाएँ', 'रक्त संबंध के लिए सरल पीढ़ी आरेख बनाएँ', 'न्यूनतम दूरी में अक्सर पाइथागोरस प्रमेय लगता है'],
      notes: ['In substitution questions, replace the real item with its assigned code word.'],
      notes_hi: ['प्रतिस्थापन प्रश्नों में वास्तविक वस्तु का दिया गया कोड चुनें।'],
      formulas: ['d = √(Δx² + Δy²)'],
      pyqStatus: 'unverified_empty'
    }
  ];

  function getRelevantChapters(goal, stream, showAll = false, exam = 'none') {
    if (showAll) return CHAPTER_CATALOG.slice();
    const bucket = classBucket(goal);
    const s = String(stream || 'pcm').toLowerCase();
    const ex = String(exam || 'none').toLowerCase();
    const strictStream = (s === 'pcb') ? 'pcb' : 'pcm';
    const isJee = ex === 'jee' || goal === 'jee_main' || goal === 'jee_adv';
    const isNeet = ex === 'neet' || goal === 'neet';
    const isGovt = ex === 'govt' || goal === 'govt';
    if (isGovt) {
      return CHAPTER_CATALOG.filter(ch => ch.stream === 'govt');
    }
    const matched = CHAPTER_CATALOG.filter(ch => {
      if (isJee) return ch.classLevel === 'c1112' && (ch.subject === 'physics' || ch.subject === 'chemistry' || ch.subject === 'maths');
      if (isNeet) return ch.classLevel === 'c1112' && (ch.subject === 'biology' || ch.subject === 'physics' || ch.subject === 'chemistry');
      if (ch.classLevel !== bucket) return false;
      if (strictStream === 'pcm' && ch.subject === 'biology' && bucket === 'c1112') return false;
      if (strictStream === 'pcb' && ch.subject === 'maths' && bucket === 'c1112') return false;
      return true;
    });
    return matched.length ? matched : CHAPTER_CATALOG.filter(ch => ch.classLevel === bucket);
  }

  function getPersonalizedTrackCards(prefs) {
    const classId = ['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'].includes(prefs?.classLevel) ? prefs.classLevel : 'c10';
    const cNum = classId.slice(1);
    const cLbl = `Class ${cNum}`;
    const stream = prefs?.stream === 'pcb' ? 'pcb' : 'pcm';
    const exam = ['jee', 'neet', 'govt'].includes(prefs?.exam) ? prefs.exam : 'none';
    const langCourse = (prefs?.langCourse && prefs.langCourse !== 'none') ? String(prefs.langCourse).toLowerCase() : 'none';
    const hi = prefs?.medium === 'hi';
    const streamLbl = stream.toUpperCase();
    const prefix = `class${cNum}`;
    const isSenior = classId === 'c11' || classId === 'c12';

    const cards = [];
    // 1. Primary Combined Track
    let mainTitle = hi ? `कक्षा ${cNum} ${streamLbl} (संयुक्त)` : `${cLbl} ${streamLbl} (Combined)`;
    let diffTag = hi ? 'स्कूल / NCERT बोर्ड स्तर' : 'School / NCERT Board Level';
    if (exam === 'jee') {
      mainTitle = hi ? `कक्षा ${cNum} ${streamLbl} + JEE` : `${cLbl} ${streamLbl} + JEE`;
      diffTag = hi ? 'उच्च / प्रतियोगी स्तर (JEE)' : 'High / Competitive Level (JEE)';
    } else if (exam === 'neet') {
      mainTitle = hi ? `कक्षा ${cNum} ${streamLbl} + NEET` : `${cLbl} ${streamLbl} + NEET`;
      diffTag = hi ? 'उच्च / प्रतियोगी स्तर (NEET)' : 'High / Competitive Level (NEET)';
    } else if (exam === 'govt') {
      mainTitle = hi ? `कक्षा ${cNum} ${streamLbl} (आधार)` : `${cLbl} ${streamLbl} (Foundation)`;
    }
    cards.push({
      trackId: `${prefix}_${stream}_all`,
      stream,
      focus: 'mix',
      lang: null,
      examMode: exam === 'jee' || exam === 'neet' ? exam : 'none',
      short: `${streamLbl} (${hi ? 'सभी' : 'All'})`,
      label: mainTitle,
      contextLabel: exam === 'jee'
        ? `${cLbl} • ${streamLbl} + JEE (High / Competitive Level)`
        : exam === 'neet'
          ? `${cLbl} • ${streamLbl} + NEET (High / Competitive Level)`
          : `${cLbl} • ${streamLbl} (School / NCERT Board Level)`,
      diffTag,
      isCompetitive: exam === 'jee' || exam === 'neet'
    });

    // 2. Individual Subject Tracks (strictly matching active stream!)
    const subjs = stream === 'pcb'
      ? (isSenior ? ['physics', 'chemistry', 'biology'] : ['physics', 'chemistry', 'biology', 'iq'])
      : (isSenior ? ['physics', 'chemistry', 'maths'] : ['physics', 'chemistry', 'maths', 'iq']);
    const sNames = {
      physics: { en: 'Physics', hi: 'भौतिकी' },
      chemistry: { en: 'Chemistry', hi: 'रसायन' },
      maths: { en: 'Mathematics', hi: 'गणित' },
      biology: { en: 'Biology', hi: 'जीव विज्ञान' },
      iq: { en: 'IQ & Reasoning', hi: 'तर्कशक्ति' }
    };
    subjs.forEach(sk => {
      const sTitle = hi ? sNames[sk].hi : sNames[sk].en;
      cards.push({
        trackId: `${prefix}_${sk}`,
        stream,
        focus: sk,
        lang: null,
        examMode: exam === 'jee' || exam === 'neet' ? exam : 'none',
        short: sTitle,
        label: hi ? `कक्षा ${cNum} ${sTitle}` : `${cLbl} ${sTitle}`,
        contextLabel: exam === 'jee'
          ? `${cLbl} • ${sTitle} + JEE (High / Competitive Level)`
          : exam === 'neet'
            ? `${cLbl} • ${sTitle} + NEET (High / Competitive Level)`
            : `${cLbl} • ${sTitle} (School / NCERT Board Level)`,
        diffTag,
        isCompetitive: exam === 'jee' || exam === 'neet'
      });
    });

    // 3. Dedicated Competitive Exam Prep Track (ONLY if selected!)
    if (exam === 'jee') {
      cards.push({
        trackId: 'jee_prep',
        stream: 'pcm',
        focus: 'mix',
        lang: null,
        examMode: 'jee',
        short: 'JEE Prep',
        label: hi ? 'JEE तैयारी (मेन व एडवांस्ड)' : 'JEE Prep (Main & Adv)',
        contextLabel: `${cLbl} • JEE Prep (High / Competitive Level)`,
        diffTag: hi ? 'उच्च / प्रतियोगी स्तर' : 'High / Competitive Level',
        isCompetitive: true
      });
    } else if (exam === 'neet') {
      cards.push({
        trackId: 'neet_prep',
        stream: 'pcb',
        focus: 'mix',
        lang: null,
        examMode: 'neet',
        short: 'NEET Prep',
        label: hi ? 'NEET तैयारी (NCERT + अभ्यास)' : 'NEET Prep (NCERT Focus)',
        contextLabel: `${cLbl} • NEET Prep (High / Competitive Level)`,
        diffTag: hi ? 'उच्च / प्रतियोगी स्तर' : 'High / Competitive Level',
        isCompetitive: true
      });
    } else if (exam === 'govt') {
      cards.push({
        trackId: 'govt_exams',
        stream: 'govt',
        focus: 'mix',
        lang: null,
        examMode: 'govt',
        short: hi ? 'सरकारी परीक्षा' : 'Govt Exams',
        label: hi ? 'सरकारी परीक्षा (SSC · RRB · बैंकिंग)' : 'Govt Exams (SSC · RRB · Banking)',
        contextLabel: `${cLbl} • Govt Exams (Competitive Level)`,
        diffTag: hi ? 'प्रतियोगी तर्कशक्ति स्तर' : 'Competitive Level',
        isCompetitive: true
      });
    }

    // 4. Optional Language Course (ONLY if selected!)
    if (langCourse !== 'none') {
      const langMap = {
        german: { en: 'German Language', hi: 'जर्मन भाषा (Deutsch)', short: 'German' },
        french: { en: 'French Language', hi: 'फ़्रेंच भाषा (Français)', short: 'French' },
        spanish: { en: 'Spanish Language', hi: 'स्पैनिश भाषा (Español)', short: 'Spanish' },
        japanese: { en: 'Japanese Language', hi: 'जापानी भाषा (日本語)', short: 'Japanese' },
        hindi: { en: 'Hindi Grammar', hi: 'हिन्दी व्याकरण', short: 'Hindi' },
        english: { en: 'English Fluency', hi: 'अंग्रेज़ी कौशल', short: 'English' }
      };
      const meta = langMap[langCourse] || langMap.german;
      cards.push({
        trackId: `lang_${langCourse}`,
        stream: 'languages',
        focus: 'mix',
        lang: langCourse,
        examMode: 'lang',
        short: meta.short,
        label: hi ? meta.hi : meta.en,
        contextLabel: `${meta.en} • A1–B1 Track`,
        diffTag: hi ? 'ऑडियो व बोलचाल अभ्यास' : 'Audio & Grammar Track',
        isCompetitive: false
      });
    }

    return cards;
  }

  function getChapterMetrics(ch, save) {
    const raw = save?.chapterStats?.[ch.id] || { attempted: 0, correct: 0, conceptRead: false, testsDone: 0 };
    const attempted = Math.max(0, Number(raw.attempted) || 0);
    const correct = Math.max(0, Math.min(attempted, Number(raw.correct) || 0));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const totalQ = Number(ch.totalQuestions) || 10;
    const remaining = Math.max(0, totalQ - attempted);
    let mastery = 0;
    if (attempted >= totalQ && accuracy >= 80) mastery = 3;
    else if (attempted >= Math.ceil(totalQ * 0.5) && accuracy >= 60) mastery = 2;
    else if (attempted > 0 || raw.conceptRead) mastery = 1;
    const status = mastery === 3 ? 'Mastered' : (attempted > 0 || raw.conceptRead ? 'In Progress' : 'Not Started');
    return { attempted, correct, accuracy, remaining, totalQ, mastery, status, conceptRead: !!raw.conceptRead, testsDone: Number(raw.testsDone) || 0 };
  }

  function getChapterById(id) {
    return CHAPTER_CATALOG.find(c => c.id === id) || null;
  }

  function getSubjectLabel(subj, medium = 'en') {
    const rec = SUBJECT_LABELS[subj];
    if (!rec) return String(subj || 'General');
    return medium === 'hi' ? rec.hi : rec.en;
  }

  function difficultyLabel(lvl) {
    const n = Number(lvl) || 2;
    if (n <= 2) return 'easy';
    if (n >= 4) return 'hard';
    return 'medium';
  }

  function normalizeQuestionMeta(q, ctx = {}) {
    if (!q || typeof q !== 'object') return null;
    const cleanPrompt = String(q.prompt || q.q || '').trim();
    const opts = Array.isArray(q.options) ? q.options.map(o => String(o ?? '').trim()).filter(Boolean) : [];
    const ansIdx = Number(q.answerIdx);
    const idSeed = `${ctx.subject || q.cat || 'gen'}_${cleanPrompt.slice(0, 24)}_${ansIdx}`;
    let h = 5381;
    for (let i = 0; i < idSeed.length; i++) h = ((h << 5) + h) ^ idSeed.charCodeAt(i);
    const id = q.id || `q_${(h >>> 0).toString(16)}`;
    const source = q.source || ctx.source || 'Curated Bank';
    const verificationStatus = q.verificationStatus || ctx.verificationStatus || (source === 'AI Generated Practice' ? 'ai_validated_practice' : source === 'Procedural Engine' ? 'rule_validated' : 'verified_curated');
    return {
      ...q,
      id,
      subject: q.subject || q.cat || ctx.subject || 'general',
      classLevel: q.classLevel || ctx.classLevel || 'c910',
      chapter: q.chapter || ctx.chapter || '',
      topic: q.topic || ctx.topic || q.sub || '',
      difficulty: q.difficulty || difficultyLabel(q.lvl),
      correctAnswer: opts[ansIdx] ?? q.correctAnswer ?? '',
      explanation: String(q.explain || q.e || '').trim(),
      formula: String(q.formula || q.eq || '').trim(),
      concept: String(q.concept || q.hint || q.h || '').trim(),
      source,
      examCategory: q.examCategory || ctx.examCategory || 'Practice',
      verificationStatus
    };
  }

  function validateQuizSet(questions) {
    if (!Array.isArray(questions)) return { valid: [], rejected: 0 };
    const valid = [];
    let rejected = 0;
    const seenPrompts = new Set();
    for (const raw of questions) {
      if (!raw || typeof raw !== 'object') { rejected++; continue; }
      const prompt = String(raw.prompt || raw.q || '').trim();
      const opts = Array.isArray(raw.options) ? raw.options.map(x => String(x ?? '').trim()) : [];
      const ansIdx = Number(raw.answerIdx);
      const explain = String(raw.explain || raw.e || '').trim();
      const normP = prompt.toLowerCase().replace(/\s+/g, ' ');
      const uniqueOpts = new Set(opts.map(o => o.toLowerCase()));
      const isOk =
        prompt.length >= 6 &&
        !seenPrompts.has(normP) &&
        opts.length >= 2 &&
        opts.every(Boolean) &&
        uniqueOpts.size === opts.length &&
        Number.isInteger(ansIdx) &&
        ansIdx >= 0 &&
        ansIdx < opts.length &&
        explain.length >= 4;
      if (!isOk) { rejected++; continue; }
      seenPrompts.add(normP);
      valid.push(normalizeQuestionMeta(raw));
    }
    return { valid, rejected };
  }

  // Meaningful S-Curve unlock criterion: prerequisite cleared (>=50% score) or current level
  function isLevelUnlocked(stageNum, sub, tp) {
    if (sub === 1) return true;
    if (stageNum < (tp?.stage || 1)) return true;
    if (stageNum === (tp?.stage || 1) && sub <= (tp?.sub || 1)) return true;
    const prevKey = `${stageNum}.${sub - 1}`;
    const prevStars = Number(tp?.completed?.[prevKey] || 0);
    const prevScore = Number(tp?.scores?.[prevKey] || 0);
    return prevStars >= 1 || prevScore >= 50;
  }

  function getLevelMeta(stageNum, sub, trackId, medium = 'en') {
    const isBoss = sub === 10;
    const isMid = sub === 5;
    const diff = sub <= 3 ? 'easy' : sub <= 7 ? 'medium' : 'hard';
    const tid = String(trackId || '').toLowerCase();
    let list = ['maths', 'physics', 'chemistry', 'iq'];
    if (tid.startsWith('lang_') || ['german', 'french', 'spanish', 'japanese', 'hindi', 'english'].includes(tid)) {
      list = ['languages'];
    } else if (tid === 'govt_exams' || tid === 'govt') {
      list = ['series', 'coding', 'blood', 'direction', 'analogy', 'syllogism'];
    } else if (tid === 'jee_prep') {
      list = ['physics', 'chemistry', 'maths'];
    } else if (tid === 'neet_prep') {
      list = ['biology', 'physics', 'chemistry'];
    } else if (/^class\d+_(physics|chemistry|maths|biology|iq)$/.test(tid)) {
      list = [tid.split('_')[1]];
    } else if (/^class(11|12)_pcm_all$/.test(tid)) {
      list = ['physics', 'chemistry', 'maths'];
    } else if (/^class(11|12)_pcb_all$/.test(tid)) {
      list = ['biology', 'physics', 'chemistry'];
    } else if (/^class\d+_pcb_all$/.test(tid) || tid === 'pcb') {
      list = ['biology', 'physics', 'chemistry', 'iq'];
    }
    const subj = list[(sub - 1) % list.length];
    const subjLabel = subj === 'languages' ? (medium === 'hi' ? 'भाषा' : 'Language') : getSubjectLabel(subj, medium);
    const desc = isBoss
      ? (medium === 'hi' ? 'मिश्रित परीक्षा स्तरीय अंतिम क्विज़' : 'Mixed milestone assessment across stage topics')
      : isMid
        ? (medium === 'hi' ? 'संकल्पना जाँच व त्वरित दोहराव' : 'Mid-stage concept checkpoint & mixed review')
        : (medium === 'hi' ? `${subjLabel} अभ्यास व चरण-दर-चरण व्याख्या` : `${subjLabel} practice with step-by-step explanations`);
    return { subj, subjLabel, diff, isBoss, isMid, desc };
  }

  window.DimagRushLearning = {
    TRACK_META,
    SUBJECT_LABELS,
    CHAPTER_SECTIONS,
    CHAPTER_CATALOG,
    classBucket,
    getPersonalizedTrackCards,
    getRelevantChapters,
    getChapterMetrics,
    getChapterById,
    getSubjectLabel,
    normalizeQuestionMeta,
    validateQuizSet,
    isLevelUnlocked,
    getLevelMeta
  };
})();
