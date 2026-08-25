# ECO:ONE Architecture & Development Guide

## 📚 Overview

ECO:ONE is a **full-stack learning application** split into:
- **Backend**: Node.js + Express (REST API)
- **Frontend**: React + Vite (Web UI)
- **Data**: JSON files (MVP) → MySQL (Phase 9)

---

## 🏗️ Project Structure

```
eco-one/
├── server/                      # Node.js + Express Backend
│   ├── src/
│   │   ├── index.js            # Entry point: starts HTTP server
│   │   ├── app.js              # Express app: middleware + routes
│   │   ├── routes/             # URL → controller mapping
│   │   ├── controllers/        # HTTP request/response handling
│   │   ├── services/           # Business logic (future)
│   │   ├── repositories/       # Data access abstraction
│   │   ├── middlewares/        # asyncWrap, errorHandler
│   │   ├── config/             # env.js: load & validate env vars
│   │   └── data/               # JSON storage (terms.json, records.json)
│   ├── package.json
│   ├── .env                    # Local config (gitignored)
│   └── .env.example            # Template for team
│
├── client/                      # React + Vite Frontend
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Root component
│   │   ├── api/                # Fetch wrapper (NO Gemini key!)
│   │   ├── pages/              # Page components (LearnPage)
│   │   ├── components/         # Reusable UI components
│   │   └── styles/             # theme.css: design tokens
│   ├── package.json
│   ├── vite.config.js
│   ├── .env                    # Local config
│   └── .env.example            # Template
│
├── .gitignore
└── ARCHITECTURE.md             # This file
```

---

## 🌐 API Endpoints (Phase 1)

### Health Check
```http
GET /api/health
Response: { success: true, data: { status: "OK", timestamp, environment } }
```

### Get Random Term
```http
GET /api/terms/random
Response: { success: true, data: { id, term, category, difficulty } }
```

### Get Specific Term
```http
GET /api/terms/:id
Response: { success: true, data: { id, term, definition, category, difficulty, coreKeywords } }
```

### Get All Terms
```http
GET /api/terms
Response: { success: true, data: [...] }
```

---

## 🎯 Node.js Concepts in Each Layer

### **1. Entry Point (`src/index.js`)**
- **Concept**: Event Loop & Server Startup
- `app.listen(PORT)` registers server with Node's event loop
- Process initialization point - this is where Node begins
- Handles SIGTERM for graceful shutdown

### **2. Middleware Pipeline (`src/app.js`)**
- **Concepts**: Middleware Chain, Request/Response Cycle
- Express processes requests through middleware **in order**
- `app.use(cors())` → `app.use(json())` → routes → 404 handler → error handler
- Each middleware can modify req/res or call `next()` to continue

### **3. Routes (`src/routes/*.js`)**
- **Concepts**: URL Routing, HTTP Methods
- Express Router maps URLs to controller functions
- `router.get('/terms/random', asyncWrap(controller.getRandomTerm))`
- Routes are modular - each feature has its own router file

### **4. Controllers (`src/controllers/*.js`)**
- **Concepts**: Request/Response Objects, HTTP Status Codes
- `req` contains method, params, query, body, headers
- `res.json()` serializes data and sends HTTP response
- Controllers handle HTTP layer only - no database logic here

### **5. Repositories (`src/repositories/`)**
- **Concepts**: Async I/O, File System Operations, Abstraction Patterns
- `fs/promises` for non-blocking file I/O (doesn't block event loop)
- `async/await` makes Promise chains readable
- **Repository Pattern**: Swap JSON ↔ MySQL without changing controllers

### **6. Error Handling (`src/middlewares/errorHandler.js`)**
- **Concepts**: Error Middleware, Promise Rejection Handling
- Error handler has **4 parameters** → Express identifies it as error middleware
- `asyncWrap()` catches promise rejections and passes to error handler
- Without this, unhandled rejections crash the server

### **7. Configuration (`src/config/env.js`)**
- **Concepts**: Environment Variables, dotenv, Process Environment
- `dotenv.config()` loads `.env` into `process.env`
- Validates required variables at startup
- Separates secrets from code

---

## 🚀 Quick Start

### **Prerequisites**
- Node.js 18+ (`node --version`)
- npm 9+ (`npm --version`)

### **Server Setup**

```bash
cd server
npm install              # Install dependencies
# Edit .env with your settings
npm run dev              # Start in watch mode (auto-reload)
# or
npm start                # Start once
```

**What happens:**
1. `src/index.js` is executed
2. Loads env vars via `.env`
3. Creates Express app (middleware pipeline)
4. Listens on port 4000
5. Ready to accept HTTP requests

### **Frontend Setup**

```bash
cd client
npm install
VITE_API_BASE_URL=http://localhost:4000/api npm run dev
```

**Browser opens** → `http://localhost:5173`

---

## 🔐 Security: Environment Variables

### **Server (.env)**
```
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
USE_MYSQL=false
# GEMINI_API_KEY will be added in Phase 3
```

**Why separate .env and .env.example?**
- `.env`: Never commit (gitignored) - contains local secrets
- `.env.example`: Commit to repo - shows required variables

### **Frontend (.env)**
```
VITE_API_BASE_URL=http://localhost:4000/api
```

**⚠️ CRITICAL**: Frontend environment variables with `VITE_` prefix are **embedded in the build**.
- ✅ Safe: `VITE_API_BASE_URL` (it's the backend address, not a secret)
- ❌ Dangerous: Putting `GEMINI_API_KEY` here (it would be in `dist/` which is public)

**Check before deploying**: `grep -r "GEMINI" dist/` should return nothing.

---

## 📝 Data Model (JSON)

### **terms.json**
```json
[
  {
    "id": "term_001",
    "term": "인플레이션",
    "definition": "화폐 가치가 하락하여 물가가 지속 상승하는 현상",
    "coreKeywords": ["물가 상승", "화폐 가치 하락", "지속적"],
    "category": "거시경제",
    "difficulty": "easy"
  }
]
```

### **records.json** (populated during Phase 4)
```json
[
  {
    "id": "rec_1724588401234",
    "termId": "term_001",
    "term": "인플레이션",
    "userAnswer": "돈의 가치가 떨어져서 물건값이 오르는 것",
    "score": 85,
    "isCorrectConcept": true,
    "feedback": "핵심 개념을 잘 짚었습니다.",
    "missingKeywords": ["지속적"],
    "createdAt": "2026-08-25T10:22:50.034Z"
  }
]
```

---

## 🛠️ Common Tasks

### **Add a New API Endpoint**

1. **Create controller** (`src/controllers/example.controller.js`):
```javascript
export async function myHandler(req, res) {
  const result = await someRepository.find();
  res.json({ success: true, data: result });
}
```

2. **Create route** (`src/routes/example.routes.js`):
```javascript
import asyncWrap from '../middlewares/asyncWrap.js';
import * as controller from '../controllers/example.controller.js';

const router = express.Router();
router.post('/action', asyncWrap(controller.myHandler));
export default router;
```

3. **Register in `app.js`**:
```javascript
import exampleRoutes from './routes/example.routes.js';
app.use('/api/example', exampleRoutes);
```

4. **Update frontend** (`client/src/api/client.js`):
```javascript
myAction: (params) => request('/example/action', { 
  method: 'POST', 
  body: JSON.stringify(params) 
})
```

### **Test an Endpoint**

```bash
# From command line
curl http://localhost:4000/api/terms/random

# From frontend
const term = await api.getRandomTerm();
console.log(term);
```

### **Add a New Data File**

1. Create `server/src/data/mynewdata.json`
2. Create repository: `server/src/repositories/json/myRepository.js`
3. Use in controller: `const data = await myRepository.find();`

---

## 🔄 Development Workflow

1. **Backend changes**: Restart `npm run dev` (auto-reload enabled)
2. **Frontend changes**: Auto-reloads via HMR (Hot Module Replacement)
3. **Both running**: Open browser to `http://localhost:5173`

---

## 📊 Phase Progression

| Phase | Focus | Node.js Concept |
|-------|-------|-----------------|
| 1 | Server skeleton + health check | Event loop, app.listen() |
| 2 | JSON storage + terms API | fs/promises, async/await |
| 3 | Gemini integration | fetch, AbortController, timeouts |
| 4 | Evaluation API | Promise chains, error propagation |
| 5 | Error middleware | Middleware pipeline, 4-arg error handlers |
| 6 | React frontend | CORS, fetch, API communication |
| 7 | Records API | File I/O patterns |
| 8 | Design system | (Frontend only) |
| 9 | MySQL migration | Connection pools, query abstraction |

---

## 🧪 Testing Endpoints

### **All Terms**
```bash
curl http://localhost:4000/api/terms
```

### **Random Term**
```bash
curl http://localhost:4000/api/terms/random
```

### **Specific Term**
```bash
curl http://localhost:4000/api/terms/term_001
```

### **Health Check**
```bash
curl http://localhost:4000/api/health
```

---

## 🚨 Troubleshooting

### **Port 4000 already in use**
```bash
# Windows PowerShell
Get-Process node | Stop-Process -Force

# or use different port
PORT=5000 npm start
```

### **Fetch fails: CORS error**
- ✅ Server has `cors()` middleware
- ✅ Frontend uses correct `VITE_API_BASE_URL`
- Check that `CORS_ORIGIN` in server `.env` matches frontend origin

### **404 on API call**
- Check route path matches in `routes/*.js` and frontend `api/client.js`
- Ensure router is registered in `app.js`: `app.use('/api/terms', termsRoutes);`

### **Env variables not loading**
- Check `.env` file exists in correct directory
- Restart server after editing `.env`
- Use `console.log(process.env.PORT)` to verify

---

## 📚 Further Reading

- [Express Middleware Guide](https://expressjs.com/en/guide/using-middleware.html)
- [Node.js fs/promises](https://nodejs.org/api/fs.html#fs_promises_api)
- [Repository Pattern](https://www.freecodecamp.org/news/design-patterns-explained-repository-pattern-5d6e30424944/)
- [CORS in Express](https://expressjs.com/en/resources/middleware/cors.html)
