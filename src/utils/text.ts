export function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/[’'`´]/g, '')
    .replace(/\s+/g, ' ');
}

function cleanSentenceForCompare(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?,;:]+$/g, '')
    .trim();
}

export interface AnswerEvaluation {
  status: 'exact' | 'diacritic-hint' | 'incorrect';
  expected: string;
}

export function evaluateAlbanianAnswer(
  userInput: string,
  acceptedAnswers: string[],
): AnswerEvaluation {
  const cleanedUser = cleanSentenceForCompare(userInput);
  if (!cleanedUser || acceptedAnswers.length === 0) {
    return {
      status: 'incorrect',
      expected: acceptedAnswers[0] ?? '',
    };
  }

  const lowerUser = cleanedUser.toLowerCase();
  for (const answer of acceptedAnswers) {
    const cleanedExpected = cleanSentenceForCompare(answer);
    if (lowerUser === cleanedExpected.toLowerCase()) {
      return { status: 'exact', expected: answer };
    }
  }

  const foldedUser = normalizeForSearch(cleanedUser);
  for (const answer of acceptedAnswers) {
    const cleanedExpected = cleanSentenceForCompare(answer);
    if (foldedUser === normalizeForSearch(cleanedExpected)) {
      return { status: 'diacritic-hint', expected: answer };
    }
  }

  return {
    status: 'incorrect',
    expected: acceptedAnswers[0],
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getLocalDateKey(dt);
}
