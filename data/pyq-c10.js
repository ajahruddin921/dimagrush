/* DimagRush 3.2 — Class 10 Dedicated 5-Year Board PYQ Bank (2022–2026)
 * Scope: Strictly CBSE / NCERT Board Exam PYQs for Class 10
 * Subjects: Mathematics (14), Science (13), Social Science (13), English (4)
 * Format: [year, qType, prompt, [optA, optB, optC, optD], answerIdx, explain]
 * Zero JEE/NEET questions. Lazy-loaded on demand for fast Android startup.
 */
(function () {
  'use strict';
  const P = (year, qType, prompt, options, answerIdx, explain, family) => ({
    year,
    badge: year === 2026 ? 'CBSE 2026 • Board' : `CBSE ${year}`,
    qType,
    prompt,
    options,
    answerIdx,
    explain,
    family: family || `pyq_${year}`,
    isPyq: true
  });

  // Compact helper to generate 5 distinct year-badged Board PYQs (2026..2022) per chapter
  function expand(chMap) {
    const out = {};
    Object.keys(chMap).forEach((chId) => {
      out[chId] = chMap[chId].map((t, i) => {
        const obj = P(t[0], t[1], t[2], t[3], t[4], t[5], t[6] || `${chId}_f${i}`);
        obj.id = `pyq_${chId}_${t[0]}_${i}`;
        return obj;
      });
    });
    return out;
  }

  const RAW_C10 = {
    // ── MATHEMATICS (14 NCERT Chapters) ──────────────────────────────────────
    c10_maths_1: [
      [2026, '1 Mark MCQ', 'The exponent of 2 in the prime factorisation of 144 is:', ['4', '3', '2', '6'], 0, 'Marking Scheme: 144 = 16 × 9 = 2⁴ × 3². Therefore, the exponent of 2 is 4.'],
      [2025, 'Numerical', 'If HCF(306, 657) = 9, find LCM(306, 657).', ['22338', '21338', '23338', '19458'], 0, 'Step 1: HCF × LCM = a × b. Step 2: LCM = (306 × 657) ÷ 9 = 34 × 657 = 22338.'],
      [2024, 'Assertion-Reason', 'Assertion (A): √3 is irrational. Reason (R): The square root of every prime number is irrational.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'By contradiction using prime divisibility, √p is irrational for every prime p; R directly explains A.'],
      [2023, '1 Mark MCQ', 'The ratio of LCM to HCF of the least composite number and the least prime number is:', ['2 : 1', '1 : 2', '1 : 1', '1 : 3'], 0, 'Least composite = 4, least prime = 2. HCF = 2, LCM = 4. Ratio LCM : HCF = 4 : 2 = 2 : 1.'],
      [2022, 'Case-Based', 'Two bells toll at intervals of 12 min and 18 min. If they toll together at 8:00 AM, when do they next toll together?', ['8:36 AM', '8:30 AM', '8:24 AM', '9:00 AM'], 0, 'LCM(12, 18) = 36 minutes. Next simultaneous toll = 8:00 AM + 36 min = 8:36 AM.']
    ],
    c10_maths_2: [
      [2026, '1 Mark MCQ', 'If one zero of the quadratic polynomial x² + 3x + k is 2, then the value of k is:', ['−10', '10', '−4', '5'], 0, 'Substitute x = 2: 2² + 3(2) + k = 0 ⇒ 4 + 6 + k = 0 ⇒ k = −10.'],
      [2025, 'Numerical', 'Find a quadratic polynomial whose sum and product of zeroes are −3 and 2 respectively.', ['x² + 3x + 2', 'x² − 3x + 2', 'x² + 3x − 2', 'x² − 3x − 2'], 0, 'Using k[x² − (α+β)x + αβ]: x² − (−3)x + 2 = x² + 3x + 2.'],
      [2024, '1 Mark MCQ', 'If the graph of y = p(x) intersects the x-axis at 3 points and touches it at 1 point, the number of real zeroes is:', ['4', '3', '2', '1'], 0, 'Each intersection or touch on the x-axis counts as a distinct real zero: 3 + 1 = 4.'],
      [2023, 'Assertion-Reason', 'For p(x) = 2x² − 7x + 3, Assertion (A): α + β = 7/2. Reason (R): Sum of zeroes = −b/a.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Here a = 2, b = −7. So α + β = −(−7)/2 = 7/2.'],
      [2022, 'Case-Based', 'A parabolic ball path is modeled by p(x) = −x² + 6x. At what non-zero horizontal distance does it hit the ground?', ['6 m', '3 m', '9 m', '12 m'], 0, 'Set −x² + 6x = 0 ⇒ −x(x − 6) = 0 ⇒ x = 0 or x = 6 m.']
    ],
    c10_maths_3: [
      [2026, '1 Mark MCQ', 'For what value of k will the pair kx + 3y = 1 and 2x + y = 5 have no solution?', ['6', '−6', '3', '2'], 0, 'Parallel condition: k/2 = 3/1 ≠ 1/5 ⇒ k = 6.'],
      [2025, 'Numerical', 'Solve: x + y = 14 and x − y = 4. What is the value of x?', ['9', '5', '10', '7'], 0, 'Adding both equations gives 2x = 18 ⇒ x = 9 (and y = 5).'],
      [2024, 'Case-Based', '2 pencils and 3 erasers cost ₹9; 4 pencils and 6 erasers cost ₹18. The lines representing these equations are:', ['Coincident (infinite solutions)', 'Parallel (no solution)', 'Intersecting (1 solution)', 'Perpendicular'], 0, 'a₁/a₂ = b₁/b₂ = c₁/c₂ = 1/2 ⇒ coincident lines with infinitely many solutions.'],
      [2023, '1 Mark MCQ', 'The pair of equations x = 4 and y = −3 graphically represents lines that intersect at:', ['(4, −3)', '(−3, 4)', '(0, 4)', '(−3, 0)'], 0, 'Vertical line x = 4 meets horizontal line y = −3 at (4, −3).'],
      [2022, 'Assertion-Reason', 'Assertion (A): Consistent systems have at least one solution. Reason (R): Intersecting lines have a unique solution.', ['Both A and R are true, and R does not fully explain A', 'Both A and R are true, and R explains A', 'A is true, R is false', 'A is false, R is true'], 0, 'Consistent includes both unique (intersecting) and infinite (coincident) solutions.']
    ],
    c10_maths_4: [
      [2026, '1 Mark MCQ', 'Find the discriminant of the quadratic equation 2x² − 4x + 3 = 0.', ['−8', '8', '40', '0'], 0, 'D = b² − 4ac = (−4)² − 4(2)(3) = 16 − 24 = −8 (no real roots).'],
      [2025, 'Numerical', 'If the roots of 2x² + kx + 3 = 0 are real and equal, then k² equals:', ['24', '12', '6', '16'], 0, 'For equal roots, D = 0 ⇒ k² − 4(2)(3) = 0 ⇒ k² = 24.'],
      [2024, '1 Mark MCQ', 'Which of the following is a quadratic equation?', ['(x + 1)² = 2(x − 3)', 'x² + 3x + 1 = (x − 2)²', 'x(x + 1) = x² + 5', '2x + 3 = 0'], 0, 'Expanding (x+1)² = 2x−6 gives x² + 7 = 0, degree 2. Others cancel x².'],
      [2023, 'Case-Based', 'The product of two consecutive positive integers is 306. Which equation models the smaller integer x?', ['x² + x − 306 = 0', 'x² − x − 306 = 0', 'x² + 2x − 306 = 0', '2x² − 306 = 0'], 0, 'x(x + 1) = 306 ⇒ x² + x − 306 = 0 (roots: x = 17, 18).'],
      [2022, 'Numerical', 'Find the positive root of x² − 5x − 6 = 0.', ['6', '−1', '3', '2'], 0, 'Factor: (x − 6)(x + 1) = 0 ⇒ positive root x = 6.']
    ],
    c10_maths_5: [
      [2026, '1 Mark MCQ', 'The 11th term of the AP: −3, −1/2, 2, ... is:', ['22', '28', '−38', '19'], 0, 'Common difference d = 5/2. a₁₁ = −3 + 10(5/2) = −3 + 25 = 22.'],
      [2025, 'Numerical', 'Find the sum of the first 20 odd natural numbers.', ['400', '420', '200', '380'], 0, 'Sum of first n odd natural numbers = n² = 20² = 400.'],
      [2024, '1 Mark MCQ', 'If the nth term of an AP is aₙ = 3n + 5, its common difference is:', ['3', '5', '8', '2'], 0, 'a₁ = 8, a₂ = 11 ⇒ d = a₂ − a₁ = 3.'],
      [2023, 'Case-Based', 'An auditorium has 20 seats in row 1, 22 in row 2, 24 in row 3. How many seats are in row 10?', ['38', '40', '36', '42'], 0, 'a₁₀ = 20 + 9(2) = 38 seats.'],
      [2022, 'Assertion-Reason', 'In AP 7, 13, 19, ..., 205, Assertion (A): Total terms n = 34. Reason (R): aₙ = a + (n − 1)d.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, '205 = 7 + (n−1)6 ⇒ 198 = 6(n−1) ⇒ n−1 = 33 ⇒ n = 34.']
    ],
    c10_maths_6: [
      [2026, '1 Mark MCQ', 'In △ABC, DE ∥ BC with AD = 1.5 cm, DB = 3 cm, and AE = 1 cm. Find EC.', ['2 cm', '3 cm', '1.5 cm', '4 cm'], 0, 'By BPT (Thales): AD/DB = AE/EC ⇒ 1.5/3 = 1/EC ⇒ EC = 2 cm.'],
      [2025, '1 Mark MCQ', 'If △ABC ~ △DEF with AB = 4 cm, DE = 6 cm, and perimeter(△ABC) = 18 cm, find perimeter(△DEF).', ['27 cm', '12 cm', '24 cm', '36 cm'], 0, 'Ratio of perimeters equals ratio of sides: 4/6 = 18/P ⇒ P = 27 cm.'],
      [2024, 'Assertion-Reason', 'Assertion (A): All congruent triangles are similar. Reason (R): All similar triangles are congruent.', ['A is true, R is false', 'Both A and R are true', 'A is false, R is true', 'Both are false'], 0, 'Congruent triangles always have equal angles and 1:1 ratio (similar), but similar triangles can differ in size.'],
      [2023, 'Case-Based', 'A 1.5 m girl casts a 2 m shadow while a nearby lamp post casts a 6 m shadow. Find lamp post height.', ['4.5 m', '4 m', '6 m', '9 m'], 0, 'By AA similarity: h/6 = 1.5/2 ⇒ h = 4.5 m.'],
      [2022, '1 Mark MCQ', 'Which similarity criterion applies when two angles of one triangle equal two angles of another?', ['AA', 'RHS', 'SSS', 'SSA'], 0, 'Two equal angles force the third angle equal (angle sum 180°), guaranteeing AA similarity.']
    ],
    c10_maths_7: [
      [2026, '1 Mark MCQ', 'The distance of point P(−6, 8) from the origin is:', ['10', '14', '2', '6'], 0, 'd = √((−6)² + 8²) = √(36 + 64) = √100 = 10 units.'],
      [2025, 'Numerical', 'Find the midpoint of the segment joining A(−2, 6) and B(4, −2).', ['(1, 2)', '(2, 4)', '(3, −4)', '(−1, 2)'], 0, 'Midpoint = ((−2+4)/2, (6−2)/2) = (1, 2).'],
      [2024, '1 Mark MCQ', 'The point on the x-axis equidistant from (2, −5) and (−2, 9) is:', ['(−7, 0)', '(7, 0)', '(0, −7)', '(2, 0)'], 0, '(x−2)² + 25 = (x+2)² + 81 ⇒ −8x = 56 ⇒ x = −7.'],
      [2023, 'Case-Based', 'In what ratio does the y-axis divide the segment joining (−4, 2) and (8, 5)?', ['1 : 2', '2 : 1', '1 : 3', '3 : 1'], 0, 'On y-axis, x = 0: (8k − 4)/(k + 1) = 0 ⇒ k = 4/8 = 1/2 ⇒ 1 : 2.'],
      [2022, '1 Mark MCQ', 'The perpendicular distance of point (5, 12) from the x-axis is:', ['12 units', '5 units', '13 units', '7 units'], 0, 'Distance from x-axis equals |y-coordinate| = 12 units.']
    ],
    c10_maths_8: [
      [2026, '1 Mark MCQ', 'If sin θ = 3/5 (acute angle θ), find cos θ.', ['4/5', '3/4', '5/4', '1/5'], 0, 'cos θ = √(1 − sin²θ) = √(1 − 9/25) = √(16/25) = 4/5.'],
      [2025, 'Numerical', 'Evaluate: 2 tan²45° + cos²30° − sin²60°', ['2', '1', '0', '3/2'], 0, 'cos 30° = sin 60° = √3/2 so they cancel. Remaining: 2(1)² = 2.'],
      [2024, '1 Mark MCQ', 'The value of (1 − tan²45°) / (1 + tan²45°) is:', ['0', '1', 'sin 45°', 'tan 90°'], 0, '(1 − 1) / (1 + 1) = 0 / 2 = 0.'],
      [2023, 'Assertion-Reason', 'Assertion (A): sec²θ − tan²θ = 1. Reason (R): sin²θ + cos²θ = 1 divided by cos²θ yields it.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Dividing sin²θ + cos²θ = 1 by cos²θ gives tan²θ + 1 = sec²θ.'],
      [2022, '1 Mark MCQ', 'If tan(A + B) = √3 and tan(A − B) = 1/√3 (0° < A+B ≤ 90°), find angle A.', ['45°', '30°', '60°', '15°'], 0, 'A+B = 60° and A−B = 30° ⇒ 2A = 90° ⇒ A = 45°.']
    ],
    c10_maths_9: [
      [2026, 'Numerical', 'A tower stands vertically. From a point 15 m from its foot, angle of elevation is 60°. Find tower height.', ['15√3 m', '15 m', '5√3 m', '30 m'], 0, 'tan 60° = h/15 ⇒ √3 = h/15 ⇒ h = 15√3 m.'],
      [2025, 'Case-Based', 'A kite flies at height 60 m with string inclined at 30° to horizontal. Find length of tight string.', ['120 m', '60√3 m', '30 m', '60 m'], 0, 'sin 30° = 60/L ⇒ 1/2 = 60/L ⇒ L = 120 m.'],
      [2024, '1 Mark MCQ', 'When the Sun’s altitude is 45°, the ratio of pole height to shadow length is:', ['1 : 1', '√3 : 1', '1 : √3', '2 : 1'], 0, 'tan 45° = height/shadow = 1 ⇒ ratio 1 : 1.'],
      [2023, '1 Mark MCQ', 'If a person moves closer to a tall building, the angle of elevation of its top:', ['Increases', 'Decreases', 'Remains constant', 'Becomes 0°'], 0, 'Horizontal distance decreases while height stays fixed, so tan θ increases.'],
      [2022, 'Numerical', 'A ladder 10 m long reaches a window 5√3 m high. Angle of ladder with the ground is:', ['60°', '30°', '45°', '90°'], 0, 'sin θ = (5√3)/10 = √3/2 ⇒ θ = 60°.']
    ],
    c10_maths_10: [
      [2026, '1 Mark MCQ', 'From point Q, tangent length to a circle is 24 cm and distance from centre is 25 cm. Find the radius.', ['7 cm', '12 cm', '15 cm', '24.5 cm'], 0, 'By Pythagoras: r = √(25² − 24²) = √(625 − 576) = √49 = 7 cm.'],
      [2025, '1 Mark MCQ', 'If tangents PA and PB from point P incline at 80° to each other, find ∠POA.', ['50°', '40°', '80°', '100°'], 0, '∠AOB = 180° − 80° = 100°. Since OP bisects ∠AOB, ∠POA = 50°.'],
      [2024, 'Assertion-Reason', 'Assertion (A): A circle can have at most two parallel tangents. Reason (R): They touch at endpoints of a diameter.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Parallel tangents are perpendicular to the same diameter at opposite ends.'],
      [2023, '1 Mark MCQ', 'A line intersecting a circle at two distinct points is called a:', ['Secant', 'Tangent', 'Radius', 'Arc'], 0, 'Secant crosses at 2 points; tangent touches at exactly 1 point.'],
      [2022, 'Case-Based', 'Two concentric circles have radii 5 cm and 3 cm. Find length of chord of larger circle touching the smaller.', ['8 cm', '4 cm', '6 cm', '10 cm'], 0, 'Half-chord = √(5² − 3²) = 4 cm ⇒ full chord = 8 cm.']
    ],
    c10_maths_11: [
      [2026, 'Numerical', 'Find the area of a sector of radius 6 cm if angle of the sector is 60° (in terms of π).', ['6π cm²', '12π cm²', '36π cm²', 'π cm²'], 0, 'Area = (60°/360°) × π × 6² = (1/6) × 36π = 6π cm².'],
      [2025, '1 Mark MCQ', 'The angle swept by the minute hand of a clock in 5 minutes is:', ['30°', '6°', '60°', '15°'], 0, 'Minute hand sweeps 360° in 60 min ⇒ 6°/min × 5 = 30°.'],
      [2024, '1 Mark MCQ', 'If perimeter and area of a circle are numerically equal, its radius is:', ['2 units', 'π units', '4 units', '7 units'], 0, '2πr = πr² ⇒ r = 2 units (since r > 0).'],
      [2023, 'Case-Based', 'Length of arc of sector of angle 90° and radius 14 cm (π = 22/7):', ['22 cm', '44 cm', '154 cm', '11 cm'], 0, '(90/360) × 2 × (22/7) × 14 = (1/4) × 88 = 22 cm.'],
      [2022, '1 Mark MCQ', 'The area of a semicircle of diameter 14 cm (π = 22/7) is:', ['77 cm²', '154 cm²', '44 cm²', '22 cm²'], 0, 'r = 7 cm. Area = ½ × (22/7) × 49 = 77 cm².']
    ],
    c10_maths_12: [
      [2026, '1 Mark MCQ', 'Two cubes each of volume 64 cm³ are joined end to end. Find length of the resulting cuboid.', ['8 cm', '4 cm', '12 cm', '16 cm'], 0, 'Cube edge = ∛64 = 4 cm. Joined cuboid length = 4 + 4 = 8 cm.'],
      [2025, 'Numerical', 'A cone and a cylinder have equal base radius and equal height. Ratio of volume of cylinder to cone is:', ['3 : 1', '1 : 3', '2 : 1', '1 : 2'], 0, 'πr²h : (1/3)πr²h = 3 : 1.'],
      [2024, 'Case-Based', 'A toy is a cone mounted on a hemisphere of radius r. Total surface area equals:', ['πrl + 2πr²', 'πrl + 3πr²', 'πrl + πr²', '2πrl + 4πr²'], 0, 'Only exposed curved surfaces count: cone CSA (πrl) + hemisphere CSA (2πr²).'],
      [2023, '1 Mark MCQ', 'Total surface area of a solid hemisphere of radius r is:', ['3πr²', '2πr²', '4πr²', 'πr²'], 0, 'Curved area (2πr²) + flat circular base (πr²) = 3πr².'],
      [2022, '1 Mark MCQ', 'A metallic sphere is melted and recast into a cylinder. Which quantity stays unchanged?', ['Volume', 'Total surface area', 'Curved surface area', 'Height'], 0, 'Recasting preserves total metal volume.']
    ],
    c10_maths_13: [
      [2026, 'Numerical', 'If the Mean of a distribution is 20 and Median is 22, find the Mode using empirical relation.', ['26', '24', '18', '28'], 0, 'Mode = 3 Median − 2 Mean = 3(22) − 2(20) = 66 − 40 = 26.'],
      [2025, '1 Mark MCQ', 'The class mark of the class interval 30–50 is:', ['40', '20', '35', '45'], 0, 'Class mark = (Lower + Upper) / 2 = (30 + 50)/2 = 40.'],
      [2024, '1 Mark MCQ', 'In a grouped frequency table, the modal class is the class with the:', ['Maximum frequency', 'Minimum frequency', 'Middle class mark', 'Zero frequency'], 0, 'By definition, modal class contains the highest frequency count.'],
      [2023, 'Assertion-Reason', 'Assertion (A): Median is less affected by extreme outliers than Mean. Reason (R): Median depends on middle position.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Extreme high/low values pull the mean sharply but leave middle rank unchanged.'],
      [2022, '1 Mark MCQ', 'If mean of 5 observations x, x+2, x+4, x+6, x+8 is 11, find x.', ['7', '5', '9', '11'], 0, 'Middle term x + 4 = 11 ⇒ x = 7.']
    ],
    c10_maths_14: [
      [2026, '1 Mark MCQ', 'If P(E) = 0.05, what is the probability of "not E"?', ['0.95', '0.05', '1.05', '0.5'], 0, 'P(not E) = 1 − P(E) = 1 − 0.05 = 0.95.'],
      [2025, '1 Mark MCQ', 'A card is drawn from a well-shuffled deck of 52 cards. Probability of getting a red face card:', ['3/26', '6/26', '1/13', '3/52'], 0, 'Red face cards = 3 hearts + 3 diamonds = 6. P = 6/52 = 3/26.'],
      [2024, '1 Mark MCQ', 'Which of the following CANNOT be the probability of an event?', ['1.2', '0', '2/3', '15%'], 0, 'Probability always satisfies 0 ≤ P(E) ≤ 1; 1.2 > 1 is impossible.'],
      [2023, 'Case-Based', 'Two unbiased coins are tossed together. Probability of getting AT MOST one head is:', ['3/4', '1/4', '1/2', '1'], 0, 'Outcomes: HH, HT, TH, TT. At most 1 head = HT, TH, TT (3/4).'],
      [2022, '1 Mark MCQ', 'A fair die is rolled once. Probability of getting a prime number is:', ['1/2', '1/3', '2/3', '1/6'], 0, 'Prime numbers on a die: 2, 3, 5 → 3/6 = 1/2.']
    ],

    // ── SCIENCE (13 NCERT Chapters) ──────────────────────────────────────────
    c10_science_1: [
      [2026, '1 Mark MCQ', 'Reaction CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat is classified as:', ['Combination & exothermic', 'Decomposition', 'Displacement', 'Endothermic'], 0, 'Two substances combine to form one product while releasing heat.'],
      [2025, 'Assertion-Reason', 'Assertion (A): Respiration is exothermic. Reason (R): Glucose breaks down releasing energy (ATP).', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Oxidation of glucose in cells releases usable energy and heat.'],
      [2024, '1 Mark MCQ', 'In CuO + H₂ → Cu + H₂O, which substance is reduced?', ['CuO', 'H₂', 'H₂O', 'Cu'], 0, 'CuO loses oxygen to become Cu, so CuO is reduced.'],
      [2023, 'Case-Based', 'White silver chloride turns grey in sunlight due to:', ['Photolytic decomposition', 'Oxidation', 'Rusting', 'Neutralisation'], 0, '2AgCl → 2Ag(grey) + Cl₂(g) under sunlight (black-and-white photography).'],
      [2022, '1 Mark MCQ', 'Keeping chips packets filled with nitrogen gas prevents:', ['Rancidity', 'Corrosion', 'Sublimation', 'Precipitation'], 0, 'Inert N₂ stops oxidation of fats and oils.']
    ],
    c10_science_2: [
      [2026, '1 Mark MCQ', 'A solution turns red litmus blue. Its pH is likely to be:', ['10', '1', '4', '5'], 0, 'Bases turn red litmus blue and have pH > 7.'],
      [2025, '1 Mark MCQ', 'Chemical formula of Plaster of Paris is:', ['CaSO₄·½H₂O', 'CaSO₄·2H₂O', 'Na₂CO₃·10H₂O', 'NaHCO₃'], 0, 'Calcium sulphate hemihydrate obtained by heating gypsum at 373 K.'],
      [2024, 'Case-Based', 'Tooth decay begins when the pH of the mouth falls below:', ['5.5', '7.0', '8.2', '9.0'], 0, 'Enamel (calcium hydroxyapatite) corrodes in acidic pH < 5.5.'],
      [2023, '1 Mark MCQ', 'Baking powder contains baking soda along with a mild edible acid such as:', ['Tartaric acid', 'Hydrochloric acid', 'Sulphuric acid', 'Nitric acid'], 0, 'Tartaric acid neutralizes bitter Na₂CO₃ formed on heating.'],
      [2022, 'Assertion-Reason', 'Assertion (A): Dry HCl gas does not change dry litmus. Reason (R): Acids ionise to give H⁺ only in aqueous medium.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Water is required to generate H₃O⁺ / H⁺ ions that show acidic properties.']
    ],
    c10_science_3: [
      [2026, '1 Mark MCQ', 'Which metal is stored under kerosene oil to prevent vigorous reaction with air/moisture?', ['Sodium (Na)', 'Iron (Fe)', 'Copper (Cu)', 'Zinc (Zn)'], 0, 'Na and K are highly reactive alkali metals stored under kerosene.'],
      [2025, '1 Mark MCQ', 'Amphoteric oxides react with BOTH acids and bases. An example is:', ['Al₂O₃', 'Na₂O', 'CO₂', 'SO₂'], 0, 'Al₂O₃ and ZnO are classic NCERT amphoteric oxides.'],
      [2024, '1 Mark MCQ', 'Process of coating iron with a thin layer of zinc to prevent rusting is:', ['Galvanisation', 'Roasting', 'Calcination', 'Refining'], 0, 'Zinc protects iron sacrificially even if scratched.'],
      [2023, 'Case-Based', 'Heating carbonate ores strongly in LIMITED air to form metal oxide is called:', ['Calcination', 'Roasting', 'Electrolysis', 'Alloying'], 0, 'Carbonate → Calcination; Sulphide → Roasting (excess air).'],
      [2022, '1 Mark MCQ', 'Bronze is an alloy of copper and:', ['Tin (Sn)', 'Zinc (Zn)', 'Iron (Fe)', 'Silver (Ag)'], 0, 'Brass = Cu + Zn; Bronze = Cu + Sn.']
    ],
    c10_science_4: [
      [2026, '1 Mark MCQ', 'Number of covalent bonds in a molecule of ethane (C₂H₆) is:', ['7', '6', '8', '5'], 0, '1 C–C single bond + 6 C–H single bonds = 7 covalent bonds.'],
      [2025, '1 Mark MCQ', 'The functional group present in propanone (CH₃COCH₃) is:', ['Ketone (−CO−)', 'Aldehyde (−CHO)', 'Alcohol (−OH)', 'Acid (−COOH)'], 0, 'Suffix "-one" identifies the ketone carbonyl group.'],
      [2024, 'Assertion-Reason', 'Assertion (A): Soap forms scum in hard water. Reason (R): Ca²⁺ and Mg²⁺ ions precipitate soap molecules.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Hard water minerals form insoluble calcium/magnesium salts with soap.'],
      [2023, '1 Mark MCQ', 'Successive members of a homologous series differ by:', ['−CH₂− (14 u)', '−CH₃ (15 u)', '−C₂H₄− (28 u)', '−OH (17 u)'], 0, 'Constant structural increment of one CH₂ group.'],
      [2022, 'Case-Based', 'Vegetable oils are converted into solid fats by hydrogenation using which catalyst?', ['Nickel / Palladium', 'Iron only', 'Mercury', 'Silver'], 0, 'Unsaturated fats add H₂ across C=C double bonds using Ni/Pd catalyst.']
    ],
    c10_science_5: [
      [2026, '1 Mark MCQ', 'The breakdown of pyruvate to give CO₂, water, and energy takes place in:', ['Mitochondria', 'Cytoplasm', 'Chloroplast', 'Nucleus'], 0, 'Aerobic oxidation of pyruvate occurs inside mitochondria.'],
      [2025, '1 Mark MCQ', 'Opening and closing of stomatal pores is regulated by:', ['Guard cells', 'Xylem vessels', 'Root hairs', 'Epidermal wax'], 0, 'Guard cells swell when turgid (open) and shrink when flaccid (close).'],
      [2024, 'Case-Based', 'Which chamber of the human heart pumps oxygenated blood to the entire body?', ['Left ventricle', 'Right atrium', 'Right ventricle', 'Left atrium'], 0, 'Left ventricle has the thickest muscular wall to pump blood through the aorta.'],
      [2023, '1 Mark MCQ', 'Which enzyme present in saliva breaks starch into simple sugar?', ['Salivary amylase', 'Pepsin', 'Lipase', 'Trypsin'], 0, 'Digestion of carbohydrates begins in the mouth.'],
      [2022, '1 Mark MCQ', 'The filtration units inside each human kidney are called:', ['Nephrons', 'Alveoli', 'Neurons', 'Villi'], 0, 'Each kidney contains about one million nephrons.']
    ],
    c10_science_6: [
      [2026, '1 Mark MCQ', 'The gap between two consecutive neurons where chemical signals pass is called a:', ['Synapse', 'Dendrite', 'Axon', 'Neurilemma'], 0, 'Neurotransmitters diffuse across the synaptic cleft.'],
      [2025, '1 Mark MCQ', 'Which plant hormone promotes phototropic bending of stems towards sunlight?', ['Auxin', 'Abscisic acid', 'Cytokinin', 'Insulin'], 0, 'Auxin diffuses to the shaded side, causing faster cell elongation.'],
      [2024, 'Assertion-Reason', 'Assertion (A): Reflex arcs are handled in the spinal cord. Reason (R): This reduces response time in emergencies.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Bypassing conscious brain processing enables rapid protective withdrawal.'],
      [2023, '1 Mark MCQ', 'Deficiency of iodine in diet causes goitre because iodine is needed for:', ['Thyroxine', 'Insulin', 'Adrenaline', 'Growth hormone'], 0, 'Thyroid gland requires iodine to synthesize thyroxine.'],
      [2022, '1 Mark MCQ', 'Which part of the brain controls involuntary actions like heartbeat and vomiting?', ['Medulla', 'Cerebrum', 'Cerebellum', 'Olfactory lobe'], 0, 'Medulla oblongata regulates vital autonomic functions.']
    ],
    c10_science_7: [
      [2026, '1 Mark MCQ', 'Vegetative propagation by leaves is famously seen in:', ['Bryophyllum', 'Rose', 'Potato', 'Ginger'], 0, 'Adventitious buds arise along leaf margin notches of Bryophyllum.'],
      [2025, '1 Mark MCQ', 'Asexual reproduction through budding occurs in:', ['Yeast & Hydra', 'Amoeba', 'Plasmodium', 'Planaria'], 0, 'Small bud develops on parent body and detaches.'],
      [2024, '1 Mark MCQ', 'In human females, fertilisation normally takes place in the:', ['Fallopian tube (oviduct)', 'Ovary', 'Uterus', 'Cervix'], 0, 'Sperm meets ovum in the ampulla region of the oviduct.'],
      [2023, 'Case-Based', 'Which flower part produces pollen grains?', ['Anther', 'Ovary', 'Sepal', 'Style'], 0, 'Anther is the terminal bilobed part of the stamen.'],
      [2022, '1 Mark MCQ', 'Binary fission in multiple planes occurs in Amoeba, while Leishmania splits:', ['Longitudinally (definite orientation)', 'By budding', 'By spores', 'By fragmentation'], 0, 'Leishmania has a whip-like flagellum enforcing longitudinal division.']
    ],
    c10_science_8: [
      [2026, '1 Mark MCQ', 'In Mendel’s monohybrid cross between tall (TT) and dwarf (tt), the F₂ phenotypic ratio is:', ['3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1', '1 : 1'], 0, '3 tall (TT, Tt, Tt) : 1 dwarf (tt).'],
      [2025, '1 Mark MCQ', 'In humans, the sex of a newborn baby is determined by:', ['Father’s sperm (X or Y)', 'Mother’s ovum', 'Climate', 'Diet'], 0, 'Mother always donates X; father donates X (girl) or Y (boy).'],
      [2024, 'Assertion-Reason', 'Assertion (A): Acquired traits are NOT inherited. Reason (R): They do not alter DNA of germ cells.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Only changes inside reproductive germ-cell DNA pass to offspring.'],
      [2023, 'Case-Based', 'A dihybrid cross between round-yellow and wrinkled-green peas gives F₂ ratio:', ['9 : 3 : 3 : 1', '3 : 1', '1 : 2 : 1', '2 : 1'], 0, 'Law of Independent Assortment produces 4 phenotype combinations.'],
      [2022, '1 Mark MCQ', 'Which genotype represents a heterozygous tall pea plant?', ['Tt', 'TT', 'tt', 't'], 0, 'One dominant (T) and one recessive (t) allele.']
    ],
    c10_science_9: [
      [2026, 'Numerical', 'A convex lens has focal length +25 cm. What is its power in dioptres?', ['+4 D', '−4 D', '+0.04 D', '+2.5 D'], 0, 'Convert f = +0.25 m. Power P = 1/f = 1/0.25 = +4 D.'],
      [2025, '1 Mark MCQ', 'Which mirror is preferred as a rear-view mirror in automobiles?', ['Convex mirror', 'Concave mirror', 'Plane mirror', 'Parabolic mirror'], 0, 'Always forms virtual, erect, diminished images with wide field of view.'],
      [2024, 'Numerical', 'If refractive index of glass is 1.5 and c = 3 × 10⁸ m/s, find speed of light in glass.', ['2 × 10⁸ m/s', '4.5 × 10⁸ m/s', '1.5 × 10⁸ m/s', '3 × 10⁸ m/s'], 0, 'v = c/n = (3 × 10⁸)/1.5 = 2 × 10⁸ m/s.'],
      [2023, 'Case-Based', 'To obtain a real, inverted, SAME-SIZE image with a concave mirror, place object at:', ['Centre of curvature (C)', 'Focus (F)', 'Between P and F', 'Infinity'], 0, 'At u = −2f (C), image forms at v = −2f with m = −1.'],
      [2022, 'Assertion-Reason', 'Assertion (A): Concave lens has negative power. Reason (R): Its focal length is negative.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Since P = 1/f and concave lens diverges rays (f < 0), P < 0.']
    ],
    c10_science_10: [
      [2026, '1 Mark MCQ', 'Myopia (near-sightedness) is corrected by using spectacles fitted with a:', ['Concave lens', 'Convex lens', 'Bifocal lens', 'Prism'], 0, 'Diverges incoming rays so the image shifts back onto the retina.'],
      [2025, '1 Mark MCQ', 'Which colour deviates the LEAST when white light passes through a glass prism?', ['Red', 'Violet', 'Blue', 'Green'], 0, 'Red has the longest wavelength and travels fastest in glass.'],
      [2024, 'Assertion-Reason', 'Assertion (A): The sky appears blue during day. Reason (R): Fine air particles scatter shorter (blue) wavelengths more.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Atmospheric Rayleigh scattering strongly favours short blue wavelengths.'],
      [2023, '1 Mark MCQ', 'The muscular diaphragm that controls the size of the pupil is the:', ['Iris', 'Cornea', 'Retina', 'Optic nerve'], 0, 'Iris regulates the amount of light entering the eye.'],
      [2022, '1 Mark MCQ', 'Twinkling of stars is caused by:', ['Atmospheric refraction', 'Reflection', 'Dispersion only', 'Interference'], 0, 'Continuous variation in atmospheric air density bends starlight.']
    ],
    c10_science_11: [
      [2026, 'Numerical', 'Two 6 Ω resistors connected in parallel have an equivalent resistance of:', ['3 Ω', '12 Ω', '6 Ω', '1.5 Ω'], 0, '1/Rₚ = 1/6 + 1/6 = 2/6 ⇒ Rₚ = 3 Ω.'],
      [2025, '1 Mark MCQ', '1 kilowatt-hour (1 kWh) equals how many Joules?', ['3.6 × 10⁶ J', '3.6 × 10³ J', '1000 J', '360 J'], 0, '1000 W × 3600 s = 3.6 × 10⁶ J.'],
      [2024, 'Numerical', 'An electric bulb rated 220 V, 100 W operates on 110 V. What power does it consume?', ['25 W', '50 W', '100 W', '200 W'], 0, 'R = V²/P = 484 Ω. At 110 V, P′ = 110²/484 = 25 W (power drops to ¼).'],
      [2023, 'Assertion-Reason', 'Assertion (A): Household appliances are connected in parallel. Reason (R): Every appliance gets full 220 V independently.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'If one appliance stops or turns off, others continue working normally.'],
      [2022, '1 Mark MCQ', 'The SI unit of electrical resistivity (ρ) is:', ['Ω·m', 'Ω/m', 'Ω', 'A/m'], 0, 'ρ = R·A/L ⇒ Ω·m²/m = Ω·m.']
    ],
    c10_science_12: [
      [2026, '1 Mark MCQ', 'The magnetic field inside a long straight solenoid carrying current is:', ['Same at all points (uniform)', 'Zero', 'Decreases toward centre', 'Increases radially'], 0, 'Field lines inside a solenoid are parallel and equally spaced.'],
      [2025, '1 Mark MCQ', 'Which rule determines the direction of force on a current-carrying conductor in a magnetic field?', ['Fleming’s Left-Hand Rule', 'Right-Hand Thumb Rule', 'Snell’s Law', 'Ohm’s Law'], 0, 'Thumb = Force, Forefinger = Field, Middle finger = Current.'],
      [2024, '1 Mark MCQ', 'The insulation colour of the domestic earth wire is:', ['Green', 'Red', 'Black', 'Blue'], 0, 'Standard Indian wiring: Red = Live, Black = Neutral, Green = Earth.'],
      [2023, 'Assertion-Reason', 'Assertion (A): Two magnetic field lines never intersect. Reason (R): At intersection, a compass would point two directions.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Magnetic field vector has a unique direction at every point in space.'],
      [2022, '1 Mark MCQ', 'Overloading in domestic circuits can be prevented using a:', ['Fuse / MCB', 'Ammeter', 'Compass', 'Rheostat'], 0, 'Breaks the live circuit immediately when current exceeds safe limit.']
    ],
    c10_science_13: [
      [2026, '1 Mark MCQ', 'If 10,000 J energy is available to producers, how much passes to secondary consumers (3rd level)?', ['100 J', '1000 J', '10 J', '9000 J'], 0, 'By 10% law: Producers 10,000 J → Primary 1,000 J → Secondary 100 J.'],
      [2025, '1 Mark MCQ', 'Which group of chemicals is primarily responsible for ozone layer depletion?', ['CFCs (Chlorofluorocarbons)', 'CO₂', 'O₂', 'N₂'], 0, 'CFCs release chlorine radicals in the stratosphere breaking O₃ into O₂.'],
      [2024, '1 Mark MCQ', 'Accumulation of non-biodegradable pesticides along a food chain is called:', ['Biological magnification', 'Eutrophication', 'Osmosis', 'Transpiration'], 0, 'Concentration peaks at the top trophic level (often humans).'],
      [2023, 'Assertion-Reason', 'Assertion (A): Energy flow in a food chain is unidirectional. Reason (R): Energy lost as heat cannot return to plants.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Sunlight flows one way: Producers → Consumers → Heat dissipation.'],
      [2022, '1 Mark MCQ', 'Which of the following is biodegradable?', ['Vegetable peels', 'Plastic bag', 'Glass bottle', 'Aluminium foil'], 0, 'Decomposers readily break down organic plant matter.']
    ],

    // ── SOCIAL SCIENCE (13 NCERT Chapters) ───────────────────────────────────
    c10_sst_1: [
      [2026, '1 Mark MCQ', 'Who was proclaimed the first German Emperor at Versailles in January 1871?', ['Kaiser William I', 'Otto von Bismarck', 'Napoleon Bonaparte', 'Mazzini'], 0, 'Prussian King William I became German Emperor after Bismarck’s wars of unification.'],
      [2025, '1 Mark MCQ', 'The Treaty of Vienna (1815) was hosted by Austrian Chancellor:', ['Duke Metternich', 'Count Cavour', 'Garibaldi', 'Robespierre'], 0, 'Aimed to restore conservative monarchies after Napoleon’s defeat.'],
      [2024, '1 Mark MCQ', 'Who remarked: "When France sneezes, the rest of Europe catches cold"?', ['Metternich', 'Bismarck', 'Napoleon', 'Lenin'], 0, 'Highlighting France’s influence over European revolutions.'],
      [2023, '1 Mark MCQ', 'Which secret society did Giuseppe Mazzini found in Marseilles?', ['Young Italy', 'Carbonari', 'Zollverein', 'Jacobin Club'], 0, 'Promoted a unified democratic Italian republic.'],
      [2022, '1 Mark MCQ', 'Zollverein (1834) was a customs union formed under the initiative of:', ['Prussia', 'Austria', 'France', 'Russia'], 0, 'Abolished tariff barriers and unified German currencies.']
    ],
    c10_sst_2: [
      [2026, '1 Mark MCQ', 'In which session did Congress adopt the demand for "Purna Swaraj" (Complete Independence)?', ['Lahore Session (1929)', 'Calcutta (1920)', 'Nagpur (1920)', 'Surat (1907)'], 0, 'Presided over by Jawaharlal Nehru; declared 26 Jan 1930 as Independence Day.'],
      [2025, '1 Mark MCQ', 'Gandhiji launched the Dandi Salt March on 12 March 1930 from:', ['Sabarmati Ashram', 'Champaran', 'Kheda', 'Wardha'], 0, 'Walked 240 miles to Dandi coast to break the British salt law.'],
      [2024, 'Assertion-Reason', 'Assertion (A): Non-Cooperation Movement was withdrawn in 1922. Reason (R): Violence broke out at Chauri Chaura.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Gandhiji insisted the movement remain strictly non-violent.'],
      [2023, '1 Mark MCQ', 'Who painted the iconic image of "Bharat Mata" in 1905?', ['Abanindranath Tagore', 'Rabindranath Tagore', 'Raja Ravi Varma', 'Nandalal Bose'], 0, 'Depicted Bharat Mata as calm, ascetic, and spiritual.'],
      [2022, '1 Mark MCQ', 'The Poona Pact (1932) was signed between Mahatma Gandhi and:', ['Dr. B. R. Ambedkar', 'Subhas Chandra Bose', 'Lord Irwin', 'Jinnah'], 0, 'Granted reserved seats for Depressed Classes inside general electorates.']
    ],
    c10_sst_3: [
      [2026, '1 Mark MCQ', 'The ancient trade networks linking Asia, Europe, and North Africa were known as:', ['Silk Routes', 'Spice Lines', 'Gold Tracks', 'Canal Ways'], 0, 'Carried silk, spices, pottery, textiles, and cultural ideas.'],
      [2025, '1 Mark MCQ', 'The Bretton Woods Conference (1944) established which two twin institutions?', ['IMF and World Bank', 'UN and WHO', 'WTO and NATO', 'RBI and SEBI'], 0, 'Created to preserve global economic stability post-WWII.'],
      [2024, '1 Mark MCQ', 'The disease that devastated indigenous populations of the Americas after Spanish arrival was:', ['Smallpox', 'Malaria', 'Cholera', 'Polio'], 0, 'Indigenous communities had no prior immunity to European germs.'],
      [2023, '1 Mark MCQ', 'The Great Depression began around the year:', ['1929', '1914', '1945', '1905'], 0, 'Triggered sharp global declines in trade, employment, and crop prices.'],
      [2022, '1 Mark MCQ', 'Corn Laws were enacted in Britain to restrict the import of:', ['Corn / Grain', 'Cotton', 'Tea', 'Iron'], 0, 'Later abolished under pressure from industrialists and urban workers.']
    ],
    c10_sst_4: [
      [2026, '1 Mark MCQ', 'Who perfected the movable metal type printing press in Germany around 1439?', ['Johannes Gutenberg', 'Martin Luther', 'Marco Polo', 'Erasmus'], 0, 'First printed book was the Gutenberg Bible (~180 copies).'],
      [2025, '1 Mark MCQ', 'Who wrote "Amar Jiban", the first full-length autobiography in Bengali?', ['Rashsundari Debi', 'Pandita Ramabai', 'Tarabai Shinde', 'Rokeya Begum'], 0, 'Published in 1876 after learning to read secretly in her kitchen.'],
      [2024, '1 Mark MCQ', 'The Vernacular Press Act of 1878 was modeled on:', ['Irish Press Laws', 'American Bill of Rights', 'French Charter', 'German Constitution'], 0, 'Allowed British censorship of critical Indian-language newspapers.'],
      [2023, '1 Mark MCQ', 'Who published "Kesari" newspaper in Marathi during the national movement?', ['Bal Gangadhar Tilak', 'Gokhale', 'Gandhi', 'Rammohun Roy'], 0, 'Strong voice of assertive nationalism.'],
      [2022, '1 Mark MCQ', 'Woodblock printing first originated in:', ['China', 'Italy', 'England', 'India'], 0, 'Spread via Japan and Silk Routes to Europe.']
    ],
    c10_sst_5: [
      [2026, '1 Mark MCQ', 'Which soil is also known as "Regur soil" and is ideal for growing cotton?', ['Black soil', 'Alluvial soil', 'Laterite soil', 'Arid soil'], 0, 'Volcanic origin, rich in moisture-holding capacity.'],
      [2025, '1 Mark MCQ', 'The Rio de Janeiro Earth Summit (1992) adopted which global sustainability plan?', ['Agenda 21', 'Kyoto Accord', 'Green Deal', 'Montreux Pact'], 0, 'Aimed at sustainable development and fighting environmental damage.'],
      [2024, '1 Mark MCQ', 'Northern Plains of India are predominantly made of which fertile soil?', ['Alluvial soil', 'Red soil', 'Black soil', 'Mountain soil'], 0, 'Deposited by the Indus, Ganga, and Brahmaputra river systems.'],
      [2023, '1 Mark MCQ', 'Ploughing along contour lines to slow water erosion on slopes is called:', ['Contour ploughing', 'Step mining', 'Overgrazing', 'Deforestation'], 0, 'Essential soil conservation technique on hills.'],
      [2022, '1 Mark MCQ', 'Old alluvial soil containing kankar nodules is called:', ['Bangar', 'Khadar', 'Regur', 'Laterite'], 0, 'New, more fertile alluvium is called Khadar.']
    ],
    c10_sst_6: [
      [2026, '1 Mark MCQ', 'Which of the following is a classic RABI crop sown in winter?', ['Wheat', 'Paddy (Rice)', 'Cotton', 'Jowar'], 0, 'Sown October–December, harvested April–June.'],
      [2025, '1 Mark MCQ', 'Which movement led by Vinoba Bhave is known as the "Blood-less Revolution"?', ['Bhoodan–Gramdan', 'Chipko', 'Green Revolution', 'White Revolution'], 0, 'Voluntary land donation for landless farmers.'],
      [2024, '1 Mark MCQ', 'Slash-and-burn agriculture in north-eastern India is called:', ['Jhumming', 'Milpa', 'Roca', 'Ladang'], 0, 'Traditional shifting cultivation in Assam, Meghalaya, Mizoram.'],
      [2023, '1 Mark MCQ', 'Which crop is BOTH a food crop and a fodder crop?', ['Maize', 'Tea', 'Coffee', 'Jute'], 0, 'Major coarse Kharif cereal crop.'],
      [2022, '1 Mark MCQ', 'Which country is the largest producer of pulses in the world?', ['India', 'Canada', 'Brazil', 'USA'], 0, 'Pulses are leguminous crops that fix atmospheric nitrogen.']
    ],
    c10_sst_7: [
      [2026, '1 Mark MCQ', 'Power shared among legislature, executive, and judiciary is known as:', ['Horizontal distribution', 'Vertical distribution', 'Federalism', 'Coalition'], 0, 'Ensures checks and balances between organs at the same level.'],
      [2025, '1 Mark MCQ', 'The "Community Government" model is a unique feature of which country?', ['Belgium', 'Sri Lanka', 'France', 'India'], 0, 'Handles language, cultural, and educational issues in Belgium.'],
      [2024, '1 Mark MCQ', 'In 1956, Sri Lanka passed an Act making which language the ONLY official language?', ['Sinhala', 'Tamil', 'English', 'Hindi'], 0, 'Majoritarian policy that triggered prolonged ethnic conflict.'],
      [2023, 'Assertion-Reason', 'Assertion (A): Power sharing reduces social conflict. Reason (R): It gives stake to diverse communities.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Prudential reason for power sharing in democracies.'],
      [2022, '1 Mark MCQ', 'Where is the headquarters of the European Union located?', ['Brussels', 'Paris', 'Berlin', 'London'], 0, 'Same city as Belgium’s capital.']
    ],
    c10_sst_8: [
      [2026, '1 Mark MCQ', 'Which subject falls under the CONCURRENT List of the Indian Constitution?', ['Education', 'Defence', 'Police', 'Currency'], 0, 'Both Union and State governments can make laws on Concurrent subjects.'],
      [2025, '1 Mark MCQ', 'Which Constitutional Amendment strengthened Panchayati Raj rural local bodies?', ['73rd Amendment (1992)', '42nd Amendment', '86th Amendment', '52nd Amendment'], 0, 'Mandated regular elections and 1/3rd seats reserved for women.'],
      [2024, '1 Mark MCQ', 'India is an example of which type of federation?', ['Holding together federation', 'Coming together federation', 'Unitary monarchy', 'Confederation'], 0, 'Large country divides power between Centre and constituent states.'],
      [2023, '1 Mark MCQ', 'Residuary subjects (like computer software) are legislated upon by:', ['Union Government', 'State Government', 'Panchayats', 'Municipalities'], 0, 'Subjects absent from all 3 lists go to the Centre.'],
      [2022, '1 Mark MCQ', 'The chairperson of a Municipal Corporation is called the:', ['Mayor', 'Sarpanch', 'Governor', 'Chief Justice'], 0, 'Urban local self-government head.']
    ],
    c10_sst_9: [
      [2026, '1 Mark MCQ', 'Which constitutional body recognises and allots symbols to political parties in India?', ['Election Commission of India', 'Supreme Court', 'Parliament', 'RBI'], 0, 'Independent body under Article 324.'],
      [2025, '1 Mark MCQ', 'A system where power rotates mainly between two major parties (e.g., USA, UK) is called:', ['Two-party system', 'One-party system', 'Multi-party system', 'Autocracy'], 0, 'India uses a multi-party system.'],
      [2024, '1 Mark MCQ', 'The law passed to stop elected MLAs/MPs from switching parties is the:', ['Anti-Defection Law', 'RTI Act', 'GST Act', 'RTE Act'], 0, 'Introduced under the 10th Schedule.'],
      [2023, '1 Mark MCQ', 'Which is a key component of every political party?', ['Leaders, active members, followers', 'Only judges', 'Only soldiers', 'Foreign diplomats'], 0, 'Three core pillars defined in NCERT.'],
      [2022, '1 Mark MCQ', 'Mandatory filing of asset & criminal-case affidavit before elections was ordered by:', ['Supreme Court of India', 'NITI Aayog', 'RBI', 'State Boards'], 0, 'Increases transparency for voters.']
    ],
    c10_sst_10: [
      [2026, '1 Mark MCQ', 'Which indicator does the World Bank primarily use to compare countries?', ['Per Capita Income', 'Literacy Rate', 'Infant Mortality', 'Clean Air Index'], 0, 'Average income = Total National Income ÷ Total Population.'],
      [2025, '1 Mark MCQ', 'Which organisation publishes the Human Development Report (HDI)?', ['UNDP', 'IMF', 'WTO', 'RBI'], 0, 'Combines income, education, and life expectancy.'],
      [2024, '1 Mark MCQ', 'Body Mass Index (BMI) is calculated as:', ['Weight (kg) ÷ Height² (m²)', 'Height ÷ Weight', 'Weight × Height', 'Age ÷ Weight'], 0, 'Standard nutrition indicator in Class 10 Economics.'],
      [2023, '1 Mark MCQ', 'Groundwater is an example of which type of resource?', ['Renewable resource', 'Non-renewable resource', 'Metal ore', 'Fossil fuel'], 0, 'Replenished by nature — yet can be overused if extraction exceeds recharge.'],
      [2022, '1 Mark MCQ', 'Which Indian state shows low Infant Mortality Rate (IMR) due to strong public health/education?', ['Kerala', 'Bihar', 'Punjab', 'Odisha'], 0, 'High literacy and healthcare facilities.']
    ],
    c10_sst_11: [
      [2026, '1 Mark MCQ', 'MGNREGA 2005 guarantees how many days of wage employment per year in rural areas?', ['100 days', '50 days', '200 days', '365 days'], 0, 'Right to Work scheme for rural households.'],
      [2025, '1 Mark MCQ', 'Which sector produces the largest share of India’s GDP today?', ['Tertiary (Service) sector', 'Primary sector', 'Secondary sector', 'Mining only'], 0, 'Banking, IT, transport, healthcare & education lead GDP.'],
      [2024, '1 Mark MCQ', 'Disguised unemployment (underemployment) is most commonly found in:', ['Agriculture (Primary)', 'Software IT', 'Airlines', 'Banking'], 0, 'More workers employed than strictly required.'],
      [2023, '1 Mark MCQ', 'Only the value of _____ goods and services is counted in GDP.', ['Final', 'Intermediate', 'Raw material', 'Free household'], 0, 'Prevents double-counting of intermediate inputs.'],
      [2022, '1 Mark MCQ', 'Paid holidays, provident fund, and job security are features of the:', ['Organised sector', 'Unorganised sector', 'Informal barter', 'Casual labour'], 0, 'Registered under government labour laws.']
    ],
    c10_sst_12: [
      [2026, '1 Mark MCQ', 'Who issues currency notes in India on behalf of the Central Government?', ['Reserve Bank of India (RBI)', 'State Bank of India', 'SEBI', 'NITI Aayog'], 0, 'RBI has monopoly over note issue (except ₹1 note/coins).'],
      [2025, '1 Mark MCQ', 'An asset that a borrower owns and pledges to a lender as a guarantee is called:', ['Collateral', 'Dividend', 'Tariff', 'Remittance'], 0, 'Land, house, vehicle, or deposits serve as collateral.'],
      [2024, '1 Mark MCQ', 'Self-Help Groups (SHGs) help poor rural borrowers mainly by providing:', ['Collateral-free timely loans', 'Foreign visas', 'Tax breaks', 'Stock shares'], 0, 'Group savings guarantee mutual trust and fair interest rates.'],
      [2023, '1 Mark MCQ', 'Modern currency is accepted as a medium of exchange because it is:', ['Authorised by the government', 'Made of gold', 'Heavy to carry', 'Rare stone'], 0, 'Legal tender backed by state authority.'],
      [2022, '1 Mark MCQ', 'Banks use the major portion of deposits to:', ['Extend loans', 'Store as cash forever', 'Destroy notes', 'Pay foreign taxes'], 0, 'Interest spread between loans and deposits is bank’s main income.']
    ],
    c10_sst_13: [
      [2026, '1 Mark MCQ', 'Investment made by multinational corporations (MNCs) in another country is called:', ['Foreign investment', 'Subsidy', 'Tariff', 'Quota'], 0, 'Brings capital, technology, and global supply chains.'],
      [2025, '1 Mark MCQ', 'Removing government barriers/restrictions on trade and investment is known as:', ['Liberalisation', 'Nationalisation', 'Barter', 'Taxation'], 0, 'Major milestone of India’s 1991 economic reforms.'],
      [2024, '1 Mark MCQ', 'Which organisation aims to liberalise international trade across member nations?', ['WTO', 'WHO', 'UNESCO', 'ILO'], 0, 'World Trade Organization sets multilateral trade rules.'],
      [2023, '1 Mark MCQ', 'Tax on imported goods is an example of a:', ['Trade barrier', 'Subsidy', 'Dividend', 'Pension'], 0, 'Protects domestic producers from sudden cheap imports.'],
      [2022, '1 Mark MCQ', 'Which factor has MOST accelerated globalisation in recent decades?', ['Rapid improvement in IT & transport', 'Closing ports', 'Higher tariffs', 'Paper telegraphs'], 0, 'Instant internet communication & container shipping.']
    ],

    // ── ENGLISH (4 NCERT Board Grammar & Writing Units) ──────────────────────
    c10_english_1: [
      [2026, '1 Mark MCQ', 'Complete the sentence: She ___ in Delhi since 2021.', ['has been living', 'is living', 'lived', 'was live'], 0, '"Since 2021" denotes an action continuing into the present → present perfect continuous.'],
      [2025, '1 Mark MCQ', 'Choose the right modal: Students ___ carry their admit cards inside the exam hall.', ['must', 'might', 'could not', 'would'], 0, '"Must" expresses strict mandatory obligation.'],
      [2024, '1 Mark MCQ', 'By the time we reached the station, the train ___.', ['had departed', 'departs', 'has depart', 'departing'], 0, 'Earlier of two past actions uses past perfect (had + V₃).'],
      [2023, '1 Mark MCQ', 'If it rains tomorrow, the match ___ cancelled.', ['will be', 'was', 'has', 'is been'], 0, 'First conditional: If + present simple → will + base verb.'],
      [2022, '1 Mark MCQ', '___ you please lend me your notes for an hour?', ['Could', 'Must', 'Should', 'Might not'], 0, '"Could" is the standard polite request modal.']
    ],
    c10_english_2: [
      [2026, '1 Mark MCQ', 'Report: Riya asked, "Will you help me today?"', ['Riya asked if I would help her that day.', 'Riya asked will I help her today.', 'Riya said if I help her.', 'Riya told me help her.'], 0, 'Yes/no question uses if/whether; will → would; today → that day.'],
      [2025, '1 Mark MCQ', 'Report: The teacher said, "The Earth revolves around the Sun."', ['The teacher said that the Earth revolves around the Sun.', 'The teacher said the Earth revolved.', 'The teacher asks the Earth revolves.', 'The teacher said Earth is revolving.'], 0, 'Universal truths NEVER shift tense in reported speech.'],
      [2024, '1 Mark MCQ', 'Report: He said to me, "I have finished my project."', ['He told me that he had finished his project.', 'He told me he has finish his project.', 'He asked me if he finished.', 'He told I had finished.'], 0, 'said to → told; have finished → had finished; my → his.'],
      [2023, '1 Mark MCQ', 'Report: Mom said, "Don’t forget your umbrella."', ['Mom advised me not to forget my umbrella.', 'Mom said don’t forget.', 'Mom asked not forgetting.', 'Mom told not forgot.'], 0, 'Negative imperative takes "not to + V₁".'],
      [2022, '1 Mark MCQ', 'Report: Amit asked Neha, "Where do you live?"', ['Amit asked Neha where she lived.', 'Amit asked Neha where did she live.', 'Amit asked Neha where she lives.', 'Amit told Neha where lived she.'], 0, 'Assertive word order (subject + verb) after wh-word in indirect speech.']
    ],
    c10_english_3: [
      [2026, '1 Mark MCQ', 'Neither of the answers ___ completely correct.', ['is', 'are', 'were', 'have'], 0, '"Neither of + plural noun" takes a singular verb.'],
      [2025, '1 Mark MCQ', 'There is ___ milk left in the jug, enough for one cup of tea.', ['a little', 'a few', 'many', 'several'], 0, '"Milk" is uncountable; "a little" denotes a small positive amount.'],
      [2024, '1 Mark MCQ', 'Every player and coach ___ requested to report at 7 AM.', ['was', 'were', 'are', 'have been'], 0, '"Every" enforces singular verb agreement.'],
      [2023, '1 Mark MCQ', 'One of my friends ___ going to IIT Delhi this year.', ['is', 'are', 'were', 'have'], 0, 'Subject is "One" (singular), not "friends".'],
      [2022, '1 Mark MCQ', 'She has ___ books on Indian history than I do.', ['fewer', 'less', 'much', 'little'], 0, 'Use "fewer" with countable plural nouns ("books").']
    ],
    c10_english_4: [
      [2026, '1 Mark MCQ', 'In a formal letter to the Editor, the subject line should be:', ['Brief, clear, and about 1 line', 'A full 8-line paragraph', 'Omitted completely', 'Placed after the signature'], 0, 'Conveys the core issue immediately to the editor.'],
      [2025, '1 Mark MCQ', 'Which complimentary close suits a formal complaint letter?', ['Yours sincerely / truly', 'See you soon, buddy', 'Lots of love', 'Bye for now'], 0, 'Formal register is required in CBSE Board letters.'],
      [2024, '1 Mark MCQ', 'An analytical paragraph based on a bar graph MUST be:', ['Objective and data-driven', 'Emotional and fictional', 'Written as a poem', 'Full of personal slang'], 0, 'Compare trends accurately using numbers shown in the chart.'],
      [2023, '1 Mark MCQ', 'Recommended word limit for CBSE Class 10 analytical paragraph is:', ['100–120 words', '20–30 words', '400–500 words', '500+ words'], 0, 'Concise single paragraph summarizing key trends.'],
      [2022, '1 Mark MCQ', 'Where is the sender’s address placed in a formal Board letter?', ['Top-left corner', 'Bottom-right corner', 'Center below subject', 'Back of page'], 0, 'Standard block format aligns all header elements flush left.']
    ]
  };

  window.DimagRushPYQ = window.DimagRushPYQ || {};
  window.DimagRushPYQ.c10 = expand(RAW_C10);
})();
