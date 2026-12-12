# Classwise Teacher Learning Hub

A self-paced course for educators: **Solving Common Teacher Challenges with AI**. Seven topic modules cover prompting, tool interfaces, output quality, workflow, accessibility, privacy, and lasting habits. An onboarding lab lets teachers practice with simulated chat tools and a lesson agent. Nothing typed in the lab is sent to an AI service. Progress stays in this browser.

The course content lives in `data/course.json`. Each module’s steps, pain point, and examples come from that file.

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

Each module follows the steps in its `detailedProcess`, then a practice lab and a three-question knowledge check. A module is complete when every step is marked done and the quiz has a score. The onboarding lab is complete when all four practice badges are earned. The first visit opens partway through the course, matching the learning-hub design, and later progress replaces that preview in `localStorage` under `classwise-learning-hub:v1`.
