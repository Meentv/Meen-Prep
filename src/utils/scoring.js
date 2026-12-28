/**
 * Pure, testable utilities for CBT timer, scoring, and admission requirements checking.
 * Note: JAMB applies proprietary psychometric standardisation. Our 400-point scale is
 * an educational estimate based on equal subject weighting (100 marks per subject).
 */

export function formatTimeRemaining(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function gradeCbtAttempt(questions, answersMap, subjectsLookup = {}) {
  const breakdown = {};
  const reviewItems = [];

  for (const q of questions) {
    const selected = answersMap[q.id] ? String(answersMap[q.id]).toUpperCase() : null;
    const isCorrect = selected !== null && selected === q.correctAnswer;

    if (!breakdown[q.subjectId]) {
      breakdown[q.subjectId] = {
        subjectId: q.subjectId,
        subjectName: subjectsLookup[q.subjectId]?.name || q.subjectId,
        correct: 0,
        wrong: 0,
        unanswered: 0,
        total: 0,
        scaledScore: 0,
      };
    }

    const row = breakdown[q.subjectId];
    row.total += 1;
    if (selected === null) row.unanswered += 1;
    else if (isCorrect) row.correct += 1;
    else row.wrong += 1;

    reviewItems.push({
      questionId: q.id,
      subjectId: q.subjectId,
      subjectName: row.subjectName,
      questionText: q.questionText,
      options: q.options,
      selectedLabel: selected,
      correctLabel: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      topic: q.topicTitle,
      origin: q.origin,
    });
  }

  const subjectKeys = Object.keys(breakdown);
  const perSubjectMax = subjectKeys.length > 0 ? 400 / subjectKeys.length : 100;
  let totalScore = 0;
  let totalCorrect = 0;
  let totalAnswered = 0;

  for (const key of subjectKeys) {
    const b = breakdown[key];
    b.scaledScore = b.total > 0 ? Math.round((b.correct / b.total) * perSubjectMax * 10) / 10 : 0;
    totalScore += b.scaledScore;
    totalCorrect += b.correct;
    totalAnswered += b.correct + b.wrong;
  }

  return {
    totalQuestions: questions.length,
    totalAnswered,
    totalCorrect,
    totalWrong: totalAnswered - totalCorrect,
    totalUnanswered: questions.length - totalAnswered,
    percentage: questions.length > 0 ? Math.round((totalCorrect / questions.length) * 1000) / 10 : 0,
    estimatedScore400: Math.round(totalScore * 10) / 10,
    subjectBreakdown: Object.values(breakdown),
    reviewItems,
  };
}

const CREDIT_GRADES = new Set(['A1', 'B2', 'B3', 'C4', 'C5', 'C6']);

/**
 * Informational comparison against verified/starter admission records.
 * NEVER represents an official JAMB or institutional admission decision.
 */
export function evaluateAdmissionMatch({ requirement, selectedUtmeSubjects, oLevelEntries, sittings }) {
  const satisfied = [];
  const notSatisfied = [];
  const missing = [];
  const confirmOfficially = [];

  if (!requirement) {
    return {
      satisfied,
      notSatisfied,
      missing: ['No verified requirement record found for this institution and course yet.'],
      confirmOfficially: ['Check official requirements directly on JAMB IBASS (ibass.jamb.gov.ng/eligibility-checker).'],
      summaryStatus: 'insufficient_data',
    };
  }

  // 1. Check UTME subjects
  const normalizedSelected = new Set((selectedUtmeSubjects || []).filter(Boolean).map((s) => s.trim().toLowerCase()).filter(Boolean));
  if (normalizedSelected.size !== 4) {
    missing.push('Enter exactly four distinct UTME subjects, including Use of English.');
  }
  if (!normalizedSelected.has('english language')) {
    notSatisfied.push('Use of English is compulsory for all UTME candidates.');
  } else {
    satisfied.push('Use of English (compulsory UTME subject) included.');
  }

  for (const reqSub of requirement.utmeRequired || []) {
    if (reqSub.toLowerCase() === 'english language') continue;
    if (normalizedSelected.has(reqSub.toLowerCase())) {
      satisfied.push(`UTME subject "${reqSub}" matches.`);
    } else {
      notSatisfied.push(`Missing required UTME subject: "${reqSub}".`);
    }
  }

  if (requirement.utmeChoiceGroup?.length > 0) {
    const matched = requirement.utmeChoiceGroup.some((c) => normalizedSelected.has(c.toLowerCase()));
    if (matched) {
      satisfied.push(`At least one elective from (${requirement.utmeChoiceGroup.join(' / ')}) selected.`);
    } else {
      notSatisfied.push(`Select at least one UTME elective from: ${requirement.utmeChoiceGroup.join(', ')}.`);
    }
  }

  // 2. Check O'Level credits
  const validCredits = (oLevelEntries || []).filter(
    (entry) => entry.subject && entry.grade && CREDIT_GRADES.has(entry.grade.toUpperCase())
  );
  const creditNames = new Set(validCredits.map((e) => e.subject.trim().toLowerCase()).filter(Boolean));

  if ((oLevelEntries || []).filter((e) => e.subject).length === 0) {
    missing.push('Enter your O’Level subjects and grades (or note Awaiting Result) to check SSCE credits.');
  } else {
    const minCredits = requirement.minCredits ?? 5;
    if (creditNames.size >= minCredits) {
      satisfied.push(`You entered ${creditNames.size} distinct credit pass(es), meeting the baseline of ${minCredits}.`);
    } else {
      notSatisfied.push(`Only ${creditNames.size} distinct credit pass(es) entered; minimum baseline is ${minCredits} credits (A1–C6).`);
    }

    for (const oSub of requirement.oLevelRequired || []) {
      if (creditNames.has(oSub.toLowerCase())) {
        satisfied.push(`O’Level credit in "${oSub}" present.`);
      } else {
        notSatisfied.push(`O’Level credit in "${oSub}" not yet entered/achieved.`);
      }
    }
  }

  // 3. Sittings check
  if (requirement.maxSittings && sittings > requirement.maxSittings) {
    notSatisfied.push(`Entered ${sittings} sittings, but this record notes a maximum of ${requirement.maxSittings} sitting(s).`);
  } else if (requirement.maxSittings) {
    satisfied.push(`Sittings count (${sittings}) is within the noted maximum (${requirement.maxSittings}).`);
  } else {
    confirmOfficially.push('Confirm whether this department permits 1 or 2 O’Level sittings on the official school portal.');
  }

  confirmOfficially.push(
    `Verification status: ${(requirement.verificationStatus || 'unverified').replace(/_/g, ' ')}. Always confirm current-year departmental rules on JAMB IBASS and the institution's portal.`
  );

  const summaryStatus =
    notSatisfied.length > 0 ? 'gaps_found' : missing.length > 0 ? 'incomplete' : 'appears_aligned';

  return { satisfied, notSatisfied, missing, confirmOfficially, summaryStatus };
}
