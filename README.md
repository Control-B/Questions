# VoiceAnswer

VoiceAnswer is a production-minded MVP for a fast voice-based question-answer system built with a Next.js frontend, a Node.js LiveKit agent, and a realtime speech-to-speech model architecture.

## What this MVP includes

- Live microphone input through a browser-based LiveKit room
- Realtime AI speech responses through a LiveKit Agent
- Text fallback input inside the same session
- Live transcript display for user and assistant turns
- Streamed assistant answers
- Interruption-aware UX for barge-in and follow-up questions
- Output modes for `Text only`, `Voice only`, and `Voice + Text`
- Session status, error handling, and mobile-responsive UI
- RAG-ready backend placeholder interfaces for retrieval

## Tech stack

- `frontend/`: Next.js 15, React 19, TypeScript, Tailwind CSS, LiveKit client SDK
- `backend/`: Node.js, TypeScript, LiveKit Agents, OpenAI Realtime provider plugin
- `assets/`: reserved for future images, icons, and media

## Folder structure

```text
frontend/   Next.js voice-first web app
backend/    LiveKit realtime agent
assets/     Images, icons, and other media assets
```

## Environment setup

1. Copy `.env.example` to `.env`.
2. Fill in your LiveKit and OpenAI credentials.
3. Keep the `.env` file at the repository root. Both the frontend and backend load from it.

Required values:

- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `OPENAI_API_KEY`

## Install

```bash
npm install
```

## Run locally

Run both services together:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:web
npm run dev:agent
```

Frontend:

- App URL: [http://localhost:3000](http://localhost:3000)

## Production build

```bash
npm run build
```

Then start the agent in production mode:

```bash
npm run start --workspace backend
```

And the web app:

```bash
npm run start --workspace frontend
```

## Local microphone testing

1. Start the backend agent.
2. Start the Next.js frontend.
3. Open the web app in a Chromium-based browser or Safari.
4. Click `Start session`.
5. Allow microphone permission when prompted.
6. Ask a short question and confirm:
   - the user transcript appears live
   - the assistant transcript streams back
   - spoken audio plays when output mode includes voice
   - interrupting the assistant causes the UI to flip into an interrupted state briefly

If audio playback is blocked by the browser, interact with the page again and retry the session.

## Scripts

Root:

- `npm run dev` - run frontend and agent together
- `npm run dev:web` - run the Next.js app
- `npm run dev:agent` - run the LiveKit agent
- `npm run build` - build frontend and backend
- `npm run test` - run all tests

Frontend:

- `npm run dev --workspace frontend`
- `npm run build --workspace frontend`
- `npm run test --workspace frontend`

Backend:

- `npm run dev --workspace backend`
- `npm run build --workspace backend`
- `npm run test --workspace backend`

## Architecture notes

### Frontend

The frontend manages the LiveKit room lifecycle directly:

- fetches a signed token from `frontend/app/api/livekit/token/route.ts`
- connects to a LiveKit room
- enables the local microphone
- attaches remote agent audio
- listens for LiveKit transcription events and converts them into live drafts + history
- sends typed fallback questions over the `lk.chat` text topic

### Backend agent

The backend agent uses:

- `voice.AgentSession` from `@livekit/agents`
- `@livekit/agents-plugin-openai` realtime model support
- a provider wrapper so the realtime model can be swapped later
- structured logging for session state changes and transcript events
- a placeholder retrieval interface for future grounding

### RAG-ready extension points

The retrieval placeholder lives in `backend/src/agent/retrieval.ts` and exposes:

- `retrieveContext(query)`
- `formatGroundedAnswer(context, query)`

For the MVP, text questions already pass through this orchestration path and spoken-turn grounding is marked with a `TODO` in the agent session orchestration.

## Tests included

- frontend mode selection helpers
- frontend session state derivation
- frontend transcript event handling
- backend provider config validation

## Important TODO markers

- Add real provider credentials in `.env`
- Customize the system prompt if needed
- Replace the placeholder retrieval service with a real vector/document retrieval layer
- Add persistence, citations, and analytics when moving beyond MVP
