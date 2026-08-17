# The Green Room — Mock Interview Practice

A no-backend mock interview simulator. Pick a track, get a set of real
interview questions, answer against a countdown timer (typed or spoken),
rate your own confidence, and review a transcript at the end. Sessions
are saved locally so you can track reps over time.

Built with plain HTML, CSS, and JavaScript — no frameworks, no build step,
no server. Runs entirely in the browser and deploys straight to GitHub Pages.

## Features

- **4 tracks**: DSA & Problem Solving, Backend & Django, Frontend & Web, HR & Behavioral
- **Configurable sessions**: 3/5/8 questions, 60/90/120s per question
- **Countdown timer** rendered as an SVG ring that shifts color under 10s
- **Speech-to-text answers** via the Web Speech API (falls back gracefully if unsupported)
- **Self-rated confidence** per answer (1–5)
- **Transcript + stats** at the end of each session
- **Session history** stored in `localStorage` — nothing leaves your browser

## File structure

```
mock-interview-platform/
├── index.html      # markup for all 4 screens (setup, interview, summary, history)
├── style.css        # design tokens + layout
├── questions.js      # question bank, separated so it's easy to extend
└── script.js         # app state, timer, speech input, localStorage
```

## Run it locally

No build tools needed — just open `index.html` in a browser, or serve it:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Push this folder to a new GitHub repo.
2. Go to **Settings → Pages**.
3. Under **Source**, select the `main` branch and `/ (root)` folder.
4. Save — your live link will appear at `https://<your-username>.github.io/<repo-name>/`.

## Extending it

- Add a new track by adding a key to `QUESTION_BANK` in `questions.js`
  and a matching entry in `TRACK_LABELS` — the setup screen picks it up
  automatically once you add a chip button in `index.html`.
- Speech-to-text uses `SpeechRecognition` / `webkitSpeechRecognition`,
  which is currently best supported in Chrome-based browsers.

## Ideas for next iterations

- Swap the confidence slider for AI-generated feedback on the typed answer
- Add a "weak topics" view that surfaces low-confidence questions across sessions
- Export a session transcript as a PDF or shareable link