/* DimagRush 3.2 — Class 12 Dedicated 5-Year Board PYQ Bank (2022–2026)
 * Scope: Strictly CBSE / NCERT Board Exam PYQs for Class 12 (PCM & PCB)
 * Subjects: Physics (14), Chemistry (10), Mathematics (13), Biology (13)
 * Zero JEE/NEET competitive PYQs. Lazy-loaded on demand.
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

  const RAW_C12 = {
    // ── PHYSICS (14 NCERT Chapters) ──────────────────────────────────────────
    c12_physics_1: [
      [2026, '1 Mark MCQ', 'SI unit of electric flux is:', ['N·m²/C (or V·m)', 'N/C', 'C/m²', 'J/C'], 0, 'Flux Φ = E·A ⇒ (N/C)·m² = N·m²/C.'],
      [2025, 'Assertion-Reason', 'Assertion (A): Two electric field lines never cross. Reason (R): Intersection would imply two field directions at one point.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Electric field vector is unique at every point.'],
      [2024, 'Numerical', 'Net electric flux out of a closed cube enclosing a dipole (+q, −q) is:', ['Zero', 'q/ε₀', '2q/ε₀', '−q/ε₀'], 0, 'By Gauss’s law, q_net = +q − q = 0 ⇒ Φ = 0.'],
      [2023, '1 Mark MCQ', 'If distance between two point charges is doubled, the Coulomb force becomes:', ['One-fourth (F/4)', 'Half (F/2)', 'Double (2F)', 'Four times (4F)'], 0, 'F ∝ 1/r² ⇒ doubling r divides F by 2² = 4.'],
      [2022, '1 Mark MCQ', 'Torque on a dipole p placed at angle θ to uniform electric field E is:', ['pE sin θ', 'pE cos θ', '−pE cos θ', 'pE'], 0, 'Vector form τ = p × E, magnitude pE sin θ.']
    ],
    c12_physics_2: [
      [2026, 'Numerical', 'A 4 μF capacitor is charged to 100 V. Energy stored in it is:', ['0.02 J', '0.04 J', '0.4 J', '0.2 J'], 0, 'U = ½CV² = ½ × (4 × 10⁻⁶) × 10⁴ = 0.02 J.'],
      [2025, '1 Mark MCQ', 'Work done in moving a charge q along an equipotential surface is:', ['Zero', 'qV', 'qE', 'q/V'], 0, 'ΔV = 0 along equipotential surface ⇒ W = qΔV = 0.'],
      [2024, '1 Mark MCQ', 'Inserting a dielectric slab (K > 1) between plates of an isolated capacitor makes its capacitance:', ['K times larger', '1/K times', 'Unchanged', 'Zero'], 0, 'C = Kε₀A/d increases linearly with dielectric constant K.'],
      [2023, '1 Mark MCQ', 'Two 6 μF capacitors connected in series have equivalent capacitance:', ['3 μF', '12 μF', '6 μF', '1.5 μF'], 0, '1/C = 1/6 + 1/6 ⇒ C = 3 μF.'],
      [2022, '1 Mark MCQ', 'Electric potential due to a point charge varies with distance r as:', ['1/r', '1/r²', 'r', '1/r³'], 0, 'V = kq/r.']
    ],
    c12_physics_3: [
      [2026, '1 Mark MCQ', 'Kirchhoff’s junction rule (ΣI = 0) is a direct consequence of conservation of:', ['Charge', 'Energy', 'Momentum', 'Angular momentum'], 0, 'No charge accumulates or vanishes at a circuit node.'],
      [2025, '1 Mark MCQ', 'Kirchhoff’s loop rule (ΣV = 0) is based on conservation of:', ['Energy', 'Charge', 'Mass', 'Current'], 0, 'Total potential rise equals total potential drop in a closed loop.'],
      [2024, '1 Mark MCQ', 'Temperature coefficient of resistance (α) for semiconductors like Silicon is:', ['Negative', 'Positive', 'Zero', 'Infinite'], 0, 'Higher T releases more charge carriers, lowering resistance.'],
      [2023, 'Numerical', 'In a balanced Wheatstone bridge, if R₁=2 Ω, R₂=4 Ω, R₃=3 Ω, find R₄:', ['6 Ω', '1.5 Ω', '8 Ω', '12 Ω'], 0, 'R₁/R₂ = R₃/R₄ ⇒ 2/4 = 3/R₄ ⇒ R₄ = 6 Ω.'],
      [2022, '1 Mark MCQ', 'SI unit of drift velocity mobility (μ = v_d / E) is:', ['m²·V⁻¹·s⁻¹', 'm/s', 'V/m', 'Ω·m'], 0, '(m/s) ÷ (V/m) = m²/(V·s).']
    ],
    c12_physics_4: [
      [2026, '1 Mark MCQ', 'Work done by a uniform magnetic field on a moving charged particle is:', ['Zero', 'qvB', 'mv²/r', 'qvB/2'], 0, 'Lorentz magnetic force q(v×B) is always perpendicular to velocity v.'],
      [2025, '1 Mark MCQ', 'A galvanometer is converted into an ammeter by connecting a:', ['Low-resistance shunt in parallel', 'High resistance in series', 'Capacitor in parallel', 'Inductor in series'], 0, 'Shunt carries excess current and lowers total meter resistance.'],
      [2024, '1 Mark MCQ', 'SI unit of magnetic field strength B is:', ['Tesla (T)', 'Weber (Wb)', 'Henry (H)', 'Gauss (SI)'], 0, '1 T = 1 Wb/m² = 1 N/(A·m).'],
      [2023, '1 Mark MCQ', 'Two parallel wires carrying currents in the SAME direction:', ['Attract each other', 'Repel each other', 'Experience zero force', 'Rotate at 90°'], 0, 'By Biot–Savart + Lorentz force, same-direction currents attract.'],
      [2022, '1 Mark MCQ', 'Path of a charged particle entering perpendicular to a uniform magnetic field is:', ['Circular', 'Straight line', 'Parabolic', 'Hyperbolic'], 0, 'Magnetic force supplies constant centripetal force.']
    ],
    c12_physics_5: [
      [2026, '1 Mark MCQ', 'Which material has small negative magnetic susceptibility (χ < 0)?', ['Diamagnetic', 'Paramagnetic', 'Ferromagnetic', 'Ferrite'], 0, 'Weakly repelled by magnetic fields (e.g., copper, bismuth, water).'],
      [2025, '1 Mark MCQ', 'Relative permeability (μᵣ) of a ferromagnetic substance is:', ['Much greater than 1 (μᵣ >> 1)', 'Less than 1', 'Equal to 0', 'Negative'], 0, 'Strongly concentrates magnetic field lines.'],
      [2024, '1 Mark MCQ', 'Soft iron is preferred for electromagnets because it has:', ['High permeability & low retentivity', 'Low permeability', 'High coercivity', 'Zero conductivity'], 0, 'Magnetises and demagnetises quickly when current switches.'],
      [2023, '1 Mark MCQ', 'SI unit of magnetic dipole moment is:', ['A·m² (or J/T)', 'N/A', 'T·m', 'Wb/m'], 0, 'M = N·I·A.'],
      [2022, '1 Mark MCQ', 'Magnetic field lines outside a bar magnet run from:', ['North to South pole', 'South to North pole', 'Center outward', 'Randomly'], 0, 'Form continuous closed loops (S → N inside).']
    ],
    c12_physics_6: [
      [2026, '1 Mark MCQ', 'Lenz’s law is a direct consequence of the law of conservation of:', ['Energy', 'Charge', 'Momentum', 'Angular momentum'], 0, 'Induced current opposes cause, requiring mechanical work to supply electrical energy.'],
      [2025, '1 Mark MCQ', 'SI unit of self-inductance (L) is:', ['Henry (H)', 'Farad (F)', 'Weber (Wb)', 'Tesla (T)'], 0, '1 H = 1 V·s/A.'],
      [2024, 'Numerical', 'Magnetic flux changes from 0.2 Wb to 0.6 Wb in 0.2 s. Magnitude of induced emf:', ['2 V', '0.8 V', '4 V', '1 V'], 0, '|ε| = ΔΦ/Δt = (0.6 − 0.2)/0.2 = 0.4/0.2 = 2 V.'],
      [2023, '1 Mark MCQ', 'Energy stored inside an inductor L carrying steady current I is:', ['½LI²', 'LI²', '½CV²', 'I²R'], 0, 'Magnetic field energy density integrates to ½LI².'],
      [2022, '1 Mark MCQ', 'Motional emf induced across a rod of length l moving perpendicular to field B at speed v:', ['Blv', 'Bl/v', 'Bv/l', 'B²lv'], 0, 'Standard Faraday motional emf expression.']
    ],
    c12_physics_7: [
      [2026, '1 Mark MCQ', 'At resonance in a series LCR circuit, the power factor cos φ equals:', ['1', '0', '0.5', '1/√2'], 0, 'X_L = X_C ⇒ Z = R, phase angle φ = 0° ⇒ cos 0° = 1.'],
      [2025, 'Numerical', 'Peak voltage of 220 V RMS Indian domestic AC supply is approximately:', ['311 V', '220 V', '155 V', '440 V'], 0, 'V₀ = Vᵣₘₛ × √2 = 220 × 1.414 ≈ 311 V.'],
      [2024, '1 Mark MCQ', 'A step-up transformer works ONLY on:', ['Alternating Current (AC)', 'Steady DC', 'Static charge', 'Batteries'], 0, 'Requires changing magnetic flux to induce emf in secondary coil.'],
      [2023, '1 Mark MCQ', 'Impedance of a pure capacitor C at angular frequency ω is:', ['1/(ωC)', 'ωC', 'ωL', 'R'], 0, 'Capacitive reactance X_C = 1/(ωC).'],
      [2022, '1 Mark MCQ', 'Average power consumed by a pure inductor over one complete AC cycle is:', ['Zero', 'VᵣₘₛIᵣₘₛ', 'I²X_L', '½V₀I₀'], 0, 'Phase difference φ = 90° ⇒ cos 90° = 0 (wattless current).']
    ],
    c12_physics_8: [
      [2026, '1 Mark MCQ', 'Which EM wave has the shortest wavelength and highest frequency?', ['Gamma rays', 'X-rays', 'Ultraviolet', 'Microwaves'], 0, 'Emitted in nuclear transitions; highest photon energy.'],
      [2025, '1 Mark MCQ', 'EM waves used for cooking in microwave ovens and radar systems are:', ['Microwaves', 'Gamma rays', 'Infrared', 'X-rays'], 0, 'Resonate with water molecules for dielectric heating.'],
      [2024, '1 Mark MCQ', 'Speed of EM waves in vacuum is given by:', ['1 / √(μ₀ε₀)', '√(μ₀ε₀)', 'μ₀ / ε₀', 'ε₀ / μ₀'], 0, 'Equals c ≈ 3 × 10⁸ m/s.'],
      [2023, '1 Mark MCQ', 'Electric field E and magnetic field B vectors in an EM wave are:', ['Mutually perpendicular to each other and propagation', 'Parallel', 'At 45°', 'Static'], 0, 'Transverse wave nature.'],
      [2022, '1 Mark MCQ', 'Which EM waves keep Earth warm via greenhouse effect (heat waves)?', ['Infrared rays', 'Gamma rays', 'X-rays', 'Radio waves'], 0, 'Trapped by atmospheric CO₂ and water vapour.']
    ],
    c12_physics_9: [
      [2026, '1 Mark MCQ', 'Optical fibres operate on the principle of:', ['Total internal reflection', 'Diffraction', 'Polarisation', 'Interference'], 0, 'Core refractive index exceeds cladding so light reflects internally with minimal loss.'],
      [2025, 'Numerical', 'Critical angle for glass (n = 2) with respect to air is:', ['30°', '45°', '60°', '90°'], 0, 'sin i_c = 1/n = 1/2 ⇒ i_c = 30°.'],
      [2024, '1 Mark MCQ', 'A concave lens of refractive index 1.5 immersed in a liquid of refractive index 1.5 behaves as:', ['Plane glass sheet (invisible)', 'Convex lens', 'Concave mirror', 'Prism'], 0, 'Lens maker: (n_lens/n_med − 1) = 0 ⇒ 1/f = 0 (f = ∞).'],
      [2023, '1 Mark MCQ', 'For a compound microscope, magnifying power increases when focal length of objective lens:', ['Decreases', 'Increases', 'Stays infinite', 'Equals eyepiece'], 0, 'M ∝ 1/(f_o · f_e).'],
      [2022, '1 Mark MCQ', 'Final image formed by an astronomical telescope in normal adjustment is:', ['Virtual, inverted, at infinity', 'Real, erect', 'Same size', 'Inside tube'], 0, 'Angular magnification M = f_o / f_e.']
    ],
    c12_physics_10: [
      [2026, '1 Mark MCQ', 'In Young’s Double Slit Experiment (YDSE), if slit separation d is halved, fringe width β:', ['Doubles', 'Halves', 'Stays same', 'Quadruples'], 0, 'β = λD/d ⇒ inversely proportional to d.'],
      [2025, '1 Mark MCQ', 'Two independent light bulbs CANNOT act as coherent sources because:', ['Phase difference varies randomly', 'They emit different masses', 'They are bright', 'They lack voltage'], 0, 'Coherence requires constant phase difference over time.'],
      [2024, '1 Mark MCQ', 'Shape of wavefront emitted by a point source at finite distance is:', ['Spherical', 'Plane', 'Cylindrical', 'Triangular'], 0, 'Waves spread equally in all 3D directions.'],
      [2023, '1 Mark MCQ', 'Phenomenon proving light is a TRANSVERSE wave is:', ['Polarisation', 'Interference', 'Diffraction', 'Refraction'], 0, 'Longitudinal waves (like sound) cannot be polarised.'],
      [2022, '1 Mark MCQ', 'If YDSE apparatus is submerged in water (n = 4/3), the fringe width:', ['Decreases', 'Increases', 'Becomes zero', 'Stays unchanged'], 0, 'λ′ = λ/n decreases ⇒ β′ = β/n decreases.']
    ],
    c12_physics_11: [
      [2026, '1 Mark MCQ', 'Maximum kinetic energy of emitted photoelectrons depends on:', ['Frequency of incident light', 'Intensity of light', 'Exposure duration', 'Plate area'], 0, 'Einstein equation: Kₘₐₓ = hν − Φ₀.'],
      [2025, '1 Mark MCQ', 'Increasing intensity of light (above threshold frequency) increases:', ['Photoelectric current', 'Stopping potential', 'Threshold frequency', 'Work function'], 0, 'More photons/sec eject more electrons/sec.'],
      [2024, '1 Mark MCQ', 'de Broglie wavelength of a particle of momentum p is given by:', ['λ = h / p', 'λ = h · p', 'λ = p / h', 'λ = h / p²'], 0, 'Links wave nature λ with particle momentum p = mv.'],
      [2023, '1 Mark MCQ', 'Which metal has the lowest work function (most sensitive to visible light)?', ['Caesium (Cs)', 'Platinum', 'Copper', 'Iron'], 0, 'Alkali metals release photoelectrons easily.'],
      [2022, '1 Mark MCQ', 'Rest mass of a photon is:', ['Zero', '1.6 × 10⁻²⁷ kg', '9.1 × 10⁻³¹ kg', 'Infinite'], 0, 'Photons travel strictly at c with zero rest mass.']
    ],
    c12_physics_12: [
      [2026, '1 Mark MCQ', 'Energy of an electron in the first excited state (n = 2) of hydrogen atom is:', ['−3.4 eV', '−13.6 eV', '−1.51 eV', '−0.85 eV'], 0, 'Eₙ = −13.6/n² ⇒ −13.6/4 = −3.4 eV.'],
      [2025, '1 Mark MCQ', 'The Balmer series of hydrogen spectrum lies in the:', ['Visible region', 'Ultraviolet', 'Infrared', 'X-ray'], 0, 'Transitions ending at n = 2 emit visible light.'],
      [2024, '1 Mark MCQ', 'In Bohr’s model, angular momentum of electron in nth orbit is quantised as:', ['nh / (2π)', 'nh', 'h / (2nπ)', 'n²h'], 0, 'Second Bohr postulate: L = mvr = nh/(2π).'],
      [2023, '1 Mark MCQ', 'Rutherford’s alpha-particle scattering discovered the:', ['Atomic nucleus', 'Neutron', 'Electron spin', 'Quarks'], 0, 'Rare backward deflection revealed tiny dense positive core.'],
      [2022, '1 Mark MCQ', 'Ratio of radii of 1st and 2nd Bohr orbits in hydrogen is:', ['1 : 4', '1 : 2', '2 : 1', '1 : 8'], 0, 'rₙ ∝ n² ⇒ 1² : 2² = 1 : 4.']
    ],
    c12_physics_13: [
      [2026, '1 Mark MCQ', 'Nuclear density of any nucleus of mass number A is:', ['Nearly independent of A (constant)', 'Proportional to A', 'Proportional to A¹/³', 'Inversely proportional to A'], 0, 'Volume ∝ (A¹/³)³ = A cancels mass ∝ A.'],
      [2025, '1 Mark MCQ', 'Highest binding energy per nucleon occurs around:', ['Fe-56 (~8.75 MeV)', 'H-2', 'U-238', 'He-4'], 0, 'Iron region nuclei are the most tightly bound / stable.'],
      [2024, '1 Mark MCQ', 'Energy source inside the Sun and stars is:', ['Nuclear fusion', 'Nuclear fission', 'Chemical combustion', 'Radioactive beta decay'], 0, 'Hydrogen nuclei fuse to form helium releasing huge energy.'],
      [2023, '1 Mark MCQ', 'Two nuclei with the SAME number of neutrons (different Z) are called:', ['Isotones', 'Isotopes', 'Isobars', 'Isomers'], 0, 'Isotopes = same Z; Isobars = same A; Isotones = same N.'],
      [2022, '1 Mark MCQ', '1 atomic mass unit (1 u) corresponds to an energy equivalent of roughly:', ['931.5 MeV', '13.6 eV', '511 keV', '100 J'], 0, 'From Einstein’s E = Δm·c².']
    ],
    c12_physics_14: [
      [2026, '1 Mark MCQ', 'Doping pure silicon with a pentavalent impurity (like Phosphorus) forms:', ['n-type semiconductor', 'p-type semiconductor', 'Insulator', 'Superconductor'], 0, 'Provides extra free electrons (majority carriers).'],
      [2025, '1 Mark MCQ', 'A p-n junction diode used to convert AC to DC is called a:', ['Rectifier', 'Transistor', 'Oscillator', 'Transformer'], 0, 'Conducts current primarily during forward half-cycles.'],
      [2024, '1 Mark MCQ', 'Under forward bias, the depletion layer width of a p-n diode:', ['Decreases', 'Increases', 'Doubles', 'Stays constant'], 0, 'Applied field opposes built-in barrier potential.'],
      [2023, '1 Mark MCQ', 'In a p-type semiconductor, the majority charge carriers are:', ['Holes', 'Free electrons', 'Protons', 'Neutrons'], 0, 'Trivalent dopants (B, Al) create acceptor holes.'],
      [2022, '1 Mark MCQ', 'At absolute zero (0 K), a pure (intrinsic) semiconductor behaves as an:', ['Insulator', 'Ideal conductor', 'Magnet', 'Metal'], 0, 'Valence band full, conduction band empty.']
    ],

    // ── CHEMISTRY (10 NCERT Chapters) ────────────────────────────────────────
    c12_chemistry_1: [
      [2026, '1 Mark MCQ', 'Which of the following is a colligative property?', ['Osmotic pressure', 'Density', 'Refractive index', 'Colour'], 0, 'Depends only on solute particle count, not chemical identity.'],
      [2025, '1 Mark MCQ', 'For complete dissociation of K₂SO₄ in dilute water, the van ’t Hoff factor i approaches:', ['3', '2', '1', '4'], 0, 'K₂SO₄ → 2K⁺ + SO₄²⁻ (3 ions per formula unit).'],
      [2024, '1 Mark MCQ', 'Solubility of a gas in a liquid decreases with increase in:', ['Temperature', 'Pressure', 'Stirring (at constant T)', 'Volume'], 0, 'Dissolution of gases is generally exothermic (Henry’s Law).'],
      [2023, '1 Mark MCQ', 'An ideal solution strictly obeys Raoult’s law and has:', ['ΔH_mix = 0, ΔV_mix = 0', 'ΔH_mix > 0', 'ΔV_mix < 0', 'i = 0'], 0, 'A–B interactions equal A–A and B–B interactions.'],
      [2022, '1 Mark MCQ', 'Which concentration term is completely INDEPENDENT of temperature?', ['Molality (m)', 'Molarity (M)', 'Normality', '% w/v'], 0, 'Expressed in moles per kg of solvent (mass doesn’t expand with T).']
    ],
    c12_chemistry_2: [
      [2026, '1 Mark MCQ', 'SI unit of molar conductivity (Λₘ) is:', ['S·m²·mol⁻¹', 'S·m⁻¹', 'Ω·m', 'C/mol'], 0, 'Λₘ = κ / c.'],
      [2025, '1 Mark MCQ', 'On dilution of a weak electrolyte (like CH₃COOH), its molar conductivity:', ['Increases sharply', 'Decreases', 'Remains zero', 'Stays constant'], 0, 'Degree of dissociation α increases steeply on dilution.'],
      [2024, '1 Mark MCQ', 'Quantity of charge carried by 1 mole of electrons (1 Faraday) is roughly:', ['96500 C', '1 C', '6.02 × 10²³ C', '1000 C'], 0, 'Nₐ × e ≈ 6.022×10²³ × 1.602×10⁻¹⁹ ≈ 96485 C/mol.'],
      [2023, '1 Mark MCQ', 'Relation between standard Gibbs energy and cell EMF is:', ['ΔG° = −nFE°_cell', 'ΔG° = +nFE°', 'ΔG° = −E°/nF', 'ΔG° = nR/E°'], 0, 'Positive E° corresponds to spontaneous negative ΔG°.'],
      [2022, '1 Mark MCQ', 'In a galvanic cell, oxidation always occurs at the:', ['Anode (negative)', 'Cathode', 'Salt bridge', 'Voltmeter'], 0, 'Remember: LOAN (Left, Oxidation, Anode, Negative).']
    ],
    c12_chemistry_3: [
      [2026, '1 Mark MCQ', 'Unit of rate constant k for a FIRST-ORDER reaction is:', ['s⁻¹', 'mol·L⁻¹·s⁻¹', 'L·mol⁻¹·s⁻¹', 'Dimensionless'], 0, 'Rate = k[A]¹ ⇒ k = s⁻¹.'],
      [2025, 'Numerical', 'Half-life of a first-order reaction with k = 0.693 s⁻¹ is:', ['1 s', '2 s', '0.5 s', '10 s'], 0, 't₁/₂ = 0.693 / k = 0.693 / 0.693 = 1 s.'],
      [2024, '1 Mark MCQ', 'A catalyst increases the rate of a reaction by:', ['Lowering activation energy (Eₐ)', 'Increasing ΔH', 'Raising temperature', 'Changing equilibrium K'], 0, 'Provides an alternate lower-energy pathway.'],
      [2023, 'Assertion-Reason', 'Assertion (A): First-order t₁/₂ is independent of initial concentration. Reason (R): t₁/₂ = 0.693/k.', ['Both A and R are true, and R explains A', 'Both A and R are true, R does not explain A', 'A is true, R is false', 'A is false, R is true'], 0, 'Formula contains no [R]₀ term.'],
      [2022, '1 Mark MCQ', 'Molecularity of an elementary reaction CANNOT be:', ['Zero or fractional', '1', '2', '3'], 0, 'Requires colliding integer count of molecules.']
    ],
    c12_chemistry_4: [
      [2026, '1 Mark MCQ', 'Transition metal ions form coloured compounds mainly due to:', ['d–d electronic transitions', 's–s transitions', 'Radioactivity', 'Low melting point'], 0, 'Unpaired d-electrons absorb visible light frequencies.'],
      [2025, '1 Mark MCQ', 'Steady decrease in atomic/ionic radii across the lanthanoid series is called:', ['Lanthanoid contraction', 'Screening jump', 'Photoelectric effect', 'Hückel rule'], 0, 'Poor shielding by 4f electrons.'],
      [2024, '1 Mark MCQ', 'Which 3d transition element shows the highest oxidation state (+7)?', ['Manganese (Mn)', 'Iron (Fe)', 'Copper (Cu)', 'Zinc (Zn)'], 0, 'Seen in KMnO₄ (MnO₄⁻).'],
      [2023, '1 Mark MCQ', 'Why is Zn²⁺ ion completely colourless and diamagnetic?', ['Fully filled 3d¹⁰ subshell', 'Empty 3d⁰', 'Unpaired 4s¹', 'High mass'], 0, 'No unpaired d-electrons for d–d transitions.'],
      [2022, '1 Mark MCQ', 'Spin-only magnetic moment formula (in BM) is:', ['√[n(n + 2)]', 'n(n + 2)', 'n²', '√n'], 0, 'Where n = number of unpaired electrons.']
    ],
    c12_chemistry_5: [
      [2026, '1 Mark MCQ', 'Coordination number of Fe in K₄[Fe(CN)₆] is:', ['6', '4', '2', '10'], 0, 'Six monodentate CN⁻ ligands coordinate directly to Fe²⁺.'],
      [2025, '1 Mark MCQ', 'EDTA⁴⁻ is an example of a:', ['Hexadentate ligand', 'Monodentate ligand', 'Bidentate ligand', 'Neutral gas'], 0, 'Binds via 2 N and 4 O donor atoms.'],
      [2024, '1 Mark MCQ', 'Relation between tetrahedral (Δₜ) and octahedral (Δ₀) crystal field splitting:', ['Δₜ = (4/9)Δ₀', 'Δₜ = (9/4)Δ₀', 'Δₜ = 2Δ₀', 'Δₜ = Δ₀'], 0, 'Always smaller in tetrahedral complexes.'],
      [2023, '1 Mark MCQ', 'Complexes containing ligands like CN⁻ and CO are generally:', ['Low-spin (strong-field)', 'High-spin', 'Weakly bonded', 'Insoluble oxides'], 0, 'Top of spectrochemical series causes electron pairing.'],
      [2022, '1 Mark MCQ', 'Oxidation state of Ni in [Ni(CO)₄] is:', ['0', '+2', '+4', '−2'], 0, 'CO is a neutral ligand ⇒ oxidation state of Ni is 0.']
    ],
    c12_chemistry_6: [
      [2026, '1 Mark MCQ', 'Order of reactivity of alkyl halides toward the SN2 mechanism is:', ['1° > 2° > 3°', '3° > 2° > 1°', '2° > 3° > 1°', 'All equal'], 0, 'Least steric hindrance permits easy backside attack.'],
      [2025, '1 Mark MCQ', 'SN1 reactions proceed via formation of a:', ['Planar carbocation intermediate', 'Single transition state only', 'Carbanion', 'Free radical only'], 0, '3° carbocation is most stable → 3° > 2° > 1°.'],
      [2024, '1 Mark MCQ', 'SN2 reaction at a chiral carbon proceeds with:', ['Complete inversion of configuration', 'Retention only', 'Racemisation', 'No reaction'], 0, 'Walden inversion flips stereochemistry.'],
      [2023, '1 Mark MCQ', 'Chloroform stored in dark brown bottles prevents formation of toxic gas:', ['Phosgene (COCl₂)', 'Methane', 'Ammonia', 'Chlorine only'], 0, 'Slow aerial oxidation in sunlight produces poisonous phosgene.'],
      [2022, '1 Mark MCQ', 'Reaction of aryl halide with sodium in dry ether to give diphenyl is:', ['Fittig reaction', 'Wurtz reaction', 'Cannizzaro', 'Aldol'], 0, 'Coupling of two aryl halides.']
    ],
    c12_chemistry_7: [
      [2026, '1 Mark MCQ', 'Reagent used to distinguish 1°, 2°, and 3° alcohols rapidly is:', ['Lucas reagent (conc. HCl + ZnCl₂)', 'Tollen’s reagent', 'Fehling’s solution', 'Bromine water'], 0, '3° gives instant turbidity, 2° in ~5 min, 1° only on heating.'],
      [2025, '1 Mark MCQ', 'Why is phenol more acidic than ethanol?', ['Phenoxide ion is resonance-stabilised', 'Ethanol has no H', 'Phenol is a gas', 'Phenol lacks oxygen'], 0, 'Negative charge delocalises over benzene ring.'],
      [2024, '1 Mark MCQ', 'Williamson synthesis is the standard method to prepare:', ['Ethers', 'Aldehydes', 'Amines', 'Esters'], 0, 'R–ONa + R′–X → R–O–R′ + NaX (SN2).'],
      [2023, '1 Mark MCQ', 'Reimer–Tiemann reaction converts phenol into:', ['Salicylaldehyde', 'Benzoic acid', 'Aniline', 'Toluene'], 0, 'Uses CHCl₃ + aq. NaOH.'],
      [2022, '1 Mark MCQ', 'Kolbe’s reaction of sodium phenoxide with CO₂ yields:', ['Salicylic acid', 'Benzene', 'Ethanol', 'Chlorobenzene'], 0, 'Used to manufacture aspirin.']
    ],
    c12_chemistry_8: [
      [2026, '1 Mark MCQ', 'Tollen’s test (silver mirror) is given by:', ['Aldehydes', 'Ketones', 'Alkanes', 'Ethers'], 0, 'Aldehydes reduce ammoniacal AgNO₃ to metallic silver.'],
      [2025, '1 Mark MCQ', 'Aldol condensation occurs in aldehydes/ketones having at least one:', ['α-hydrogen atom', 'Benzene ring', 'Triple bond', 'Nitrogen atom'], 0, 'Base abstracts acidic α-H to form enolate.'],
      [2024, '1 Mark MCQ', 'Aldehydes with NO α-hydrogen (like HCHO, C₆H₅CHO) undergo:', ['Cannizzaro reaction', 'Aldol', 'Lucas test', 'Fittig'], 0, 'Disproportionation into alcohol + carboxylic salt in conc. NaOH.'],
      [2023, '1 Mark MCQ', 'Which is stronger acid: chloroacetic acid or acetic acid?', ['Chloroacetic acid', 'Acetic acid', 'Equal', 'Neither'], 0, 'Electron-withdrawing −Cl (−I effect) stabilises carboxylate ion.'],
      [2022, '1 Mark MCQ', 'Iodoform test (yellow precipitate CHI₃) detects:', ['CH₃CO− or CH₃CH(OH)− group', 'Methanol', 'Benzaldehyde', 'Ether'], 0, 'Positive for acetone, ethanol, acetaldehyde.']
    ],
    c12_chemistry_9: [
      [2026, '1 Mark MCQ', 'The Carbylamine test (foul isocyanide smell) is given ONLY by:', ['Primary (1°) amines', 'Secondary (2°) amines', 'Tertiary (3°) amines', 'Amides'], 0, 'Works for both aliphatic and aromatic 1° amines.'],
      [2025, '1 Mark MCQ', 'Gabriel phthalimide synthesis is used to prepare pure:', ['Aliphatic primary amines', 'Aromatic amines (aniline)', 'Tertiary amines', 'Quaternary salts'], 0, 'Aryl halides resist nucleophilic attack on phthalimide.'],
      [2024, '1 Mark MCQ', 'Hinsberg’s reagent used to distinguish 1°, 2°, 3° amines is:', ['Benzenesulphonyl chloride', 'Lucas reagent', 'Tollen’s', 'Phenol'], 0, '1° soluble in alkali, 2° insoluble, 3° no reaction.'],
      [2023, '1 Mark MCQ', 'In aqueous solution, basicity order of ethyl amines is:', ['2° > 1° > 3°', '3° > 2° > 1°', '1° > 2° > 3°', 'All equal'], 0, 'Combined effect of +I, solvation (H-bonding), and sterics.'],
      [2022, '1 Mark MCQ', 'Aniline does NOT undergo Friedel–Crafts reaction because it:', ['Forms a salt with Lewis acid AlCl₃', 'Is a gas', 'Has no ring', 'Is insoluble'], 0, 'Deactivates ring strongly with positive charge on N.']
    ],
    c12_chemistry_10: [
      [2026, '1 Mark MCQ', 'Which nitrogenous base is present in RNA instead of Thymine?', ['Uracil (U)', 'Adenine (A)', 'Cytosine (C)', 'Guanine (G)'], 0, 'DNA uses A, T, G, C; RNA uses A, U, G, C.'],
      [2025, '1 Mark MCQ', 'During denaturation of a protein, which structure remains INTACT?', ['Primary structure', 'Secondary structure', 'Tertiary structure', 'Quaternary structure'], 0, 'Peptide bonds in primary sequence do not break.'],
      [2024, '1 Mark MCQ', 'Which vitamin deficiency causes scurvy?', ['Vitamin C', 'Vitamin A', 'Vitamin D', 'Vitamin B₁'], 0, 'Ascorbic acid is water-soluble.'],
      [2023, '1 Mark MCQ', 'Bond joining amino acids together in proteins is the:', ['Peptide bond (−CONH−)', 'Glycosidic bond', 'Phosphodiester bond', 'Metallic bond'], 0, 'Condensation of −COOH and −NH₂ releases H₂O.'],
      [2022, '1 Mark MCQ', 'Sucrose is a disaccharide composed of:', ['α-D-glucose and β-D-fructose', 'Two glucose units', 'Glucose and galactose', 'Two fructose units'], 0, 'Non-reducing sugar.']
    ],

    // ── MATHEMATICS (13 NCERT Chapters) ──────────────────────────────────────
    c12_maths_1: [
      [2026, '1 Mark MCQ', 'A function f : A → B is invertible if and only if it is:', ['Bijective (one-one & onto)', 'One-one only', 'Onto only', 'Constant'], 0, 'Guarantees a unique inverse f⁻¹ : B → A.'],
      [2025, '1 Mark MCQ', 'A relation R is an equivalence relation if it is:', ['Reflexive, symmetric & transitive', 'Only reflexive', 'Only symmetric', 'Empty'], 0, 'Partitions set into disjoint equivalence classes.'],
      [2024, '1 Mark MCQ', 'Maximum number of equivalence relations on set {1, 2, 3} is:', ['5', '3', '6', '9'], 0, 'Bell number B₃ = 5.'],
      [2023, '1 Mark MCQ', 'If A has 3 elements and B has 2 elements, number of functions from A to B:', ['8', '6', '9', '5'], 0, '2³ = 8 total functions.'],
      [2022, '1 Mark MCQ', 'Function f(x) = x² from ℝ → ℝ is:', ['Neither one-one nor onto', 'Bijective', 'One-one only', 'Onto only'], 0, 'f(−2)=f(2)=4 (not 1–1); negative reals have no preimage (not onto).']
    ],
    c12_maths_2: [
      [2026, '1 Mark MCQ', 'Principal value of sin⁻¹(−1/2) is:', ['−π/6', 'π/6', '5π/6', '−π/3'], 0, 'Range of sin⁻¹ is [−π/2, π/2].'],
      [2025, '1 Mark MCQ', 'Value of sin⁻¹(x) + cos⁻¹(x) for x ∈ [−1, 1] is:', ['π/2', 'π', '0', '2π'], 0, 'Standard inverse trigonometric identity.'],
      [2024, '1 Mark MCQ', 'Principal value branch of tan⁻¹(x) is:', ['(−π/2, π/2)', '[0, π]', '[−π/2, π/2]', '(0, π)'], 0, 'Open interval excluding ±π/2 asymptotes.'],
      [2023, '1 Mark MCQ', 'Value of cos⁻¹(−1/2) is:', ['2π/3', '−π/3', 'π/3', 'π/6'], 0, 'cos(2π/3) = −1/2 within [0, π].'],
      [2022, '1 Mark MCQ', 'Value of tan⁻¹(1) + tan⁻¹(√3) is:', ['7π/12', 'π/2', 'π/3', '5π/6'], 0, 'π/4 + π/3 = 7π/12.']
    ],
    c12_maths_3: [
      [2026, '1 Mark MCQ', 'If A is a skew-symmetric matrix, then its transpose Aᵀ equals:', ['−A', 'A', 'I', '0'], 0, 'Also all main diagonal entries must be zero.'],
      [2025, '1 Mark MCQ', 'If A and B are invertible matrices of same order, then (AB)ᵀ equals:', ['BᵀAᵀ', 'AᵀBᵀ', 'AB', 'BA'], 0, 'Reversal law for matrix transpose.'],
      [2024, '1 Mark MCQ', 'If A is a 2×3 matrix and B is a 3×4 matrix, order of AB is:', ['2 × 4', '3 × 3', '4 × 2', 'Not defined'], 0, '(2×3)(3×4) → 2×4.'],
      [2023, '1 Mark MCQ', 'Number of all possible 3×3 matrices with each entry 0 or 1:', ['512', '18', '256', '64'], 0, '2⁹ = 512.'],
      [2022, '1 Mark MCQ', 'A square matrix A is symmetric if:', ['Aᵀ = A', 'Aᵀ = −A', '|A| = 0', 'A² = I'], 0, 'aᵢⱼ = aⱼᵢ for all i, j.']
    ],
    c12_maths_4: [
      [2026, 'Numerical', 'If A is a square matrix of order 3 and |A| = 5, find |2A|:', ['40', '10', '25', '15'], 0, '|kA| = kⁿ|A| = 2³ × 5 = 40.'],
      [2025, '1 Mark MCQ', 'A square matrix A is invertible if and only if:', ['|A| ≠ 0 (non-singular)', '|A| = 0', 'A = 0', 'A is skew-symmetric'], 0, 'A⁻¹ = adj(A) / |A|.'],
      [2024, '1 Mark MCQ', 'If two rows of a determinant are identical, its value is:', ['0', '1', '−1', '2'], 0, 'Swapping identical rows negates the determinant: Δ = −Δ ⇒ Δ = 0.'],
      [2023, '1 Mark MCQ', 'For order n square matrix, |adj(A)| equals:', ['|A|ⁿ⁻¹', '|A|ⁿ', '|A|', 'n|A|'], 0, 'Standard Board MCQ identity.'],
      [2022, '1 Mark MCQ', 'Area of triangle using determinant is zero iff its three vertices are:', ['Collinear', 'Equilateral', 'Right-angled', 'Scalene'], 0, 'All three points lie on one straight line.']
    ],
    c12_maths_5: [
      [2026, '1 Mark MCQ', 'Derivative of sin(x²) with respect to x is:', ['2x cos(x²)', 'cos(x²)', '2 cos(x²)', '−2x sin(x²)'], 0, 'Chain rule: cos(x²) × d/dx(x²) = 2x cos(x²).'],
      [2025, '1 Mark MCQ', 'Which statement is always true at x = 0 for f(x) = |x|?', ['Continuous but NOT differentiable', 'Differentiable', 'Discontinuous', 'Constant'], 0, 'Sharp corner gives LHD = −1 ≠ RHD = +1.'],
      [2024, '1 Mark MCQ', 'Derivative of e³ˣ with respect to x is:', ['3e³ˣ', 'e³ˣ', 'e³ˣ / 3', '3xe³ˣ'], 0, 'Apply chain rule.'],
      [2023, '1 Mark MCQ', 'If y = log(sin x), then dy/dx equals:', ['cot x', 'tan x', 'sec x', '−cot x'], 0, '(1/sin x)·cos x = cot x.'],
      [2022, '1 Mark MCQ', 'Every differentiable function at a point is necessarily:', ['Continuous at that point', 'Discontinuous', 'Linear', 'Zero'], 0, 'Differentiability implies continuity (converse is not always true).']
    ],
    c12_maths_6: [
      [2026, '1 Mark MCQ', 'If f′(c) = 0 and f″(c) < 0, then x = c is a point of:', ['Local maximum', 'Local minimum', 'Inflection', 'Discontinuity'], 0, 'Curve bends downward (concave down) at peak.'],
      [2025, 'Numerical', 'Rate of change of area of a circle w.r.t. radius r when r = 5 cm:', ['10π cm²/cm', '25π', '5π', '2π'], 0, 'dA/dr = d/dr(πr²) = 2πr = 10π.'],
      [2024, '1 Mark MCQ', 'A function f(x) is strictly increasing on interval (a, b) if:', ['f′(x) > 0', 'f′(x) < 0', 'f″(x) = 0', 'f(x) < 0'], 0, 'Positive slope everywhere on interval.'],
      [2023, '1 Mark MCQ', 'Minimum value of f(x) = (x − 3)² + 5 is:', ['5', '3', '0', '8'], 0, 'Square ≥ 0, minimised at x = 3.'],
      [2022, '1 Mark MCQ', 'Critical points occur where f′(x) = 0 or:', ['f′(x) does not exist', 'f(x) = 1', 'x = 1', 'f″(x) > 0'], 0, 'Check both stationary & sharp points.']
    ],
    c12_maths_7: [
      [2026, '1 Mark MCQ', 'Evaluate: ∫ eˣ(sin x + cos x) dx', ['eˣ sin x + C', 'eˣ cos x + C', '−eˣ sin x + C', 'eˣ + C'], 0, 'Identity ∫eˣ[f(x)+f′(x)]dx = eˣf(x) + C.'],
      [2025, 'Numerical', 'Evaluate definite integral: ∫₀¹ (2x) dx', ['1', '2', '0', '1/2'], 0, '[x²]₀¹ = 1 − 0 = 1.'],
      [2024, '1 Mark MCQ', '∫ (1/x) dx equals:', ['log |x| + C', '−1/x² + C', 'x⁰ + C', '√x + C'], 0, 'Valid for x ≠ 0.'],
      [2023, '1 Mark MCQ', 'If f(x) is an ODD function, then ∫₋ₐᵃ f(x) dx equals:', ['0', '2∫₀ᵃ f(x) dx', 'a²', '1'], 0, 'Left and right areas cancel exactly.'],
      [2022, '1 Mark MCQ', 'Evaluate: ∫ sec²x dx', ['tan x + C', 'sec x + C', 'cot x + C', '−tan x + C'], 0, 'Derivative of tan x is sec²x.']
    ],
    c12_maths_8: [
      [2026, 'Numerical', 'Area enclosed by the circle x² + y² = 9 is:', ['9π sq units', '3π', '6π', '18π'], 0, 'r = 3 ⇒ Area = πr² = 9π.'],
      [2025, 'Numerical', 'Area bounded by line y = x, x-axis, and x = 4 (first quadrant):', ['8 sq units', '16', '4', '12'], 0, '∫₀⁴ x dx = [x²/2]₀⁴ = 8 sq units.'],
      [2024, '1 Mark MCQ', 'Area below the x-axis obtained from ∫ₐᵇ y dx is made positive by taking:', ['Absolute value |∫ₐᵇ y dx|', 'Square', 'Derivative', 'Logarithm'], 0, 'Geometric area is always non-negative.'],
      [2023, '1 Mark MCQ', 'Standard ellipse x²/a² + y²/b² = 1 encloses total area:', ['πab', 'π(a+b)', '2πab', '4ab'], 0, 'Integrates 4 times first-quadrant area (πab/4).'],
      [2022, '1 Mark MCQ', 'Area between x = 0, x = π, and y = sin x is:', ['2 sq units', '1', '0', 'π'], 0, '[−cos x]₀^π = −(−1) − (−1) = 2.']
    ],
    c12_maths_9: [
      [2026, '1 Mark MCQ', 'Order and degree of (d²y/dx²)³ + (dy/dx)⁴ + y = 0 are:', ['Order 2, Degree 3', 'Order 3, Degree 2', 'Order 2, Degree 4', 'Order 1, Degree 3'], 0, 'Highest derivative is d²y/dx² (order 2), raised to power 3 (degree 3).'],
      [2025, '1 Mark MCQ', 'Integrating factor (IF) of dy/dx + P(x)y = Q(x) is:', ['e^(∫ P dx)', '∫ P dx', 'e^(−∫ P dx)', 'P·Q'], 0, 'Standard linear first-order ODE integrating factor.'],
      [2024, '1 Mark MCQ', 'Number of arbitrary constants in general solution of a 3rd-order ODE:', ['3', '2', '1', '0'], 0, 'Equals order of differential equation.'],
      [2023, '1 Mark MCQ', 'Number of arbitrary constants in a PARTICULAR solution is:', ['0', '1', '2', 'Equal to order'], 0, 'Boundary/initial conditions fix all constants.'],
      [2022, '1 Mark MCQ', 'Degree of d²y/dx² + sin(dy/dx) = 0 is:', ['Not defined', '2', '1', '0'], 0, 'Not a polynomial equation in derivatives due to sin(dy/dx).']
    ],
    c12_maths_10: [
      [2026, '1 Mark MCQ', 'Two non-zero vectors a and b are perpendicular if and only if:', ['a · b = 0', 'a × b = 0', 'a · b = 1', 'a = b'], 0, 'cos 90° = 0 ⇒ dot product vanishes.'],
      [2025, '1 Mark MCQ', 'Magnitude of vector 2î − 3ĵ + 6k̂ is:', ['7', '11', '5', '49'], 0, '√(4 + 9 + 36) = √49 = 7.'],
      [2024, '1 Mark MCQ', 'Value of î · (ĵ × k̂) equals:', ['1', '0', '−1', 'î'], 0, 'ĵ × k̂ = î ⇒ î · î = 1.'],
      [2023, '1 Mark MCQ', 'Area of parallelogram with adjacent sides a and b is:', ['|a × b|', '½|a × b|', 'a · b', '|a + b|'], 0, 'Triangle area is half of this.'],
      [2022, '1 Mark MCQ', 'If |a| = |b| = 1 and angle between them is 60°, then a · b =', ['1/2', '√3/2', '1', '0'], 0, '1 × 1 × cos 60° = 1/2.']
    ],
    c12_maths_11: [
      [2026, '1 Mark MCQ', 'If l, m, n are direction cosines of a line, then l² + m² + n² equals:', ['1', '0', '3', '−1'], 0, 'Components of a unit direction vector.'],
      [2025, '1 Mark MCQ', 'Direction cosines of the x-axis are:', ['(1, 0, 0)', '(0, 1, 0)', '(0, 0, 1)', '(1, 1, 1)'], 0, 'cos 0° = 1, cos 90° = 0.'],
      [2024, '1 Mark MCQ', 'If a line makes equal angles with all three coordinate axes, its direction cosines are:', ['(±1/√3, ±1/√3, ±1/√3)', '(1, 1, 1)', '(1/3, 1/3, 1/3)', '(1/2, 1/2, 1/2)'], 0, '3l² = 1 ⇒ l = ±1/√3.'],
      [2023, '1 Mark MCQ', 'Skew lines in 3D space are lines that are:', ['Neither parallel nor intersecting', 'Always perpendicular', 'Coplanar', 'Identical'], 0, 'Exist only in three or more dimensions.'],
      [2022, '1 Mark MCQ', 'Angle between lines with direction cosines satisfying l₁l₂ + m₁m₂ + n₁n₂ = 0:', ['90°', '0°', '45°', '60°'], 0, 'Dot product zero ⇒ perpendicular lines.']
    ],
    c12_maths_12: [
      [2026, '1 Mark MCQ', 'Optimal value of objective function Z = ax + by over a bounded feasible region occurs at:', ['Corner points', 'Origin only', 'Outside region', 'Random interior point'], 0, 'Fundamental Corner-Point Theorem of LPP.'],
      [2025, '1 Mark MCQ', 'The region common to all constraints in an LPP is called the:', ['Feasible region', 'Null zone', 'Outside plane', 'Tangent area'], 0, 'Every point inside satisfies all inequalities.'],
      [2024, '1 Mark MCQ', 'In Z = ax + by, if the same maximum occurs at two adjacent corner points, max occurs at:', ['Every point on the joining line segment', 'No point', 'Only origin', 'Infinite'], 0, 'Entire edge achieves the optimum value.'],
      [2023, '1 Mark MCQ', 'Non-negativity constraints in standard LPP are written as:', ['x ≥ 0, y ≥ 0', 'x < 0, y < 0', 'x + y = 0', 'xy = 1'], 0, 'Limits feasible region to the first quadrant.'],
      [2022, '1 Mark MCQ', 'Linear Programming optimizes a linear function subject to:', ['Linear inequalities', 'Quadratic curves', 'Logarithms', 'Trigonometric waves'], 0, 'All boundaries are straight lines.']
    ],
    c12_maths_13: [
      [2026, 'Numerical', 'If P(A) = 0.4, P(B) = 0.5, and A, B are independent events, find P(A ∩ B):', ['0.20', '0.90', '0.10', '0.45'], 0, 'Independent ⇒ P(A ∩ B) = P(A) × P(B) = 0.4 × 0.5 = 0.20.'],
      [2025, '1 Mark MCQ', 'Conditional probability P(A | B) (with P(B) ≠ 0) equals:', ['P(A ∩ B) / P(B)', 'P(A ∩ B) / P(A)', 'P(A) + P(B)', 'P(A) × P(B)'], 0, 'Standard definition.'],
      [2024, '1 Mark MCQ', 'If A and B are mutually exclusive, P(A ∩ B) equals:', ['0', '1', 'P(A)P(B)', '1/2'], 0, 'Disjoint events cannot happen simultaneously.'],
      [2023, '1 Mark MCQ', 'If P(A | B) > P(A), then which is true?', ['P(B | A) > P(B)', 'P(B | A) = 0', 'P(A ∩ B) = 0', 'Events impossible'], 0, 'From P(A∩B) = P(A|B)P(B) = P(B|A)P(A).'],
      [2022, '1 Mark MCQ', 'Bayes’ theorem is used to compute:', ['Posterior (reverse) conditional probability', 'Matrix inverse', 'Slope of curve', 'Variance only'], 0, 'Updates prior probabilities given observed evidence.']
    ],

    // ── BIOLOGY (13 NCERT Chapters) ──────────────────────────────────────────
    c12_biology_1: [
      [2026, '1 Mark MCQ', 'Ploidy of Primary Endosperm Nucleus (PEN) in angiosperms is:', ['Triploid (3n)', 'Haploid (n)', 'Diploid (2n)', 'Tetraploid (4n)'], 0, 'Formed by triple fusion (1 male gamete + 2 polar nuclei).'],
      [2025, '1 Mark MCQ', 'Typical angiosperm embryo sac at maturity is:', ['7-celled, 8-nucleate', '8-celled, 7-nucleate', '7-celled, 7-nucleate', '8-celled, 8-nucleate'], 0, 'Central cell holds 2 polar nuclei.'],
      [2024, '1 Mark MCQ', 'Outer tough resistant layer of a pollen grain is made of:', ['Sporopollenin', 'Cellulose', 'Chitin', 'Lignin'], 0, 'Withstands acids, enzymes, and high temperatures.'],
      [2023, '1 Mark MCQ', 'Development of fruit WITHOUT fertilisation is termed:', ['Parthenocarpy', 'Apomixis', 'Polyembryony', 'Syngamy'], 0, 'Example: seedless banana.'],
      [2022, '1 Mark MCQ', 'Pollination by wind is known as:', ['Anemophily', 'Hydrophily', 'Entomophily', 'Ornithophily'], 0, 'Grasses produce light non-sticky pollen grains.']
    ],
    c12_biology_2: [
      [2026, '1 Mark MCQ', 'Ovulation around Day 14 of the menstrual cycle is triggered by a sharp surge of:', ['LH (Luteinising Hormone)', 'Progesterone', 'Oxytocin', 'Prolactin'], 0, 'LH surge ruptures the Graafian follicle.'],
      [2025, '1 Mark MCQ', 'Implantation in the uterine endometrium happens at which stage?', ['Blastocyst', 'Zygote', '2-cell stage', 'Primary oocyte'], 0, 'Trophoblast attaches to uterus wall.'],
      [2024, '1 Mark MCQ', 'Which hormone maintains pregnancy by sustaining the endometrium?', ['Progesterone', 'Testosterone', 'FSH', 'Adrenaline'], 0, 'Secreted by corpus luteum initially, later by placenta.'],
      [2023, '1 Mark MCQ', 'Acrosome of a human sperm contains:', ['Hydrolytic enzymes', 'Mitochondria', 'DNA', 'Fructose'], 0, 'Helps dissolve egg membrane during fertilisation.'],
      [2022, '1 Mark MCQ', 'Testosterone is secreted by which testicular cells?', ['Leydig (interstitial) cells', 'Sertoli cells', 'Spermatogonia', 'RBCs'], 0, 'Sertoli cells nourish developing sperm.']
    ],
    c12_biology_3: [
      [2026, '1 Mark MCQ', 'Transfer of an ovum collected from a donor into the fallopian tube is:', ['GIFT', 'ZIFT', 'IUT', 'ICSI'], 0, 'Gamete Intra Fallopian Transfer.'],
      [2025, '1 Mark MCQ', 'Surgical sterilisation procedure in human males is called:', ['Vasectomy', 'Tubectomy', 'Amniocentesis', 'MTP'], 0, 'Small part of vas deferens is tied/cut.'],
      [2024, '1 Mark MCQ', 'Copper-releasing IUDs (like CuT) suppress fertilisation mainly by:', ['Suppressing sperm motility', 'Blocking ovulation only', 'Killing all blood cells', 'Stopping FSH'], 0, 'Cu ions reduce sperm fertilising capacity.'],
      [2023, '1 Mark MCQ', 'Which contraceptive method ALSO protects against STIs like HIV?', ['Barrier condoms', 'Oral pills', 'CuT', 'Tubectomy'], 0, 'Prevents direct contact of body fluids.'],
      [2022, '1 Mark MCQ', 'Amniocentesis is legally banned in India to prevent:', ['Female foeticide (sex determination)', 'Vaccination', 'Blood tests', 'IVF'], 0, 'Permitted solely to detect genetic disorders.']
    ],
    c12_biology_4: [
      [2026, '1 Mark MCQ', 'Human blood group AB is a classic textbook example of:', ['Codominance', 'Incomplete dominance', 'Recessiveness', 'Mutation'], 0, 'Both Iᴬ and Iᴮ alleles express fully together.'],
      [2025, '1 Mark MCQ', 'Down’s syndrome results from:', ['Trisomy of chromosome 21', 'Loss of X chromosome', 'Extra Y chromosome', 'Gene deletion on chr 5'], 0, '47 chromosomes total instead of 46.'],
      [2024, '1 Mark MCQ', 'Turner’s syndrome has which chromosomal karyotype?', ['44 + XO (45)', '44 + XXY', '45 + XX', '44 + XY'], 0, 'Absence of one X chromosome in females.'],
      [2023, '1 Mark MCQ', 'Crossing over / recombination occurs less frequently when two genes are:', ['Tightly linked (close on chromosome)', 'Far apart', 'On separate chromosomes', 'Mitochondrial'], 0, 'Morgan’s Drosophila linkage experiments.'],
      [2022, '1 Mark MCQ', 'Incomplete dominance in snapdragon F₂ generation gives phenotypic ratio:', ['1 : 2 : 1', '3 : 1', '9 : 3 : 3 : 1', '1 : 1'], 0, 'Red : Pink : White = 1 : 2 : 1.']
    ],
    c12_biology_5: [
      [2026, 'Numerical', 'In dsDNA, if Adenine (A) is 22%, what is the percentage of Cytosine (C)?', ['28%', '22%', '44%', '56%'], 0, 'Chargaff’s rule: A=T=22% ⇒ G+C=56% ⇒ C=28%.'],
      [2025, '1 Mark MCQ', 'Semiconservative DNA replication in E. coli was proved experimentally by:', ['Meselson and Stahl', 'Watson and Crick', 'Mendel', 'Pasteur'], 0, 'Used ¹⁵N heavy nitrogen isotope and CsCl gradient (1958).'],
      [2024, '1 Mark MCQ', 'Which codon functions as the universal initiator (start) codon?', ['AUG', 'UAA', 'UAG', 'UGA'], 0, 'Codes for Methionine; UAA/UAG/UGA are stop codons.'],
      [2023, '1 Mark MCQ', 'Enzyme that joins Okazaki fragments on the lagging DNA strand:', ['DNA ligase', 'DNA helicase', 'RNA polymerase', 'Peptidase'], 0, 'Seals phosphodiester nicks.'],
      [2022, '1 Mark MCQ', 'In the lac operon, lactose acts as an:', ['Inducer', 'Repressor', 'Stop codon', 'Primer'], 0, 'Inactivates repressor so structural genes z, y, a transcribe.']
    ],
    c12_biology_6: [
      [2026, '1 Mark MCQ', 'Forelimbs of humans, bats, whales, and cheetahs are examples of:', ['Homologous organs (divergent evolution)', 'Analogous organs', 'Vestigial organs', 'Mutants'], 0, 'Same skeletal anatomy adapted to different functions.'],
      [2025, '1 Mark MCQ', 'In Hardy–Weinberg equilibrium, sum of allele frequencies p + q equals:', ['1', '0', '2', '0.5'], 0, 'Genotype sum: p² + 2pq + q² = 1.'],
      [2024, '1 Mark MCQ', 'Wings of butterfly and wings of birds illustrate:', ['Analogous organs (convergent evolution)', 'Homology', 'Fossilisation', 'Founder effect'], 0, 'Different origins evolved for same function (flight).'],
      [2023, '1 Mark MCQ', 'Miller’s 1953 spark-discharge experiment synthesized:', ['Amino acids', 'Living cells', 'DNA', 'Proteins'], 0, 'Supported Oparin–Haldane chemical evolution theory.'],
      [2022, '1 Mark MCQ', 'Darwin’s finches in Galapagos Islands demonstrate:', ['Adaptive radiation', 'Genetic drift only', 'Use and disuse', 'Extinction'], 0, 'Beaks diversified from a common seed-eating ancestor.']
    ],
    c12_biology_7: [
      [2026, '1 Mark MCQ', 'Infectious stage of Plasmodium injected into humans by female Anopheles:', ['Sporozoite', 'Gametocyte', 'Merozoite', 'Zygote'], 0, 'Travels first to liver cells to multiply.'],
      [2025, '1 Mark MCQ', 'Diagnostic test commonly used to confirm typhoid fever:', ['Widal test', 'ELISA', 'PCR only', 'Biopsy'], 0, 'Detects Salmonella typhi antibodies.'],
      [2024, '1 Mark MCQ', 'Antibody class found in highest concentration in colostrum (mother’s milk):', ['IgA', 'IgE', 'IgM', 'IgG'], 0, 'Provides natural passive immunity to newborn.'],
      [2023, '1 Mark MCQ', 'Which antibody mediates allergic reactions (histamine release)?', ['IgE', 'IgA', 'IgG', 'IgD'], 0, 'Triggers mast cells.'],
      [2022, '1 Mark MCQ', 'HIV specifically infects and progressively destroys:', ['Helper T-lymphocytes (T_H)', 'RBCs', 'Platelets', 'Neurons'], 0, 'Severely weakens cell-mediated immunity.']
    ],
    c12_biology_8: [
      [2026, '1 Mark MCQ', 'Which fungus is used commercially to produce citric acid?', ['Aspergillus niger', 'Penicillium', 'Yeast', 'Rhizobium'], 0, 'Classic Board 1-mark PYQ.'],
      [2025, '1 Mark MCQ', 'Statins (blood-cholesterol lowering agents) are produced by:', ['Monascus purpureus', 'Trichoderma', 'Lactobacillus', 'Streptococcus'], 0, 'Competitively inhibits cholesterol-synthesizing enzyme.'],
      [2024, '1 Mark MCQ', 'Biogas generated in anaerobic sludge digesters consists mainly of:', ['Methane (CH₄)', 'Oxygen', 'Ozone', 'Nitrogen'], 0, 'Produced by methanogenic bacteria (Methanobacterium).'],
      [2023, '1 Mark MCQ', 'Organ-transplant immunosuppressant Cyclosporin A comes from:', ['Trichoderma polysporum', 'Aspergillus', 'Bacillus', 'Azotobacter'], 0, 'Prevents graft rejection.'],
      [2022, '1 Mark MCQ', 'Large holes in Swiss cheese are produced by CO₂ released by:', ['Propionibacterium shermanii', 'Lactobacillus', 'Saccharomyces', 'E. coli'], 0, 'High-frequency Board question.']
    ],
    c12_biology_9: [
      [2026, '1 Mark MCQ', 'Thermostable DNA polymerase used in PCR amplification is:', ['Taq polymerase', 'DNA ligase', 'EcoRI', 'RNA polymerase'], 0, 'Isolated from Thermus aquaticus; survives 94°C denaturation.'],
      [2025, '1 Mark MCQ', 'Palindromic recognition sequence cut by restriction enzyme EcoRI is:', ['5′-GAATTC-3′', '5′-GGGCCC-3′', '5′-ATATAT-3′', '5′-AAAAAA-3′'], 0, 'Cuts between G and A forming sticky ends.'],
      [2024, '1 Mark MCQ', 'In agarose gel electrophoresis, DNA fragments move toward the:', ['Anode (+ve electrode)', 'Cathode (−ve)', 'Remain at well', 'Top surface'], 0, 'DNA is negatively charged due to phosphate backbone.'],
      [2023, '1 Mark MCQ', 'Correct sequence of the three steps inside each PCR cycle:', ['Denaturation → Annealing → Extension', 'Annealing → Extension → Denaturation', 'Extension → Denaturation → Ligation', 'Spooling → Cutting → Binding'], 0, 'Doubles target DNA each cycle.'],
      [2022, '1 Mark MCQ', 'Stain used to visualize separated DNA bands under UV light:', ['Ethidium bromide', 'Methylene blue', 'Safranin', 'Iodine'], 0, 'Glows bright orange under UV.']
    ],
    c12_biology_10: [
      [2026, '1 Mark MCQ', 'Bt cotton produces an insecticidal crystal protein coded by cry genes from:', ['Bacillus thuringiensis', 'E. coli', 'Rhizobium', 'Agrobacterium'], 0, 'Activated by alkaline pH of insect midgut.'],
      [2025, '1 Mark MCQ', 'First clinical gene therapy (1990) was given to a 4-year-old girl for:', ['ADA deficiency', 'Diabetes', 'Malaria', 'Haemophilia'], 0, 'Adenosine Deaminase deficiency.'],
      [2024, '1 Mark MCQ', 'Golden Rice is genetically enriched with high levels of:', ['Vitamin A (β-carotene)', 'Vitamin C', 'Iron only', 'Calcium'], 0, 'Helps prevent night blindness.'],
      [2023, '1 Mark MCQ', 'Human insulin produced by Eli Lilly using rDNA lacks which peptide in mature form?', ['C-peptide', 'A-chain', 'B-chain', 'Disulphide bond'], 0, 'Mature insulin contains only A and B chains linked by disulphide bridges.'],
      [2022, '1 Mark MCQ', 'RNA interference (RNAi) protects tobacco roots against nematode:', ['Meloidogyne incognita', 'Plasmodium', 'Ascaris', 'Entamoeba'], 0, 'Silences target mRNA using complementary dsRNA.']
    ],
    c12_biology_11: [
      [2026, '1 Mark MCQ', 'Interaction where BOTH species benefit (e.g., lichen, mycorrhizae) is:', ['Mutualism', 'Commensalism', 'Parasitism', 'Predation'], 0, 'Represented as (+, +).'],
      [2025, '1 Mark MCQ', 'Orchid growing on a mango branch is an example of:', ['Commensalism (+, 0)', 'Parasitism (+, −)', 'Mutualism (+, +)', 'Amensalism'], 0, 'Orchid gets support; mango tree is unaffected.'],
      [2024, '1 Mark MCQ', 'Verhulst–Pearl logistic growth curve is shaped like:', ['S-shaped (Sigmoid)', 'J-shaped', 'Straight vertical', 'Inverted U'], 0, 'Levels off near carrying capacity K.'],
      [2023, '1 Mark MCQ', 'Brood parasitism is clearly observed in:', ['Cuckoo (Koel) and Crow', 'Lion and Deer', 'Tiger and Fox', 'Bee and Orchid'], 0, 'Koel lays eggs in crow’s nest.'],
      [2022, '1 Mark MCQ', 'Competition between two species for the same limited resource is represented as:', ['(−, −)', '(+, +)', '(+, −)', '(+, 0)'], 0, 'Both species suffer reduced fitness.']
    ],
    c12_biology_12: [
      [2026, '1 Mark MCQ', 'Which ecological pyramid is ALWAYS upright in every ecosystem?', ['Pyramid of energy', 'Pyramid of biomass', 'Pyramid of numbers', 'All inverted'], 0, 'Energy dissipates as heat at every trophic transfer.'],
      [2025, '1 Mark MCQ', 'Net Primary Productivity (NPP) equals:', ['GPP − R', 'GPP + R', 'GPP × R', 'R − GPP'], 0, 'Gross productivity minus respiratory losses.'],
      [2024, '1 Mark MCQ', 'Pyramid of biomass in an open sea / ocean ecosystem is generally:', ['Inverted', 'Upright', 'Spindle', 'Linear'], 0, 'Fish biomass exceeds fast-reproducing phytoplankton biomass.'],
      [2023, '1 Mark MCQ', 'Conversion of complex detritus into simpler inorganic nutrients by enzymes is:', ['Catabolism', 'Leaching', 'Humification', 'Mineralisation'], 0, 'Driven by bacteria and fungi.'],
      [2022, '1 Mark MCQ', 'Major carbon reservoir holding ~71% of global carbon:', ['Oceans', 'Forests only', 'Atmosphere', 'Fossil fuels'], 0, 'Dissolved carbon regulates atmospheric CO₂.']
    ],
    c12_biology_13: [
      [2026, '1 Mark MCQ', 'Seed banks, botanical gardens, and zoological parks are examples of:', ['Ex-situ conservation', 'In-situ conservation', 'Biodiversity hotspots', 'Sacred groves'], 0, 'Species preserved outside their natural habitats.'],
      [2025, '1 Mark MCQ', 'The "Rivet Popper Hypothesis" linking species loss to ecosystem collapse was proposed by:', ['Paul Ehrlich', 'Robert May', 'David Tilman', 'Darwin'], 0, 'Airplane wing analogy for keystone species.'],
      [2024, '1 Mark MCQ', 'The "Evil Quartet" describes four major causes of:', ['Biodiversity loss', 'Ozone healing', 'Soil formation', 'Monsoon'], 0, 'Habitat loss, over-exploitation, alien species, co-extinction.'],
      [2023, '1 Mark MCQ', 'Which Amazon rainforest region is famously called the "Lungs of the Planet"?', ['Amazon rainforest', 'Thar desert', 'Arctic tundra', 'Gobi desert'], 0, 'Estimated to produce ~20% of Earth’s oxygen.'],
      [2022, '1 Mark MCQ', 'Alexander von Humboldt’s species–area relationship on log scale is a:', ['Straight line', 'Parabola', 'Circle', 'Hyperbola'], 0, 'log S = log C + Z log A.']
    ]
  };

  window.DimagRushPYQ = window.DimagRushPYQ || {};
  window.DimagRushPYQ.c12 = expand(RAW_C12);
})();
