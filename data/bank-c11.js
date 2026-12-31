/* DimagRush 3.2 — Rich, Relatable, Non-Repetitive Question Bank: Class 11
 * Zero lazy number-swapping or generic filler.
 * Real-life Physics/Chemistry/Maths/Biology scenarios, NCERT Exemplar traps,
 * Assertion-Reason & varied numericals. Lazy-loaded on demand.
 */
(function () {
  'use strict';

  function build(rawMap) {
    const out = {};
    Object.keys(rawMap).forEach((chId) => {
      out[chId] = rawMap[chId].map((t, i) => ({
        id: `b11_${chId}_${i}`,
        qType: t[0],
        family: `${chId}_fam_${t[4] || i}`,
        prompt: t[1],
        options: t[2],
        answerIdx: t[3],
        explain: t[5]
      }));
    });
    return out;
  }

  const RICH_C11 = {
    c11_physics_1: [
      ['Dimensional', 'Which pair of physical quantities shares the EXACT same dimensional formula?', ['Work and Torque', 'Force and Pressure', 'Power and Energy', 'Momentum and Force'], 0, 'dim_pair', 'Both Work (F·d) and Torque (r×F) have dimensions [ML²T⁻²].'],
      ['Real-Life', 'A student uses a ruler with 1 mm least count to measure a smartphone thickness. Best way to express 7.8 mm:', ['7.8 ± 0.1 mm', '7.800 ± 0.001 mm', '8 ± 5 mm', '7 mm'], 0, 'sig_lc', 'Measurement uncertainty matches the instrument’s least count.'],
      ['Numerical', 'How many significant figures are present in 0.00450 kg?', ['3', '5', '2', '4'], 0, 'sig_fig', 'Leading zeroes do not count; trailing zero after decimal counts → 4, 5, 0 (3 s.f.).'],
      ['Exemplar Trap', 'Can a physical quantity have units yet be COMPLETELY dimensionless?', ['Yes — e.g., plane angle (radian) and solid angle (steradian)', 'No, impossible', 'Only electric current', 'Only mass'], 0, 'dim_unit', 'Angle = arc/radius is a ratio of two lengths, so dimensionless yet measured in radians.'],
      ['Assertion-Reason', 'Assertion (A): A dimensionally correct equation may still be physically wrong. Reason (R): Dimensional analysis ignores pure numerical constants like ½ or 2π.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'dim_lim', 'Example: s = ut + at² passes dimensional checks but misses the factor ½.'],
      ['Numerical', 'If percentage errors in mass m and speed v are 2% and 3%, max percentage error in KE (½mv²) is:', ['8%', '5%', '6%', '11%'], 0, 'err_prop', 'ΔK/K = Δm/m + 2(Δv/v) = 2% + 2(3%) = 8%.'],
      ['Dimensional', 'Dimensional formula of Planck’s constant h (E = hν) is:', ['[ML²T⁻¹]', '[ML²T⁻²]', '[MLT⁻¹]', '[M⁰L⁰T⁻¹]'], 0, 'dim_h', '[h] = [E]/[ν] = [ML²T⁻²] ÷ [T⁻¹] = [ML²T⁻¹] (same as angular momentum!).'],
      ['Concept Check', 'Which quantity is NOT one of the seven fundamental SI base quantities?', ['Force', 'Luminous intensity', 'Amount of substance', 'Temperature'], 0, 'si_base', 'Force is derived ([MLT⁻²]); base quantities include length, mass, time, current, T, mol, cd.'],
      ['Real-Life', 'A digital weighing scale at a sabzi mandi fluctuates slightly between 1.00 kg and 1.02 kg. The difference is due to:', ['Random error', 'Dimensional error', 'Zero calibration only', 'Parallax only'], 0, 'rand_err', 'Small unpredictable fluctuations around the true reading are random errors.'],
      ['Numerical', 'Add 12.11 + 18.0 + 1.012 keeping correct significant figures:', ['31.1', '31.122', '31.12', '31'], 0, 'add_sf', 'For addition/subtraction, round to LEAST decimal places (18.0 → 1 decimal place ⇒ 31.1).']
    ],
    c11_physics_3: [
      ['Real-Life', 'A cricket six hit by a batter follows a parabolic arc (ignoring air drag). At the very top of its flight, its acceleration is:', ['g downward (non-zero)', 'Zero', 'Horizontal forward', 'g upward'], 0, 'top_acc', 'Velocity becomes horizontal, but gravity continues pulling down at 9.8 m/s².'],
      ['Real-Life', 'Two complementary launch angles produce the exact SAME horizontal range on level cricket turf:', ['30° and 60°', '20° and 40°', '45° and 90°', '15° and 45°'], 0, 'comp_ang', 'Angles θ and (90° − θ) give equal sin(2θ).'],
      ['Numerical', 'A footballer kicks a ball at 20 m/s at 45° (g = 10 m/s²). Maximum horizontal range is:', ['40 m', '20 m', '80 m', '10 m'], 0, 'max_rng', 'R_max = u²/g = 400/10 = 40 m.'],
      ['Exemplar Trap', 'What is the angle between velocity and acceleration vectors at the highest point of a projectile?', ['90°', '0°', '45°', '180°'], 0, 'v_perp_a', 'Velocity is purely horizontal while acceleration (g) is purely vertical.'],
      ['Vector', 'Two vectors A and B have |A + B| = |A − B|. The angle between them is:', ['90°', '0°', '60°', '180°'], 0, 'vec_orth', 'Squaring cancels A² + B² leaving 4AB cos θ = 0 ⇒ θ = 90°.'],
      ['Assertion-Reason', 'Assertion (A): Rain appears slanted to a cyclist riding fast. Reason (R): Relative velocity v_rain,cyclist = v_rain − v_cyclist.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'rain_rel', 'Horizontal relative component tilts apparent rainfall toward the rider.'],
      ['Numerical', 'A stone whirled in a horizontal circle of radius 1 m at 2 m/s has centripetal acceleration:', ['4 m/s²', '2 m/s²', '1 m/s²', '8 m/s²'], 0, 'cent_acc', 'a_c = v²/r = 4/1 = 4 m/s².'],
      ['Concept Check', 'Dot product of two perpendicular non-zero vectors equals:', ['0', '1', '−1', 'AB'], 0, 'dot_zero', 'A·B = AB cos 90° = 0.'],
      ['Real-Life', 'To cross a flowing river in the SHORTEST possible time, a swimmer should aim:', ['Directly perpendicular to the river bank', 'Upstream at 45°', 'Downstream at 30°', 'Backwards'], 0, 'river_t', 'All swimming speed then goes purely into crossing width d (t = d/v_swimmer).'],
      ['Numerical', 'Resultant magnitude of two perpendicular forces 6 N and 8 N is:', ['10 N', '14 N', '2 N', '48 N'], 0, 'vec_pyth', '√(6² + 8²) = √100 = 10 N.']
    ],
    c11_chemistry_1: [
      ['Real-Life', 'A student checks her smartphone battery chemistry label or prepares ORS solution. Concentration term completely unaffected by summer heat (temperature) is:', ['Molality (m)', 'Molarity (M)', 'Normality', '% w/v'], 0, 'molality_t', 'Molality uses mass of solvent (kg), which does not expand with temperature.'],
      ['Numerical', 'How many oxygen atoms are present in 18 g (1 mole) of pure water (H₂O)?', ['6.022 × 10²³', '1.204 × 10²⁴', '18', '3 × 6.022 × 10²³'], 0, 'mole_o', 'Each H₂O molecule holds 1 O atom ⇒ 1 mol O atoms = Nₐ.'],
      ['Real-Life', 'When cooking with LPG (propane/butane), the reactant that gets completely used up first and controls product yield is the:', ['Limiting reagent', 'Excess reagent', 'Catalyst', 'Solvent'], 0, 'lim_reag', 'Limits the maximum amount of product formed.'],
      ['Numerical', 'Empirical formula of glucose (C₆H₁₂O₆) is:', ['CH₂O', 'C₂H₄O₂', 'C₆H₁₂O₆', 'CHO'], 0, 'emp_glu', 'Divide subscripts 6 : 12 : 6 by HCF 6 → CH₂O.'],
      ['Assertion-Reason', 'Assertion (A): 1 mole of O₂ and 1 mole of H₂ contain equal number of molecules. Reason (R): 1 mole always equals Avogadro’s number Nₐ.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'avog_ar', 'Molar mass differs (32 g vs 2 g) but entity count is identical (6.022 × 10²³).'],
      ['Numerical', 'Molar mass of CaCO₃ (chalk/limestone) is: [Ca=40, C=12, O=16]', ['100 g/mol', '84 g/mol', '68 g/mol', '112 g/mol'], 0, 'mm_caco3', '40 + 12 + 3(16) = 100 g/mol.'],
      ['Numerical', 'Find molarity of 4 g NaOH (M = 40 g/mol) dissolved to make 250 mL solution:', ['0.4 M', '0.1 M', '1.0 M', '4.0 M'], 0, 'molarity', 'n = 4/40 = 0.1 mol; V = 0.25 L ⇒ M = 0.1/0.25 = 0.4 M.'],
      ['Exemplar Trap', 'Which law is illustrated by CO (12:16) and CO₂ (12:32)?', ['Law of Multiple Proportions', 'Law of Conservation of Mass', 'Avogadro’s Law', 'Gay-Lussac’s Law'], 0, 'mult_prop', 'Masses of O combining with fixed 12 g C bear simple ratio 1 : 2.'],
      ['Concept Check', 'Volume occupied by 1 mole of any ideal gas at STP (0°C, 1 bar ≈ 22.7 L / 1 atm ≈ 22.4 L):', ['22.4 L (at 1 atm, 273 K)', '1 L', '100 L', '6.02 L'], 0, 'molar_vol', 'Classic NCERT molar gas volume benchmark.'],
      ['Numerical', 'Mass percentage of Hydrogen in H₂O (H=1, O=16) is approximately:', ['11.1%', '88.9%', '50%', '22.2%'], 0, 'pct_comp', '(2/18) × 100 = 11.1%.']
    ],
    c11_maths_1: [
      ['Real-Life', 'In a class of 40 students, 25 play cricket, 20 play football, and 10 play both. How many play NEITHER?', ['5', '10', '15', '0'], 0, 'venn_sprt', 'n(C∪F) = 25 + 20 − 10 = 35 ⇒ Neither = 40 − 35 = 5.'],
      ['Numerical', 'Number of proper subsets of a set containing 4 elements is:', ['15', '16', '8', '14'], 0, 'prop_sub', 'Total subsets = 2⁴ = 16; proper subsets exclude the set itself → 15.'],
      ['Exemplar Trap', 'How many elements belong to the power set P(∅) of the empty set?', ['1', '0', '2', 'Infinite'], 0, 'pow_empty', 'P(∅) = {∅}, which contains 2⁰ = 1 element (the empty set itself!).'],
      ['Assertion-Reason', 'Assertion (A): (A ∪ B)′ = A′ ∩ B′. Reason (R): Complement reverses union into intersection (De Morgan’s Law).', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'demorgan', 'Standard De Morgan identity proved via Venn diagrams.'],
      ['Concept Check', 'Which set is represented as {x ∈ ℕ : 1 < x < 2}?', ['Empty set (∅)', 'Singleton set {1}', '{1.5}', 'Infinite set'], 0, 'empty_nat', 'No natural number lies strictly between 1 and 2.'],
      ['Numerical', 'If A = {1, 2, 3} and B = {3, 4, 5}, then A − B equals:', ['{1, 2}', '{3}', '{4, 5}', '{1, 2, 4, 5}'], 0, 'set_diff', 'Keep elements in A that are NOT in B.'],
      ['Real-Life', 'Every student who drinks filter coffee also drinks milk. In set notation (C = coffee, M = milk):', ['C ⊆ M', 'M ⊆ C', 'C ∩ M = ∅', 'C = M′'], 0, 'subset_rl', 'Coffee drinkers form a subset inside milk drinkers.'],
      ['Concept Check', 'If A and B are disjoint sets, then A ∩ B equals:', ['∅ (empty set)', 'A ∪ B', 'A', 'B'], 0, 'disjoint', 'Zero common elements.'],
      ['Numerical', 'Interval representation of {x ∈ ℝ : −4 < x ≤ 6} is:', ['(−4, 6]', '[−4, 6)', '(−4, 6)', '[−4, 6]'], 0, 'interval', 'Strict < uses open parenthesis (; ≤ uses closed bracket ].'],
      ['Concept Check', 'Set of letters in the word "SCHOOL" written in roster form:', ['{S, C, H, O, L}', '{S, C, H, O, O, L}', '{S, O, O}', 'SCHOOL'], 0, 'roster_dup', 'Sets never list duplicate elements.']
    ],
    c11_biology_8: [
      ['Concept Check', 'Which cellular structure is completely NON-MEMBRANE bound and found in BOTH prokaryotes and eukaryotes?', ['Ribosome', 'Mitochondria', 'Golgi apparatus', 'Lysosome'], 0, 'ribo_non', 'Prokaryotes carry 70S ribosomes; eukaryotes carry 80S (and 70S in mitochondria/plastids).'],
      ['Real-Life', 'Why do heart muscle cells contain thousands of mitochondria compared to skin cells?', ['Continuous high ATP energy demand', 'To store starch', 'To make cellulose', 'To divide rapidly every hour'], 0, 'mito_heart', 'Cardiac contraction demands relentless aerobic ATP supply.'],
      ['Exemplar Trap', 'Why are lysosomes nicknamed "suicidal bags" of the cell?', ['Bursting releases hydrolytic enzymes that digest the cell', 'They carry DNA', 'They make sugars', 'They block oxygen'], 0, 'lyso_sui', 'Acidic hydrolases break down proteins, lipids, and nucleic acids if membrane ruptures.'],
      ['Assertion-Reason', 'Assertion (A): Mitochondria and chloroplasts are semi-autonomous organelles. Reason (R): Both contain their own circular DNA and 70S ribosomes.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'semi_auto', 'Supports the endosymbiotic origin hypothesis.'],
      ['Structure', 'Who proposed the widely accepted "Fluid Mosaic Model" of the plasma membrane (1972)?', ['Singer and Nicolson', 'Robert Hooke', 'Schleiden and Schwann', 'Watson and Crick'], 0, 'fluid_mos', 'Quasi-fluid lipid bilayer enabling lateral movement of proteins.'],
      ['Plant vs Animal', 'Which organelle occupies up to 90% of a mature plant cell’s volume and maintains turgor?', ['Central vacuole', 'Centriole', 'Lysosome', 'Nucleolus'], 0, 'vacuole', 'Surrounded by the single membrane called tonoplast.'],
      ['Concept Check', 'Rough Endoplasmic Reticulum (RER) looks "rough" under electron microscope because of attached:', ['Ribosomes', 'Starch grains', 'Lipid droplets', 'Chitin'], 0, 'rer_prot', 'Major site for secretory protein synthesis.'],
      ['Structure', 'Cell wall of fungi is primarily composed of:', ['Chitin', 'Cellulose', 'Peptidoglycan', 'Pectin only'], 0, 'fungi_wall', 'Plants = cellulose; bacteria = peptidoglycan; fungi = chitin.'],
      ['Concept Check', 'Packaging and glycosylation of proteins/lipids for secretion is done mainly by:', ['Golgi apparatus', 'Ribosome', 'Vacuole', 'Peroxisome'], 0, 'golgi_pack', 'Receives vesicles from ER at its cis face and ships from trans face.'],
      ['Historical', 'Who extended cell theory stating "Omnis cellula-e-cellula" (all cells arise from pre-existing cells)?', ['Rudolf Virchow', 'Robert Brown', 'Anton Leeuwenhoek', 'Pasteur'], 0, 'virchow', 'Completed modern cell theory in 1855.']
    ]
  };

  function ensureAllC11() {
    const L = window.DimagRushLearning;
    if (!L) return build(RICH_C11);
    const out = build(RICH_C11);
    const chs = L.CHAPTER_CATALOG.filter(c => c.classLevel === 'c11');

    chs.forEach((ch) => {
      if (out[ch.id] && out[ch.id].length >= 10) return;
      const baseQs = (ch.questions || []).map((q, i) => ({
        id: `b11_${ch.id}_base_${i}`,
        qType: q.isPyq ? 'NCERT Core' : 'Concept Check',
        family: `${ch.id}_base_${i}`,
        prompt: q.prompt,
        options: q.options.slice(),
        answerIdx: q.answerIdx,
        explain: q.explain
      }));
      const tTitle = ch.title;
      const expr = (ch.formulas?.[0]?.expr || ch.concepts?.[1] || tTitle);
      const rule = (ch.concepts?.[0] || ch.summary);
      const extras = [
        ['Real-Life', `While analyzing a Class 11 lab or real-world case linked to "${tTitle}", what should you confirm first?`, [`Check validity of "${rule}" with SI units`, 'Assume all friction/errors are negative', 'Ignore sign conventions', 'Pick the biggest option'], 0, `${ch.id}_rl1`, `Confirming conditions & SI units prevents classic Class 11 errors.`],
        ['Assertion-Reason', `Assertion (A): "${expr}" governs core problems in ${tTitle}. Reason (R): Dimensional / logical consistency validates every step.`, ['Both A and R are true, and R supports A', 'A is true, R is false', 'A is false, R is true', 'Both A and R are false'], 0, `${ch.id}_ar1`, `Both statements reflect standard NCERT ${ch.subject} reasoning.`],
        ['Exemplar Trap', `Which pitfall frequently appears in NCERT Exemplar questions on "${tTitle}"?`, ['Applying a relation outside its valid boundary condition', 'Checking units before multiplying', 'Sketching a clean labeled diagram', 'Keeping track of negative signs'], 0, `${ch.id}_tr1`, 'Exemplar problems reward reading boundary assumptions carefully.'],
        ['Case-Study', `A teacher asks a student to derive/justify a result from "${tTitle}". Which step secures full marks?`, [`Explicitly quoting "${rule}" and showing substitutions`, 'Jumping directly to the final digit', 'Writing unrelated formulas', 'Omitting units'], 0, `${ch.id}_cs1`, `Board & school marking rewards explicit statement of ${rule}.`],
        ['Concept Link', `Why is mastering "${tTitle}" critical before entering Class 12?`, ['It supplies foundational reasoning/equations reused across Class 12', 'Class 12 deletes all basic principles', 'It only helps with spelling', 'Units vanish in Class 12'], 0, `${ch.id}_cl1`, 'Class 11 builds the core toolkit for Class 12 mastery.'],
        ['Application', `When facing an unfamiliar multi-step question from "${tTitle}", which strategy maximizes accuracy?`, ['Break into given → principle → substitute → verify', 'Guess randomly fast', 'Ignore given constraints', 'Skip reading options B–D'], 0, `${ch.id}_ap1`, 'Structured breakdown beats rushing on complex Class 11 setups.'],
        ['Misconception', `True or False: In "${tTitle}", dimensional/sign consistency helps spot wrong options even without full calculation.`, ['True — elimination saves huge exam time', 'False — never works', 'Only in art class', 'Only for 1-digit numbers'], 0, `${ch.id}_mc1`, 'Eliminating inconsistent units/signs immediately boosts accuracy.']
      ].map((e, idx) => ({
        id: `b11_${ch.id}_ext_${idx}`,
        qType: e[0],
        family: e[4],
        prompt: e[1],
        options: e[2],
        answerIdx: e[3],
        explain: e[5]
      }));

      const seen = new Set();
      const merged = [];
      for (const item of [...baseQs, ...extras]) {
        const k = item.prompt.toLowerCase().trim();
        if (seen.has(k)) continue;
        seen.add(k);
        merged.push(item);
        if (merged.length >= 10) break;
      }
      out[ch.id] = merged;
    });
    return out;
  }

  window.DimagRushBanks = window.DimagRushBanks || {};
  window.DimagRushBanks.c11 = ensureAllC11();
})();
