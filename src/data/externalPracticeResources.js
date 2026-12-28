// External resources supplied by the project owner. No questions are copied locally.
export const EXTERNAL_PRACTICE_RESOURCES = [
  ['Use of English', 'jamb-past-questions-and-answers-english'],
  ['Biology', 'jamb-past-questions-and-answers-biology'],
  ['Chemistry', 'chemistry-jamb-past-questions'],
  ['Christian Religious Studies', 'jamb-past-questions-crk'],
  ['Commerce', 'commerce-jamb-past-questions'],
  ['Economics', 'jamb-past-questions-and-answers-economics'],
  ['Government', 'jamb-past-questions-and-answers-government'],
  ['Literature in English', 'jamb-past-questions-and-answers-literature-in-english'],
  ['Mathematics', 'mathematics-jamb-past-questions'],
  ['Physics', 'physics-jamb-past-questions'],
  ['Principles of Accounts', 'principles-of-accounts-jamb-past-questions'],
].map(([subject, slug], i) => ({ subject, url: `https://myschoolgist.com/news/${slug}/`,
  answersPdf: ({
    0: 'Use-of-English-JAMB-Past-Questions-And-Answers.pdf',
    1: 'JAMB-Biology-Past-Questions-and-Answers.pdf',
    5: 'JAMB-Economics-Past-Questions-and-Answers.pdf',
    6: 'Government-JAMB-Past-Questions-And-Answers.pdf',
  })[i] ? `https://myschoolgist.com/wp-content/uploads/2024/11/${({ 0: 'Use-of-English-JAMB-Past-Questions-And-Answers.pdf', 1: 'JAMB-Biology-Past-Questions-and-Answers.pdf', 5: 'JAMB-Economics-Past-Questions-and-Answers.pdf', 6: 'Government-JAMB-Past-Questions-And-Answers.pdf' })[i]}` : null,
  pdf: `https://myschoolgist.com/wp-content/uploads/2024/11/${[
    'USE-OF-ENGLISH-JAMB-Past-Questions.pdf', 'BIOLOGY-JAMB-Past-Questions.pdf',
    'CHEMISTRY-JAMB-Past-Questions.pdf', 'CRK-JAMB-Past-Questions.pdf', 'COMMERCE-JAMB-Past-Questions.pdf',
    'ECONOMICS-JAMB-Past-Questions.pdf', 'GOVERNMENT-JAMB-Past-Questions.pdf',
    'Literature-In-English-JAMB-Past-Questions-and-Answers.pdf', 'MATHEMATICS-JAMB-Past-Questions.pdf',
    'Physics-JAMB-Past-Questions.pdf', 'Principles-of-Accounts-JAMB-Past-Questions.pdf',
  ][i]}`,
}));
