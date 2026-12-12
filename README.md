# AI as a Fellow Teacher's Toolkit

A problem-first AI literacy practice for K-12 teachers. A teacher describes a real classroom snag, the toolkit recommends a short module, and the teacher rehearses with a flawed AI sample: risk flags, a side-by-side revision, and a note of their own. Progress stays in the browser. After six scenarios, a simple micro-credential is earned.

The three modules and eight scenarios in `data/` are sample content so the app works immediately. Replace them with your own courses using the schema below. No code change is required.

Licensed under the Apache License, Version 2.0. See `LICENSE`.

## Run with Docker Compose

Requirements: Docker with Compose v2.

From the repository root:

```bash
docker compose up --build
```

Then open:

- App: [http://localhost:3000](http://localhost:3000)
- MinIO console: [http://localhost:9001](http://localhost:9001) (user `minioadmin`, password `minioadmin`)
- MinIO API: [http://localhost:9000](http://localhost:9000)

`docker compose up` starts two services on the `fellow-teacher-toolkit` network:

| Service | Container | Role |
| --- | --- | --- |
| `web` | `fellow-teacher-web` | Next.js app on port 3000 |
| `minio` | `fellow-teacher-minio` | Object storage for images |

MinIO data is kept in the named volume `fellow-teacher-minio-data`, so uploads survive restarts. Both services use `restart: unless-stopped`. The app waits until MinIO is healthy, then creates the `teacher-toolkit-media` bucket if it is missing and uploads any seed image that is not already there.

Course JSON is mounted from `./data` (read-only). Edit a file on the host and refresh the browser. You do not need to rebuild for content edits.

Stop the stack with `docker compose down`. Add `-v` only if you also want to delete the MinIO volume.

The app reads MinIO settings at runtime. Compose sets them on `web`:

```
NEXT_PUBLIC_MINIO_ENDPOINT=minio
NEXT_PUBLIC_MINIO_PORT=9000
NEXT_PUBLIC_MINIO_USE_SSL=false
NEXT_PUBLIC_MINIO_ACCESS_KEY=minioadmin
NEXT_PUBLIC_MINIO_SECRET_KEY=minioadmin
NEXT_PUBLIC_MINIO_BUCKET=teacher-toolkit-media
```

`minio` is the Compose service name. The browser never talks to MinIO and never receives the keys. Pages request `/api/media/<object-key>`, and the server streams the object.

If MinIO cannot be reached, the same route serves the matching file from `seed/media`. The app still loads.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Images work without MinIO. The media route falls back to `seed/media`.

To use MinIO from the host while the Next.js dev server runs on the host, start only MinIO:

```bash
docker compose up minio
```

Copy the environment file and leave the endpoint as `localhost`:

```bash
cp .env.example .env.local
```

`.env.local` is read by `npm run dev` and is not committed. Compose does not need that file. It sets the Docker values itself.

Other scripts:

```bash
npm run typecheck
npm run build
npm start
```

`npm start` serves that production build on port 3000. You may see a note that the standalone output is what Docker runs (`node server.js` in the image). `npm start` is the right local check.

## Images and MinIO

Every `imageKey` in the JSON is an object key in the `teacher-toolkit-media` bucket, for example `covers/check-the-facts.svg` or `scenarios/water-cycle.svg`.

On startup, and again on the first image request, the server:

1. Creates the bucket if it does not exist.
2. Uploads each file under `seed/media/` when that object key is missing.
3. Leaves an existing object alone, so a file you uploaded is not replaced by the seed.

Put a new illustration in `seed/media/covers/my-photo.jpg` and set `"imageKey": "covers/my-photo.jpg"`. The next time the app can reach MinIO, it uploads the file if the key is new. Rebuild the image if you are running Compose and the file is not in the image yet, or upload it directly (below). A missing object still displays if the same relative path exists in `seed/media`.

Allowed keys are relative paths such as `covers/photo.jpg`. They may contain letters, numbers, `.`, `_`, `-`, and `/`. They cannot contain `..`.

Supported types: SVG, PNG, JPEG, WebP, GIF. Keep files under 20 MB.

### Upload with the MinIO client

The MinIO container includes `mc`. From the repository root, with the stack running:

```bash
docker compose cp ./my-photo.jpg minio:/tmp/my-photo.jpg
docker compose exec minio mc alias set toolkit http://127.0.0.1:9000 minioadmin minioadmin
docker compose exec minio mc cp /tmp/my-photo.jpg toolkit/teacher-toolkit-media/covers/my-photo.jpg
```

Use the same path as `imageKey`. `mc cp` overwrites an existing object. Refresh the page. Media responses are sent with `Cache-Control: no-store`.

### Upload from the console

Open [http://localhost:9001](http://localhost:9001), sign in with `minioadmin` / `minioadmin`, open `teacher-toolkit-media`, and upload into the prefix you want (`covers/` or `scenarios/`). Recent community builds of MinIO keep the console focused on browsing objects. If an upload control is not available there, use the `mc` commands above.

Change the root user and password together: set `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` on the `minio` service, and set the matching `NEXT_PUBLIC_MINIO_ACCESS_KEY` and `NEXT_PUBLIC_MINIO_SECRET_KEY` on `web`.

## Edit course content

All modules come from `data/courses.json`. All scenarios come from `data/scenarios.json`. Both files are plain text, not HTML. Tags are shown as text, not rendered.

The loader checks the files on each request and lists every problem on the page when something is wrong (invalid JSON, a missing field, an unknown id, a scenario pointed at the wrong module). Fix the line, save, and refresh.

`schemaVersion` must be `1`. Extra unknown fields are ignored. Do not rename the required fields.

Set `"sample": false` when the files are your real courses. While it is `true`, the home and modules pages say the content is a placeholder.

### `data/courses.json`

| Field | Required | Meaning |
| --- | --- | --- |
| `schemaVersion` | yes | `1` |
| `title` | yes | Toolkit title, shown on the credential |
| `sample` | yes | `true` while these are placeholders |
| `about` | no | Short intro under the module list. Use `""` to hide it |
| `credential` | yes | Micro-credential copy and threshold |
| `credential.id` | yes | Stable id, kebab-case, no spaces |
| `credential.title` | yes | Name printed on the credential |
| `credential.requiredScenarios` | yes | Whole number, 1 or more. Use 5, 6, or 7. The sample uses 6 |
| `credential.summary` | yes | One sentence under the title |
| `modules` | yes | At least one module |

Each module:

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Unique, no spaces. Example: `check-the-facts` |
| `title` | yes | Module title |
| `summary` | yes | One or two sentences on the card |
| `focus` | yes | Short label such as `Factual accuracy` |
| `gradeBands` | yes | One or more of `K-2`, `3-5`, `6-8`, `9-12` |
| `topics` | yes | Chips for people reading the file. Not the search index |
| `keywords` | yes | What the home screen matches. See below |
| `estimatedMinutes` | yes | Whole number, 1 or more |
| `imageKey` | no | Object key, such as `covers/check-the-facts.svg` |
| `objectives` | yes | Short outcomes. Shown as chips |
| `steps` | yes | Ordered steps. At least one |

`keywords` is an array of `{ "match", "label" }`. `match` is a lowercase phrase. It hits when the teacher's note contains that text at the start of a word, ignoring case. `hallucin` matches `hallucination` and `hallucinated`. `source` does not match `resource`. `label` is the chip shown on the recommendation. Two-letter matches such as a bare `ai` are handled by the app and should not be copied onto every module.

The home screen also picks up distinctive words from each module's title, summary, objectives, and from each linked scenario's title, subject, and context. It does not read `rawOutput`. A note that only says "ChatGPT" or "AI", with no classroom detail, offers the modules as a general starting point. A grade ("8th grade", "high school", "grade 4") boosts modules that already matched, and is used on its own only when nothing else matched.

Steps are one of four types. `id` must be unique inside the module.

**content**

```json
{
  "id": "why-it-matters",
  "type": "content",
  "title": "Fluency is not a source",
  "imageKey": "covers/check-the-facts.svg",
  "paragraphs": ["First paragraph.", "Second paragraph."],
  "aside": { "title": "Optional callout", "text": "Shown in a box under the paragraphs." }
}
```

`imageKey` and `aside` are optional.

**scenario**

```json
{
  "id": "practice-water",
  "type": "scenario",
  "title": "Practice: the water-cycle worksheet",
  "scenarioId": "water-cycle-worksheet",
  "intro": "Optional sentence above the practice."
}
```

`scenarioId` must exist in `data/scenarios.json`, and that scenario's `moduleId` must be this module.

**quiz**

```json
{
  "id": "quiz-verify-first",
  "type": "quiz",
  "title": "A quick check",
  "question": "What is the first move?",
  "options": [
    { "id": "verify", "text": "Verify the claim in a source you can open." },
    { "id": "polish", "text": "Assign it because it looks finished." }
  ],
  "correctOptionId": "verify",
  "explanation": "Shown after the teacher checks an answer."
}
```

At least two options. Option ids are unique inside the quiz. `correctOptionId` must be one of them. A wrong answer still completes the step. The explanation is the teaching.

**reflection**

```json
{
  "id": "reflect-facts",
  "type": "reflection",
  "title": "Bring it back to your room",
  "prompt": "What will you re-read before students see it?",
  "guidance": "Optional hint under the prompt."
}
```

The reflection is saved when the text is not empty.

### `data/scenarios.json`

| Field | Required | Meaning |
| --- | --- | --- |
| `schemaVersion` | yes | `1` |
| `scenarios` | yes | At least one scenario |

Each scenario:

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Unique, no spaces |
| `moduleId` | yes | An existing module id |
| `title` | yes | Practice title |
| `gradeBand` | yes | One of `K-2`, `3-5`, `6-8`, `9-12` |
| `subject` | yes | Shown above the title, such as `Science` |
| `estimatedMinutes` | yes | Whole number, 1 or more |
| `imageKey` | no | Object key |
| `context` | yes | The classroom situation, written to the teacher |
| `teacherPrompt` | yes | What the teacher asked the AI tool |
| `rawOutput` | yes | The flawed output. Plain text. Blank lines start a new paragraph |
| `improvedOutput` | yes | The revised version a teacher could use |
| `riskFlags` | yes | At least one flag |
| `sideBySide` | yes | Labels and the list of what changed |
| `practice` | yes | The prompt and placeholder for the teacher's note |

Risk flags:

| Field | Required | Meaning |
| --- | --- | --- |
| `category` | yes | `bias`, `hallucination`, `pedagogical`, or `equity` |
| `severity` | yes | `low`, `medium`, or `high` |
| `excerpt` | no | A short quote from the raw output |
| `explanation` | yes | Why this is a problem in a classroom |
| `fix` | yes | What to do instead |

`sideBySide.rawLabel` and `sideBySide.improvedLabel` name the two columns. `sideBySide.notes` is a list of what changed and why. The columns themselves show `rawOutput` and `improvedOutput`, so you do not paste those twice.

`practice.prompt` is the question above the note. `practice.placeholder` is the empty-box hint. The teacher marks the scenario complete after writing at least 20 characters and opening the revised version. That completion is what counts toward the credential.

### Adding a module

1. Add a scenario object to `data/scenarios.json` with a new `id` and the new `moduleId`.
2. Add a module to the `modules` array in `data/courses.json`. Give it a content step, a scenario step whose `scenarioId` matches, and usually a quiz and a reflection.
3. Put an image in `seed/media/` or upload it, and set `imageKey`.
4. Refresh. If a field is wrong, the page lists the path, for example `data/courses.json modules[3].steps[1].scenarioId`.

The sample has three modules and eight scenarios: factual accuracy (science worksheet, invented primary source, math answer key), bias and equity (a "typical family" passage, a note home, a multilingual-learner scaffold), and student thinking (a finished essay outline, empty feedback).

## Progress and the micro-credential

There is no account. A display name and progress are stored in `localStorage` under `fellow-teacher-toolkit:v1`.

```json
{
  "version": 1,
  "profile": { "displayName": "Ada" },
  "completedSteps": {
    "check-the-facts:why-fluency-is-not-a-source": "2026-04-01T15:00:00.000Z"
  },
  "scenarios": {
    "water-cycle-worksheet": {
      "note": "I would delete the invented study.",
      "flagged": ["hallucination", "pedagogical"],
      "improvedDraft": "",
      "revealed": true,
      "completedAt": "2026-04-01T15:10:00.000Z"
    }
  },
  "quizzes": {
    "check-the-facts:quiz-verify-first": {
      "optionId": "verify",
      "correct": true,
      "answeredAt": "2026-04-01T15:12:00.000Z"
    }
  },
  "reflections": {
    "check-the-facts:reflect-facts": {
      "text": "I will re-read Thursday's slide against the textbook.",
      "savedAt": "2026-04-01T15:20:00.000Z"
    }
  }
}
```

Scenario steps are complete when `scenarios[<id>].completedAt` is set, not via `completedSteps`. Content, quiz, and reflection steps use the key `moduleId:stepId`.

The credential is earned when the number of scenarios with `completedAt` reaches `credential.requiredScenarios`. The date on the credential is the completion time of the scenario that crossed that line. The sample threshold is 6 of 8. Reset on the progress page clears practice data and keeps the name. Clearing the browser's site data clears both.

The problem note on the home screen is not sent to a server. Recommendation runs in the browser.

## Project structure

```
app/                  Next.js App Router pages and the media proxy
components/           Teacher-facing UI
data/courses.json     Modules, steps, credential
data/scenarios.json   Scenario practices
lib/types.ts          Schema as TypeScript types
lib/content.ts        JSON loader and validation
lib/recommend.ts      Problem-to-module matching
lib/minio.ts          Bucket setup, seed upload, and read with disk fallback
lib/progress.ts       Progress shape and credential rules
seed/media/           Images uploaded into the bucket when missing
Dockerfile            Multi-stage standalone build
docker-compose.yml    web + MinIO
.env.example          Local MinIO settings
```

Pages:

- `/` describe a problem and get a module
- `/modules` and `/modules/[moduleId]?step=` the step path
- `/practice/[scenarioId]` the same practice on its own URL
- `/progress` scenario list, module progress, credential
- `/profile` display name
- `/api/media/[...key]` image proxy
- `/api/health` process check used by Compose
