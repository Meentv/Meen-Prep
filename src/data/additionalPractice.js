// Original practice questions written for MEENPrep. These are not past questions.
const entries = [
  ['mathematics', 'mth-algebra', 'Algebra, Indices & Quadratics', 'If 3x + 5 = 20, what is x?', ['3', '5', '7', '15'], 'B', 'Subtract 5 to obtain 3x = 15, then divide by 3.'],
  ['mathematics', 'mth-stats', 'Statistics & Probability', 'A bag contains 3 red and 2 blue beads. What is the probability of drawing a blue bead once?', ['2/5', '3/5', '1/2', '1/5'], 'A', 'There are 2 favourable outcomes out of 5 equally likely beads.'],
  ['mathematics', 'mth-calculus', 'Differentiation & Integration', 'What is the derivative of x³ with respect to x?', ['x²', '3x', '3x²', 'x⁴/4'], 'C', 'The power rule gives d(xⁿ)/dx = nxⁿ⁻¹.'],
  ['physics', 'phy-motion', 'Motion, Forces & Newton’s Laws', 'A 4 kg object accelerates at 2 m/s². What is the resultant force?', ['2 N', '6 N', '8 N', '12 N'], 'C', 'Newton’s second law gives F = ma = 4 × 2 = 8 N.'],
  ['physics', 'phy-electricity', 'Current Electricity & Circuits', 'A 6 Ω resistor carries 2 A. What is the potential difference across it?', ['3 V', '8 V', '12 V', '24 V'], 'C', 'Ohm’s law gives V = IR = 2 × 6 = 12 V.'],
  ['chemistry', 'chm-stoich', 'Mole Concept & Gas Laws', 'How many moles are in 36 g of water? Use molar mass 18 g/mol.', ['0.5', '2', '18', '54'], 'B', 'Moles = mass ÷ molar mass = 36 ÷ 18 = 2.'],
  ['biology', 'bio-cell', 'Cell Structure & Osmosis', 'What is the movement of water through a selectively permeable membrane from higher to lower water potential called?', ['Diffusion of gases', 'Osmosis', 'Active transport', 'Respiration'], 'B', 'Osmosis describes the net movement of water across a selectively permeable membrane.'],
  ['biology', 'bio-genetics', 'Genetics & Heredity', 'In a cross Tt × tt, what fraction of offspring is expected to have genotype tt?', ['1/4', '1/2', '3/4', '1'], 'B', 'The first parent contributes T or t and the second contributes t. Half the combinations are tt.'],
  ['economics', 'eco-demand', 'Demand, Supply & Elasticity', 'If quantity demanded rises by 10% after price falls by 5%, what is the absolute price elasticity of demand?', ['0.5', '1', '2', '5'], 'C', 'The absolute ratio of percentage changes is 10 ÷ 5 = 2.'],
  ['english-language', 'eng-lexis', 'Lexis, Structure & Idioms', 'Choose the word nearest in meaning to FRUGAL.', ['Wasteful', 'Economical', 'Noisy', 'Uncertain'], 'B', 'Frugal describes careful use of money or resources.'],
];

export const ADDITIONAL_PRACTICE = entries.map(([subjectId, topicId, topicTitle, questionText, answers, correctAnswer, explanation], index) => ({
  id: `q-original-extra-${index + 1}`, subjectId, topicId, topicTitle, questionText,
  options: answers.map((text, i) => ({ label: 'ABCD'[i], text })),
  correctAnswer, explanation, difficulty: 'medium', origin: 'original_meenprep', examYear: null,
}));
