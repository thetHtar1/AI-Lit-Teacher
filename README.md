# Classwise Teacher Learning Hub

Two self-paced courses for educators. **Solving Common Teacher Challenges with AI** has seven topic modules on prompting, tool interfaces, output quality, workflow, accessibility, privacy, and lasting habits, plus an onboarding lab with simulated chat tools and a lesson agent. **AI Ethics in Education: A Simple Guide for Teachers** is a shorter guide of classroom situations: privacy, honesty, fairness, access, classroom rules, and daily habits. Each situation has four choices and an explanation. Nothing typed in the lab is sent to an AI service. Each course keeps its own progress in this browser.

Course content lives in `data/course.json` and `data/ai-ethics.json`. Each module’s steps, pain point, and examples come from those files.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run typecheck
npm run build
npm start
```

`npm start` serves the production build on port 3000.

## Run with Docker Compose

Requirements: Docker with Compose v2.

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000). Stop the stack with `docker compose down`.

## Course shape

Each module follows the steps in its `detailedProcess`, then a practice lab and a three-question knowledge check. A module is complete when every step is marked done and the quiz has a score. The challenges course also counts the onboarding lab, which is complete when all four practice badges are earned. The ethics guide does not include that lab. The first visit opens the challenges course partway through, matching the learning-hub design. Later progress for both courses is stored in `localStorage` under `classwise-learning-hub:v1`. Choose **All courses** to switch.
