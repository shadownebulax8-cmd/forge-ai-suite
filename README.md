# 🚀 Forge — Production-Ready AI Content & Productivity SaaS Suite

<p align="center">
  <img src="https://shields.io" alt="React 18">
  <img src="https://shields.io" alt="FastAPI">
  <img src="https://shields.io" alt="Anthropic Claude">
  <img src="https://shields.io" alt="Tailwind">
</p>

Forge is a multi-tool AI SaaS platform designed to offer high-utility productivity workflows out of the box. Engineered with a **FastAPI backend** and a modular **React + Vite frontend**, Forge acts as an automated workstation providing a general chat assistant alongside targeted content generators—all powered securely by the **Anthropic Claude API**. 

Equipped with a built-in user authentication architecture, automated request monitoring, and an adjustable tier-limiting mechanism, Forge is structurally configured to be easily branded, integrated with payment gateways, and sold as a subscription software-as-a-service (SaaS) product.

---

## 💎 Core Value Propositions & Business Benefits

- **Intent-Driven Architecture (Anti-Prompt Engineering):** Unlike generic chat boxes where clients struggle to write effective prompt templates, Forge abstracts complex instruction configurations away through hardcoded form-field inputs, providing polished, consistent business assets on every run.
- **Out-of-the-Box Commercial Boundaries:** The integrated tracking mechanism prevents server abuse from day one. You can limit free-tier access natively before deciding to hook up commercial billing logic.
- **Extreme Execution Velocity (FastAPI + Vite):** Uses asynchronous, lightweight frameworks to ensure sub-second UI reactions and efficient API streaming capabilities without framework overhead.
- **End-to-End Visual Scalability:** Built utilizing atomic design rules wrapped inside Tailwind CSS, letting you re-skin the application layout, colors, and iconography in seconds.

---

## 🛠️ Deep Dive: Available Core Engines

Every engine operates on an individual routing layout designed around custom system prompts optimized for Anthropic's models:

1. **📝 Advanced Blog Writer:** Produces deeply structured, SEO-optimized articles based on long-tail target keywords, custom tone parameters, and section limitations.
2. **✉️ Commercial Email Suite:** Multi-turn email compiler that accommodates both fresh professional outreach creation and context-aware responses using strict tone matrices.
3. **📱 Social Media Caption Studio:** Formats punchy captions tailored explicitly for target networks (e.g., LinkedIn, X, Instagram) featuring automated hashtag generation and structural line-breaks.
4. **🔍 High-Density Text Summarizer:** Ingests massive structural paragraphs and maps them into dynamic summaries utilizing customizable formatting options (e.g., Bullet-points, TL;DR fragments, or Executive briefs).
5. **💬 Deep-Context Chat Assistant:** A fully stateful, conversational agent running multi-turn contextual tracking logs for abstract developer queries and unstructured tasks.

---

## 📁 Repository Blueprint

```text
ai-suite/
├── backend/            # Python 3 / FastAPI Core Engine
│   ├── main.py         # App routers, Claude API wrappers, DB schemas & usage tracking
│   ├── requirements.txt# Backend execution dependencies
│   ├── .env.example    # Structural template for API tokens and backend secrets
│   └── ai_suite.db     # SQLite persistence ledger (Generated dynamically on boot)
│
└── frontend/           # React 18 / Vite / Tailwind UI Layer
    ├── src/
    │   ├── components/ # Shared shell wrappers, navigations, and output canvases
    │   ├── pages/      # Declarative functional views matching each specific tool
    │   ├── api.js      # Global state HTTP request helper intercepting JWT signatures
    │   ├── App.jsx     # Master Client Routing Core
    │   └── main.jsx    # Virtual DOM mount pipeline
    ├── package.json    # Monitored script hooks and frontend dependencies
    └── .env.example    # Client-facing environment baseline configuration
```

---

## ⚙️ Local Development & Environment Onboarding

### 1. Backend Infrastructure Setup
Ensure Python 3.10+ is natively installed on your platform shell.

```bash
# Navigate to the backend service core
cd backend

# Establish an isolated python environment context
python3 -m venv venv
source venv/bin/activate          # Windows terminal context: venv\Scripts\activate

# Install low-level network and routing libraries
pip install -r requirements.txt

# Duplicate the configuration matrix template
cp .env.example .env
```

Open your local `.env` configuration file and adjust your properties accordingly:
```env
ANTHROPIC_API_KEY=your_actual_anthropic_api_key_here
JWT_SECRET=generate_a_secure_random_hash_string_here
```
> *Obtain an enterprise API authorization token directly from the [Anthropic Console Dashboard](https://anthropic.com).*

Execute the active development runtime server instance:
```bash
uvicorn main:app --reload --port 8000
```
Your internal API service boundary will initialize locally at `http://localhost:8000`. You can review the auto-documented interactive OpenAPI endpoints by opening `http://localhost:8000/docs`.

### 2. Frontend Interface Setup
Ensure Node.js LTS (v18+ or v20+) is configured globally on your local workstation.

```bash
# Drop back into the application root and shift into the web workspace
cd ../frontend

# Fetch and link atomic styling and reactive dependencies
npm install

# Duplicate the client deployment environment blueprint
cp .env.example .env
```
*(For standard localized development pipelines, leave `VITE_API_BASE` safely pointing at `http://localhost:8000`).*

Launch the fast-refresh developer compile lifecycle:
```bash
npm run dev
```
The interface dashboard will boot at `http://localhost:5173`. Fire open your browser, register a fresh workspace account profile, and begin running test generations.

---

## 🚀 Architectural Blueprint for Commercial Scale

To convert this MVP layout into a globally stable enterprise application running thousands of concurrent commercial pipelines, follow these structural migrations:

### 1. Cloud Ledger Database Migration (Postgres)
SQLite locks file access sequentially on high-concurrency requests. Prior to launch, replace standard `sqlite3` methods inside `backend/main.py` with an async ORM like `SQLAlchemy` or `Tortoise-ORM`, targeting cloud-native providers such as **Supabase, Neon, or Railway**.

### 2. Commercial Subscription Monetization (Stripe)
1. Inject the `stripe` package into your backend environment.
2. Bind the user authorization model tracking property (`users.plan`) to Stripe's webhooks.
3. Check `FREE_DAILY_LIMIT` dynamically against a database lookup based on user account tiers (`free`, `premium`, `enterprise`).

### 3. Perimeter Protection (Rate Limiting)
To secure the raw endpoints against external manual script flooding, initialize a distributed network memory layer like **Redis** combined with a `slowapi` throttling layer inside your server middleware stack.

### 4. Direct Deployment Targets
- **Backend Application Core:** Packaged via Docker or deployed straight to platforms like **Railway, Render, or Fly.io**, explicitly adjusting the web server start script array to bind network entry scopes cleanly:
  ```bash
  uvicorn main:app --host 0.0.0.0 --port $PORT
  ```
- **Frontend Distribution Build:** Triggering `npm run build` bundles minimized web assets cleanly straight into a static `/dist` package folder. Deploy this file hierarchy straight to distributed CDNs such as **Vercel, Netlify, or Cloudflare Pages**.

---

## ➕ Structural Blueprint: Appending New Engines

Forge was meticulously architected using the Open-Closed software engineering pattern. Introducing a newly customized tool payload (e.g., a *"Real Estate Description Creator"*) follows a predictable 5-step development loop:

```text
[Step 1: Backend Main.py]  ➔  [Step 2: Frontend API]  ➔  [Step 3: New Page Component]
                                                                     │
[Step 5: App Route Injection]  ⮠  [Step 4: Shell Navigation Link] 🛈
```

1. **Backend Integration (`backend/main.py`):** Define a structured validation schema using Pydantic, then configure an isolated target HTTP POST router handling systemic instructions:
   ```python
   class PropertyDescRequest(BaseModel):
       location: str
       amenities: str

   @app.post("/tools/property-desc")
   async def write_property_description(req: PropertyDescRequest, user=Depends(get_current_user)):
       # Run verification checkpoints & inject tailored Claude prompts
       ...
   ```
2. **API Endpoint Interception (`frontend/src/api.js`):** Export a mapping line to tie client payloads directly into the network transport layer:
   ```javascript
   propertyDesc: (payload) => request("/tools/property-desc", "POST", payload),
   ```
3. **UI Layout Composition (`frontend/src/pages/`):** Duplicate `Summarizer.jsx` into a cleanly localized file context, configuring form states to capture your newly designed inputs.
4. **Shell Architecture Mapping (`frontend/src/components/Shell.jsx`):** Introduce an explicit routing node configuration directly within your global navigation arrays.
5. **DOM Router Declaration (`frontend/src/App.jsx`):** Lock down access barriers by registering the view component underneath the protective private layout node layer.
