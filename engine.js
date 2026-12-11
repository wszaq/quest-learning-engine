// Browser-independent rules adapted from the original guest learning flow.

export const pointsPerAnswer = 5;

export const shuffle = (list, random = Math.random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const testScoreRatio = result => result?.total > 0 ? result.score / result.total : -1;

// Compare saved attempts by score ratio across quiz lengths.
export function bestTestResult(results, id) {
  let best = results[id];
  for (const [key, result] of Object.entries(results)) {
    if (key.startsWith(id + '/') && testScoreRatio(result) > testScoreRatio(best)) best = result;
  }
  return best;
}

export function scoreAttempt(progress, quizId, score, total) {
  if (!Number.isInteger(total) || total < 1 || !Number.isInteger(score) || score < 0 || score > total) {
    throw new RangeError('Enter an integer score between zero and the quiz length.');
  }
  const key = quizId + '/' + total;
  const previous = progress.results[key]?.score ?? 0;
  if (!progress.results[key] || score > previous) {
    progress.results[key] = { score, total };
  }
  progress.points[key] = progress.results[key].score * pointsPerAnswer;
}

export function reviewCard(progress, cardKey, known) {
  if (known) {
    delete progress.difficult[cardKey];
    progress.points['card-' + cardKey] ??= pointsPerAnswer;
  } else {
    progress.difficult[cardKey] = true;
  }
}

export function createProgress() {
  return { points: Object.create(null), difficult: Object.create(null), results: Object.create(null) };
}
