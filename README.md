# EFL Placement Exam (A1/B1/C1)

Simple, local-first web app for administering EFL placement exams in-office.

## Features

- Admin-only flow for starting an exam at A1, B1, or C1.
- Student registration with required fields:
  - First name
  - Last name
  - Cedula number
  - Date of birth
- Bilingual interface (English + LATAM Spanish).
- English-only exam questions.
- Per-level exam structure:
  - 10 grammar multiple-choice
  - 10 vocabulary fill-in-the-blank
  - 5 reasoning fill-in-the-blank
  - 2 reading comprehension sections (2 questions each)
  - 1 open-ended writing prompt (B1 and C1 only)
- 30-minute hard time limit.
- Submit buttons at top and bottom of the exam for easier navigation.
- Writing section live word counter (B1/C1).
- Randomized question order within sections.
- One attempt per student (cedula).
- Score output:
  - Numeric grade (0-100)
  - CEFR placement recommendation (A1/B1/C1)
  - Section-level results
  - Strengths and weaknesses summary
- Admin-only results view + export to `.xls` (latest attempt per student), including graded question-by-question details with separate spreadsheet columns per question (prompt, student answer, correct answer, result).
- Local persistence in browser `localStorage` (no external server required).

## Run locally

Just open `index.html` in a browser, or serve with a local web server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Deployment

This is a static app and can be deployed to GitHub Pages, Netlify, or any static host.

## Notes

- Data is stored in the browser where the exam is taken.
- For real multi-device centralized data, a backend would be required.
