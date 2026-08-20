# AI Knowledge Inbox

A minimal single-user app for saving notes/URLs and asking questions over them
via a simple RAG pipeline. Node/Express backend, React (Vite) frontend, SQLite
storage.

## Stack

- **Backend**: Node.js + Express, SQLite (`better-sqlite3`), Zod validation, `pino` structured logging.
- **Frontend**: React + Vite, Tailwind CSS.
- **AI**: Gemini API (embeddings + answer generation) — free API key, no billing setup required.

## Running locally

Requires Node.js 18+.

### 1. Get a free Gemini API key

1. Go to **https://aistudio.google.com/apikey**.
2. Sign in with any Google account.
3. Click **Create API key** (choose "Create API key in new project" if asked).
4. Copy the key.

### 2. Backend

```bash
cd ai-knowledge-inbox/backend
npm install
cp .env.example .env
```

Edit `.env` and set `GEMINI_API_KEY=` to the key from step 1, then:

```bash
npm start
```

Runs on `http://localhost:4000`. `GET /health` should return `{"status":"ok"}`.

### 3. Frontend

```bash
cd ai-knowledge-inbox/frontend
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5173` and talks to the backend at
`VITE_API_BASE_URL` (defaults to `http://localhost:4000`).

Open the frontend, add a couple of notes or URLs, then ask a question about
them.

## API

| Method | Path      | Body                              | Description                                   |
|--------|-----------|------------------------------------|------------------------------------------------|
| POST   | `/ingest` | `{type:"note", content}` or `{type:"url", url}` | Save a note or fetch+save a URL's content, chunk it, embed it. |
| GET    | `/items`  | —                                   | List all saved items (metadata + raw content). |
| POST   | `/query`  | `{question}`                       | Retrieve relevant chunks, generate an answer, return it with cited sources. |

All endpoints return errors as `{"error": {"message": "...", "details"?: ...}}` with an appropriate HTTP status (400 for invalid input, 404 for unknown routes, 502 for upstream AI provider failures, 500 for anything unexpected).

## Design decisions & tradeoffs

### Chunking

Fixed-size character chunking (default 800 chars, 120 overlap), snapped to
the nearest sentence boundary when one falls in a reasonable window. This is
intentionally simple: no token-aware splitting, no semantic/paragraph-aware
chunker. It's predictable, cheap, and good enough at the size of content this
app targets (short notes, single articles).

**Tradeoff**: token-based chunking (tied to the embedding/LLM model's actual
tokenizer) would pack context more efficiently and avoid mid-word/mid-token
splits. A production version would likely chunk by paragraph first and fall
back to fixed-size splitting only for long paragraphs.

### Vector storage

Embeddings are stored as JSON-encoded arrays in a SQLite `chunks` table.
Retrieval loads every chunk's embedding into memory and does brute-force
cosine similarity — no index, no approximate nearest neighbor.

**Why**: at single-user, low-hundreds-of-items scale, brute-force is simpler
than standing up a vector database and is fast enough (sub-millisecond for a
few thousand chunks).

**What breaks at scale**: linear scan becomes the bottleneck once you have
tens of thousands of chunks or multiple concurrent users. The fix is a real
vector index — `pgvector` (if already on Postgres), SQLite's `vec0`
extension, or a dedicated store (Pinecone, Qdrant, Weaviate) with HNSW/IVF
indexing. Multi-tenant support would also require partitioning/filtering by
user before the similarity search, not after.

### Embeddings & generation: Gemini

Embeddings (`gemini-embedding-001`) and answer generation
(`gemini-flash-latest`) both go through Google's Gemini API, called directly
via `fetch` (no extra SDK dependency). Model names use "-latest"/stable
aliases rather than a pinned dated snapshot, since Google periodically
retires older model names.

**Why Gemini over OpenAI**: functionally equivalent for this task (real
embeddings + grounded chat completion), but Gemini issues free API keys with
no billing setup, which OpenAI does not.

**Tradeoff**: this couples ingestion and querying to an external network
call and an external rate limit — if Gemini is down or rate-limited,
`/ingest` and `/query` fail with a `502` rather than degrading gracefully.

**Production change**: at higher volume, a local embedding model (e.g. via
`sentence-transformers`/`onnxruntime`) would remove the embedding step's
dependency on an external API and its rate limits, while still calling out
to a hosted LLM for generation.

### URL ingestion

Server-side `fetch` + `jsdom`, with `<script>/<style>/<nav>/<footer>/<header>`
stripped before extracting `body.textContent`. No headless browser, so
JS-rendered pages and paywalled content won't extract cleanly.

**Production change**: a proper readability extractor (e.g. Mozilla's
`readability`) would produce cleaner article text; a headless browser
(Playwright) would handle JS-rendered pages, at real infra cost.

### What was intentionally left out

- **Auth**: explicitly out of scope per the assignment; single-user only.
- **Streaming responses**: answers are returned as a single JSON payload, not
  streamed token-by-token. Simpler client code; production chat UX would
  likely want SSE/streaming for perceived latency.
- **Rate limiting / queuing for ingestion**: URL fetch + embedding happens
  synchronously in the request. Fine for single-user, low-volume use; a
  production version would move ingestion to a background job/queue so large
  pages don't block the request thread and so retries are possible on
  transient failures.
- **Delete/edit items**: not required by the spec; only create + list + query.

### Code organization

Backend follows a layered structure to keep files small and single-purpose:

```
routes/       → HTTP method + path wiring only
controllers/  → request/response glue, no business logic
services/     → business logic (chunking, embedding, retrieval, LLM calls, URL fetch)
db/           → SQLite schema + repository functions (only place that touches SQL)
schemas/      → Zod input validation
middleware/   → cross-cutting concerns (validation, error handling)
```

Frontend mirrors this with `api/` (HTTP client), `hooks/` (data-fetching +
mutation state), and `components/` (presentation only, no fetch calls).

### Debuggability

- Structured JSON request/error logs via `pino`/`pino-http`, including a
  request ID per request.
- A single `AppError` class carries an HTTP status code and optional details
  through to a centralized error-handling middleware, so every error path
  produces a consistent `{error: {message, details?}}` shape and the right
  status code (400 validation, 404 route, 502 upstream AI failure, 500
  unexpected).
