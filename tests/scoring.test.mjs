import assert from 'node:assert/strict';
import { formatTimeRemaining, gradeCbtAttempt, evaluateAdmissionMatch } from '../src/utils/scoring.js';

// 1. Timer formatting
assert.equal(formatTimeRemaining(0), '00:00');
assert.equal(formatTimeRemaining(65), '01:05');
assert.equal(formatTimeRemaining(3661), '01:01:01');
assert.equal(formatTimeRemaining(-5), '00:00');

// 2. CBT grading across 2 subjects (200 marks each => total 400)
const sampleQuestions = [
  { id: '1', subjectId: 'eng', correctAnswer: 'A', questionText: 'Q1', options: [], explanation: 'E1', topicTitle: 'T1', origin: 'original_meenprep' },
  { id: '2', subjectId: 'eng', correctAnswer: 'B', questionText: 'Q2', options: [], explanation: 'E2', topicTitle: 'T1', origin: 'original_meenprep' },
  { id: '3', subjectId: 'mth', correctAnswer: 'C', questionText: 'Q3', options: [], explanation: 'E3', topicTitle: 'T2', origin: 'original_meenprep' },
  { id: '4', subjectId: 'mth', correctAnswer: 'D', questionText: 'Q4', options: [], explanation: 'E4', topicTitle: 'T2', origin: 'original_meenprep' },
];
const graded = gradeCbtAttempt(sampleQuestions, { '1': 'A', '2': 'c', '3': 'C' }, { eng: { name: 'English' }, mth: { name: 'Maths' } });
assert.equal(graded.totalCorrect, 2);
assert.equal(graded.totalWrong, 1);
assert.equal(graded.totalUnanswered, 1);
assert.equal(graded.percentage, 50);
assert.equal(graded.estimatedScore400, 200);

// 3. Admission Requirements Matcher — aligned case
const req = {
  utmeRequired: ['English Language', 'Biology', 'Chemistry', 'Physics'],
  utmeChoiceGroup: [],
  oLevelRequired: ['English Language', 'Mathematics', 'Biology', 'Chemistry', 'Physics'],
  minCredits: 5,
  maxSittings: 1,
  verificationStatus: 'secondary_source_only',
};
const aligned = evaluateAdmissionMatch({
  requirement: req,
  selectedUtmeSubjects: ['English Language', 'Biology', 'Chemistry', 'Physics'],
  oLevelEntries: [
    { subject: 'English Language', grade: 'B3' },
    { subject: 'Mathematics', grade: 'B2' },
    { subject: 'Biology', grade: 'A1' },
    { subject: 'Chemistry', grade: 'C4' },
    { subject: 'Physics', grade: 'C5' },
  ],
  sittings: 1,
});
assert.equal(aligned.summaryStatus, 'appears_aligned');
assert.equal(aligned.notSatisfied.length, 0);

// 4. Admission Requirements Matcher — missing English & exceeds sittings
const gap = evaluateAdmissionMatch({
  requirement: req,
  selectedUtmeSubjects: ['Biology', 'Chemistry', 'Physics'],
  oLevelEntries: [{ subject: 'English Language', grade: 'D7' }],
  sittings: 2,
});
assert.equal(gap.summaryStatus, 'gaps_found');
assert.ok(gap.notSatisfied.length >= 3);

const duplicates = evaluateAdmissionMatch({
  requirement: { ...req, oLevelRequired: [], verificationStatus: undefined },
  selectedUtmeSubjects: ['English Language', 'Biology', 'Chemistry', 'Physics'],
  oLevelEntries: Array.from({ length: 5 }, () => ({ subject: ' Biology ', grade: 'A1' })),
  sittings: 1,
});
assert.equal(duplicates.summaryStatus, 'gaps_found');
assert.ok(duplicates.notSatisfied.some((message) => message.includes('1 distinct')));
assert.ok(duplicates.confirmOfficially.some((message) => message.includes('unverified')));

const incomplete = evaluateAdmissionMatch({
  requirement: { ...req, utmeRequired: [], oLevelRequired: [], minCredits: 0 },
  selectedUtmeSubjects: ['English Language'],
  oLevelEntries: [{ subject: 'English Language', grade: 'A1' }],
  sittings: 1,
});
assert.equal(incomplete.summaryStatus, 'incomplete');

console.log('ALL MEENPREP UNIT TESTS PASSED (timer, CBT scoring, admission matcher)');
