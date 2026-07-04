# Architectural and Implementation Decisions

## 1. Redux Thunks vs. RTK Query
We chose **Redux Thunks** (`createAsyncThunk`) coupled with `createSlice` and `createEntityAdapter` instead of RTK Query. 
- **Reasoning**: The application integrates manual page hydration from IndexedDB on startup and in-place WebSocket updates. Direct control over the entity cache is much cleaner using thunks and slices since we can easily hydrate, merge, and upsert records using adapter operations. Doing optimistic or manual cache manipulation in RTK Query for items not yet in cache (out-of-range keys) requires verbose `util.updateQueryData` scripts or manual cache manipulation, which introduces unnecessary complexity.

## 2. Type Normalization & Resiliency
At the API boundary (`normalize.ts`), any input is typed as `unknown` and parsed into strict types:
- **Timestamps (`updatedAt`)**: Converts ISO-8601 strings and numbers to epoch milliseconds via `Date.parse()` or direct assignment. Unparseable values fallback to `Date.now()`.
- **Status (`status`)**: Cleans status strings (removes spaces, underscores, casing differences) and maps them to a `TaskStatus` enum. Unrecognized statuses fallback to `TaskStatus.TODO` while storing the original string in the `rawStatus` field.
- **Annotation Count (`annotationCount`)**: Converts strings and numbers to integers using `parseInt(val, 10)`, guarding against `NaN` with a fallback to `0`.
- **Types (`type`)**: Validates against `"image" | "audio" | "text"`. Anything else (e.g., `"video"`) normalizes to `"unknown"`.
- **Trash Data**: If the top-level record is not a valid object, the function returns a safe default mock task instead of throwing, ensuring a single bad entry never crashes the page render.

## 3. Real-time Merge & Out-of-Range Task IDs
- **Merge Strategy**: When a WebSocket event is received:
  - If the task already exists in the Redux store, we merge the updated properties.
  - If the event targets an **out-of-range task ID** (not yet loaded into memory), we upsert a minimal placeholder task marked with `isPlaceholder: true`. This prevents UI crashes and visualizes real-time updates instantly.
- **Annotation Events**: Receiving `annotation.created` increments the task's `annotationCount` by `1` directly in the Redux slice.

## 4. SSE Summary Streaming & Sanitization
Streamed summary content is accumulated chunk-by-chunk using `fetch` and a `ReadableStream` reader linked to an `AbortController`.
- **Race Condition Prevention**: Switching tasks mid-stream triggers `abortController.abort()`, cancelling in-flight readers immediately. The state is reset on selection changes so old task chunks never leak into new task frames.
- **XSS Protection**: Markdown is parsed using `react-markdown` and `remark-gfm`. It is rendered using `rehype-raw` for inline HTML, piped into `rehype-sanitize` with a strict custom schema. 
- **Custom Schema**: Restricts tags (excluding `<script>`, `<iframe`, `<object>`, `<embed>`) and limits `img` attributes specifically to `['src', 'alt', 'title', 'width', 'height']`, stripping malicious handler attributes like `onerror`. Protocols for links and images are strictly limited to `http`, `https`, and safe metadata patterns.

## 5. IndexedDB Cache Strategy
- **Caching**: We cache fetched pages using `localforage` (indexedDB).
- **Staleness**: On mounting, `useTaskListQuery` checks the cache first. If found, it hydrates Redux instantly and flags the view as stale using `isStale: true` (which renders a `StaleDataBanner`). The app kicks off a server fetch in the background. On success, it refreshes the table, writes to cache, and clears the stale banner.
- **Main Thread Protection**: Cache write operations are wrapped in `requestIdleCallback` (with a `setTimeout` macro-task fallback) to ensure serialization and database transactions are deferred during heavy UI paint tasks.

## 6. TaskTicker Bug Hunt
We identified and fixed the following bugs in `TaskTicker.tsx`:
1. **Clock Stale Closure**: The `useEffect` running the clock set `tick + 1` with an empty dependency array. The value of `tick` was trapped as `0` in a closure. 
   - *Fix*: Used the functional update form `setTick(t => t + 1)`.
2. **Direct State Array Mutation**: `prev.push(t)` directly mutated the state array. React relies on reference updates to detect changes and skip rendering.
   - *Fix*: Returned a new array reference `[...prev, t]`.
3. **Render Phase In-place Array Mutation**: Calling `tasks.sort(...)` directly mutated the `tasks` state array in the render path.
   - *Fix*: Cloned the array before sorting using `[...tasks].sort(...)`.
4. **Missing null guard on Fetch**: Selection starts as `null` but the hook attempted to fetch `/api/tasks/null` on mount, causing console errors.
   - *Fix*: Added an early return guard `if (!selectedId) return;`.
5. **Fetch Race Condition**: Clicking items rapidly triggered multiple overlapping fetches which could resolve out-of-order and corrupt state.
   - *Fix*: Integrated an `AbortController` in `useEffect` cleanup to cancel stale in-flight requests.
6. **Task Duplicates**: Re-selecting or clicking the same task multiple times appended duplicates of that task to the ticker list.
   - *Fix*: Checked `prev.findIndex(x => x.id === t.id)` and updated the task in-place instead of appending.

## 7. Edge Cases Not Handled
- **Pagination Cache Collisions**: We cache pages individually. If records shift pages dynamically between cache reads and network revalidations, items might appear twice briefly during revalidation. This is accepted given the lightweight requirements.
- **WebSocket Reconnection Buffer**: If the WebSocket disconnects, events are lost during the offline interval. Buffering messages on the client is not supported since the mock server lacks sequence numbers.

## 8. What I'd Do Next
- **Dynamic CSS variables / Dark/Light toggle**: Hook up system settings to allow theme switching.
- **Full Offline Sync**: Allow queueing annotation actions offline and flushing them once WebSocket reconnects.

## 9. AI Usage and Verification
- **AI Use**: Used for generating high-fidelity styling layouts and setting up unit test structures.
- **Verification**: Hand-verified code output using TypeScript compiling, executing Jest tests (`npm test`), and manually testing HTML/JS scripts insertion into the Markdown summary element.

## 10. Styling Paradigm Transition (Tailwind CSS)
Following a user clarification request, we transitioned the styling paradigm entirely to **Tailwind CSS**:
- **Tools**: Installed Tailwind CSS v4 and PostCSS via the `@tailwindcss/postcss` integration.
- **Implementation**: Cleaned `src/app/globals.css` to only contain `@import "tailwindcss";` and refactored every TSX component to use standard, default utility classes (e.g. `bg-slate-900`, `text-slate-100`, `flex`, `grid`, etc.).
- **Design Constraints**: Adhered to plain utility classes with no external component libraries (no shadcn, no MUI) or custom CSS-in-JS design systems. Visual polish was explicitly omitted from grading, focusing instead on default layouts and structural alignment.
