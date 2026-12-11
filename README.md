# Quest Learning Engine

## Overview

Quest Learning Engine is a small browser app for lessons, review cards, and quizzes. The demo follows a fictional harbor crew that used a bell to guide boats.

A learner reads the lesson, flips review cards, then answers questions. The browser stores lesson completion, difficult cards, the best quiz result, and XP.

![Fictional harbor lesson on a small screen](docs/demo.png)

## Quick start

Install Python 3 and open a terminal in this directory.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000) in a browser. Use the same URL on subsequent visits to load saved progress.

## Usage

1. Read the lesson. Select **Mark lesson complete** to open the quiz.
2. Open **Flashcards**. Select a card to reveal its answer. Mark it to review again or as known.
3. Open **Quiz**. Select an answer to see the explanation. Finish all questions to save the result.
4. To clear this demo's saved data, select **Reset demo progress**.

Each known card earns 5 XP once. A correct quiz answer adds 5 XP to the best score for that quiz length. A lower score leaves the prior XP in place.

## Layout

- [lesson.js](lesson.js) contains the original, fictional lesson and question set. Edit it to make your own example.
- [engine.js](engine.js) contains the card and quiz rules. It reuses rules from the original guest learning flow.
- [app.js](app.js) renders the demo and saves progress in browser storage.
- [tests](tests) covers quiz scoring, card review, and demo content.

## Development

Use Node.js 22 or later to run the tests.

```sh
node --test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to submit changes. See [SECURITY.md](SECURITY.md) for private vulnerability reports.

## Status

This guest preview uses static files and local browser storage. The lesson has no external content dependencies.

## License

[MIT License](LICENSE).
