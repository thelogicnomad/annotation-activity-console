# Operations Tasks Control Center

A production-quality task management control feed built with React, Next.js (App Router), Redux Toolkit, WebSockets, IndexedDB caching, and SSE streams.

## Features
- **Redux Toolkit state**: Global task cache with clean selectors.
- **WebSocket Feed**: Dynamic, real-time status and assignee syncing with exponential-backoff socket reconnection.
- **Cache-First Hydration**: Instant rendering from IndexedDB (via `localforage`) on load, with background revalidation and stale banners.
- **Sanitized SSE streams**: Streaming AI summaries with image-level and script-level XSS protection.
- **Fixed Ticker**: Cleaned and bug-hunted Task Ticker component.

---

## 1. Setup & Environment Configurations

Create a `.env.local` file in the root of this project (or rely on default fallbacks):

```env
NEXT_PUBLIC_API_BASE=http://localhost:4000
NEXT_PUBLIC_WS_BASE=ws://localhost:4000/ws
```

---

## 2. Running the Application

### Step 1: Start the Mock Server
```bash
cd mock-server
npm install
npm run mock
```
The server will run on `http://localhost:4000` (WebSocket on `ws://localhost:4000/ws`).

### Step 2: Start the Next.js Dashboard Client
In the main project root directory:
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the dashboard in your browser.

---

## 3. Running Test Suites

Execute unit and integration tests under Jest:
```bash
npm test
```

---

## 4. Verification Checklists

### XSS Vulnerability Verification
The SSE streaming endpoint serves malicious scripts (`<script>alert('xss-script')</script>`) and image payloads (`<img src=x onerror="alert('xss-img')">`). Our [SanitizedMarkdown](src/modules/summary/components/SanitizedMarkdown.tsx) component uses `rehype-sanitize` with a custom schema to guarantee that:
- `<script>` elements are entirely stripped.
- `onerror` attributes are removed from `<img>` elements.
- No scripts run in the console or browser context.

### Stream Cancellation Verification
Switching selected tasks rapidly halts previous SSE streams immediately by triggering the `AbortController` cancellation signal, ensuring that no stale text blocks bleed into the newly selected task's AI summary panel.
