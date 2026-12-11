import { lesson } from './lesson.js';
import { bestTestResult, createProgress, reviewCard, scoreAttempt, shuffle } from './engine.js';

const root = document.querySelector('main');
const tabs = [...document.querySelectorAll('nav a')];
const storageKey = 'quest-learning-engine-v1';
let progress = loadProgress();
let deck;
let quiz;

function loadProgress() {
  const clean = createProgress();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    for (const card of lesson.cards) {
      if (saved.points?.['card-' + card.key] === 5) reviewCard(clean, card.key, true);
      if (saved.difficult?.[card.key] === true) clean.difficult[card.key] = true;
    }
    const result = saved.results?.[lesson.id + '/' + lesson.questions.length];
    if (result?.total === lesson.questions.length) scoreAttempt(clean, lesson.id, result.score, result.total);
    clean.lessonComplete = saved.lessonComplete === true;
  } catch {
    return createProgress();
  }
  return clean;
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    document.querySelector('footer p').textContent = 'Browser storage is unavailable. Progress lasts until you close this page.';
  }
  const points = Object.values(progress.points).reduce((sum, amount) => sum + amount, 0);
  document.querySelector('#points').textContent = points + ' XP';
}

function element(parent, tag, text = '', className = '') {
  const item = document.createElement(tag);
  item.textContent = text;
  if (className) item.className = className;
  parent.append(item);
  return item;
}

function button(parent, label, action, className = '') {
  const control = element(parent, 'button', label, className);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function link(parent, text, page) {
  const anchor = element(parent, 'a', text);
  anchor.href = '#' + page;
  return anchor;
}

function panel(title, intro = '') {
  const section = document.createElement('section');
  section.className = 'panel';
  const heading = element(section, 'h1', title);
  heading.tabIndex = -1;
  if (intro) element(section, 'p', intro, 'intro');
  root.replaceChildren(section);
  return section;
}

function showLesson() {
  const section = panel(lesson.title, lesson.intro);
  const reading = element(section, 'div', '', 'lesson-text');
  for (const paragraph of lesson.paragraphs) element(reading, 'p', paragraph);
  element(section, 'h2', 'Event timeline');
  const timeline = element(section, 'ol', '', 'timeline');
  for (const [season, event] of lesson.timeline) element(timeline, 'li', season + ' · ' + event);
  const actions = element(section, 'div', '', 'actions');
  if (progress.lessonComplete) {
    element(actions, 'p', 'Lesson complete.');
    link(actions, 'Take the quiz', 'quiz');
  } else {
    button(actions, 'Mark lesson complete', () => {
      progress.lessonComplete = true;
      saveProgress();
      showLesson();
      root.querySelector('a').focus();
    });
  }
}

function startCards(onlyDifficult = false) {
  deck = {
    cards: shuffle(lesson.cards.filter(card => !onlyDifficult || progress.difficult[card.key])),
    index: 0,
    flipped: false,
    onlyDifficult
  };
}

function showFlashcards(focus = false) {
  if (!deck) startCards();
  const section = panel('Flashcards', 'Flip each card. Mark it to review again or as known.');
  const card = deck.cards[deck.index];
  if (!card) {
    element(section, 'p', deck.cards.length ? 'You finished this deck.' : 'You have no cards marked for review.');
    button(section, 'Start all cards', () => { startCards(); showFlashcards(true); });
  } else {
    element(section, 'p', 'Card ' + (deck.index + 1) + ' of ' + deck.cards.length);
    const flip = button(section, deck.flipped ? card.answer : 'Flip card · ' + card.prompt, () => {
      deck.flipped = !deck.flipped;
      showFlashcards(true);
    }, 'card-face');
    flip.setAttribute('aria-label', deck.flipped ? 'Answer: ' + card.answer + '. Show question.' : card.prompt + ' Flip card.');
    const actions = element(section, 'div', '', 'actions');
    function next() {
      deck.index++;
      deck.flipped = false;
      showFlashcards(true);
    }
    const again = button(actions, 'Review again', () => {
      reviewCard(progress, card.key, false);
      saveProgress();
      next();
    }, 'quiet');
    const known = button(actions, 'I know this', () => {
      reviewCard(progress, card.key, true);
      saveProgress();
      next();
    });
    again.disabled = known.disabled = !deck.flipped;
    button(actions, 'Skip', next, 'quiet');
  }
  const difficult = Object.values(progress.difficult).length;
  button(section, deck.onlyDifficult ? 'Show all cards' : 'Review difficult cards (' + difficult + ')', () => {
    startCards(!deck.onlyDifficult);
    showFlashcards(true);
  }, 'quiet');
  if (focus) (section.querySelector('.card-face') ?? section.querySelector('h1')).focus();
}

function showQuiz(focus = false) {
  const section = panel('Quiz');
  if (!progress.lessonComplete) {
    element(section, 'p', 'Complete the lesson to open the quiz.');
    link(section, 'Open the lesson', 'lesson');
    return;
  }
  const best = bestTestResult(progress.results, lesson.id);
  if (best) element(section, 'p', 'Best result: ' + best.score + ' of ' + best.total + '.');
  function startQuiz() {
    quiz = {
      questions: shuffle(lesson.questions).map(question => ({
        ...question, options: shuffle([question.answer, ...question.wrong])
      })),
      index: 0,
      score: 0,
      selected: null
    };
    showQuiz(true);
  }
  if (!quiz) {
    button(section, 'Start quiz', startQuiz);
    return;
  }
  const question = quiz.questions[quiz.index];
  if (!question) {
    element(section, 'h2', 'Result: ' + quiz.score + ' of ' + quiz.questions.length);
    button(section, 'Try again', startQuiz);
    if (focus) section.querySelector('h1').focus();
    return;
  }
  element(section, 'p', 'Question ' + (quiz.index + 1) + ' of ' + quiz.questions.length);
  const prompt = element(section, 'h2', question.prompt);
  prompt.tabIndex = -1;
  const answers = element(section, 'div', '', 'answers');
  for (const option of question.options) {
    const answer = button(answers, option, () => {
      quiz.selected = option;
      if (option === question.answer) quiz.score++;
      showQuiz(true);
    });
    if (quiz.selected !== null) {
      answer.disabled = true;
      if (option === question.answer) answer.dataset.result = 'correct';
      else if (option === quiz.selected) answer.dataset.result = 'wrong';
    }
  }
  let feedback;
  if (quiz.selected !== null) {
    feedback = element(section, 'p', (quiz.selected === question.answer ? 'Correct. ' : 'Incorrect. ') + question.explanation, 'feedback');
    feedback.tabIndex = -1;
    button(section, quiz.index + 1 === quiz.questions.length ? 'Show result' : 'Next question', () => {
      quiz.index++;
      quiz.selected = null;
      if (quiz.index === quiz.questions.length) {
        scoreAttempt(progress, lesson.id, quiz.score, quiz.questions.length);
        saveProgress();
      }
      showQuiz(true);
    });
  }
  if (focus) (feedback ?? prompt).focus();
}

function route(focus = false) {
  const page = location.hash.slice(1);
  const active = ['flashcards', 'quiz'].includes(page) ? page : 'lesson';
  for (const tab of tabs) {
    if (tab.hash === '#' + active) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  if (active === 'flashcards') showFlashcards();
  else if (active === 'quiz') showQuiz();
  else showLesson();
  if (focus) root.querySelector('h1').focus();
}

const reset = document.querySelector('#reset-dialog');
document.querySelector('#reset').addEventListener('click', () => reset.showModal());
reset.addEventListener('close', () => {
  if (reset.returnValue !== 'reset') return;
  reset.returnValue = '';
  progress = createProgress();
  deck = undefined;
  quiz = undefined;
  saveProgress();
  route(true);
});
window.addEventListener('hashchange', () => route(true));
saveProgress();
route();
