# 📚 Node.js Core Concepts in ECO:ONE

This guide explains the Node.js concepts you'll learn through building ECO:ONE, phase by phase.

---

## 1️⃣ Phase 1: Event Loop & Server Startup

### **Location**: `server/src/index.js`

### **What Happens**
```javascript
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### **Concept: Event Loop**
Node.js is **single-threaded** but handles thousands of concurrent connections through the **event loop**.

```
┌─────────────────────────────────────┐
│        Node.js Event Loop           │
│                                     │
│  Phase 1: Timers (setTimeout)       │
│  Phase 2: I/O callbacks             │
│  Phase 3: setImmediate              │
│  Phase 4: Close callbacks           │
│                                     │
│  ↑ Continuously cycles ↓            │
└─────────────────────────────────────┘
```

When you call `app.listen(4000)`:
1. Server **registers** with the event loop
2. Event loop waits for incoming HTTP connections
3. When a request arrives, it's queued
4. Event loop processes it in the next cycle
5. Response is sent back
6. Loop continues waiting

### **Key Point**: Not blocked
```javascript
app.listen(4000);
console.log('Server is waiting for requests');
// Node doesn't block here - it keeps the event loop running
```

### **Graceful Shutdown**
```javascript
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
```

This waits for active connections to finish before exiting.

---

## 2️⃣ Phase 2: Async File I/O (fs/promises)

### **Location**: `server/src/repositories/json/adapter.js`

### **The Problem: Blocking vs Non-Blocking**

**❌ Blocking (Bad)**:
```javascript
// This freezes the entire server while reading the file!
const fs = require('fs');
const data = fs.readFileSync('terms.json', 'utf-8');
// Event loop can't process other requests while this waits
```

**✅ Non-Blocking (Good)**:
```javascript
import fs from 'fs/promises';

async function readJson(filename) {
  const data = await fs.readFile(filename, 'utf-8');
  return JSON.parse(data);
}

// Event loop can process other requests while this waits!
```

### **How It Works**

```
┌─────────────────────────────────────────┐
│  Timeline of Async File Read            │
├─────────────────────────────────────────┤
│                                         │
│ 1. fs.readFile() called                 │
│    ↓                                    │
│ 2. Request handed to OS's file system   │
│    ↓                                    │
│ 3. JavaScript continues executing       │ ← Other requests processed here!
│    (event loop doesn't block!)          │
│    ↓                                    │
│ 4. File read completes (OS callback)    │
│    ↓                                    │
│ 5. async function resumes               │
│    (in the next event loop cycle)       │
│    ↓                                    │
│ 6. Return to caller via Promise         │
│                                         │
└─────────────────────────────────────────┘
```

### **Promise Mechanics**

```javascript
// fs.readFile returns a Promise
const promise = fs.readFile('terms.json', 'utf-8');
// ↑ Promise is pending (file is being read)

// We wait for it with await
const content = await promise;
// ↑ Now we have the content (resolved)
```

### **Multiple Async Operations**

```javascript
// Sequential (one after another)
async function sequential() {
  const terms = await readJson('terms.json');      // Wait 100ms
  const records = await readJson('records.json');  // Wait 100ms
  // Total time: ~200ms
}

// Parallel (at the same time)
async function parallel() {
  const [terms, records] = await Promise.all([
    readJson('terms.json'),      // Start both...
    readJson('records.json')     // ...at once
  ]);
  // Total time: ~100ms (10x faster!)
}
```

---

## 3️⃣ Phase 3: Middleware Pipeline

### **Location**: `server/src/app.js`

### **Concept: Request → Middleware Chain → Response**

```
Incoming HTTP Request
        ↓
    CORS check
        ↓
    Parse JSON
        ↓
    Route matching
        ↓
    Controller execution
        ↓
    Response sent
        ↓
    (Error handler catches any problems)
```

### **Code**
```javascript
app.use(cors());              // Middleware 1
app.use(express.json());      // Middleware 2
app.use('/api/terms', routes);// Middleware 3
app.use(errorHandler);        // Middleware 4 (error catcher)
```

### **How Middleware Works**

Each middleware is a function:
```javascript
function myMiddleware(req, res, next) {
  // 1. Can read/modify request
  console.log(req.method, req.path);
  
  // 2. Can modify response
  res.locals.user = 'admin';
  
  // 3. Either send response...
  res.json({ ... });
  
  // ...OR pass control to next middleware
  next();
}
```

### **Execution Order Matters**

```javascript
app.use(cors());                      // ← Must be first
app.use(express.json());              // ← Must be before routes
app.use('/api/terms', termsRoutes);   // ← Routes
app.use((req, res) => {               // ← 404 handler
  res.status(404).json({ error: 'not found' });
});
app.use(errorHandler);                // ← MUST be last (4 parameters)
```

**Why?** Express processes in registration order. If routes come before JSON parser, request body won't be parsed.

---

## 4️⃣ Phase 4: Request/Response Objects

### **Location**: `server/src/controllers/*.js`

### **Request Object (req)**

```javascript
export async function getTermById(req, res) {
  // URL parameters: GET /api/terms/term_001
  const id = req.params.id;  // "term_001"
  
  // Query string: GET /api/terms?sort=name&limit=10
  const sort = req.query.sort;    // "name"
  const limit = req.query.limit;  // "10"
  
  // Request body: POST /api/evaluate
  const { termId, userAnswer } = req.body;
  
  // Request headers
  const contentType = req.headers['content-type'];
  
  // Request metadata
  console.log(req.method);        // "GET", "POST", etc.
  console.log(req.path);          // "/api/terms/term_001"
  console.log(req.ip);            // Client IP address
}
```

### **Response Object (res)**

```javascript
// Send JSON
res.json({ success: true, data: [...] });

// Set status code
res.status(201).json({ ... });  // 201 = Created

// Send HTML
res.send('<h1>Hello</h1>');

// Redirect
res.redirect('/api/terms');

// Send file
res.sendFile('/path/to/file.pdf');

// Set headers
res.set('X-Custom-Header', 'value');
res.set({
  'Content-Type': 'application/json',
  'X-API-Version': '1.0'
});
```

### **HTTP Status Codes**

```
2xx = Success
  200 OK           (GET, PUT successful)
  201 Created      (POST successful)
  204 No Content   (DELETE successful)

3xx = Redirect
  301 Moved Permanently
  302 Found (temporary redirect)

4xx = Client Error
  400 Bad Request       (invalid input)
  401 Unauthorized      (auth required)
  403 Forbidden         (auth failed)
  404 Not Found         (resource doesn't exist)

5xx = Server Error
  500 Internal Server Error
  502 Bad Gateway
  503 Service Unavailable
  504 Gateway Timeout
```

### **Request/Response Cycle**

```javascript
app.get('/api/terms/random', async (req, res) => {
  // 1. Receive request
  // (req = HTTP request object)
  
  // 2. Do work
  const term = await termRepository.findRandom();
  
  // 3. Validate (maybe throw error)
  if (!term) {
    const err = new Error('No terms found');
    err.code = 'TERM_NOT_FOUND';
    err.status = 404;
    throw err;  // Error middleware catches this
  }
  
  // 4. Send response
  res.json({
    success: true,
    data: term
  });
  // Response sent! Cycle complete
});
```

---

## 5️⃣ Phase 5: Error Handling

### **Location**: `server/src/middlewares/errorHandler.js`, `asyncWrap.js`

### **The Problem: Unhandled Promise Rejections**

```javascript
// ❌ This crashes the server if promise rejects!
app.get('/api/terms/random', async (req, res) => {
  const term = await someOperationThatThrows();
  // If this throws, Express doesn't catch it
  // Server dies!
});

// ✅ Wrap with asyncWrap to catch
app.get('/api/terms/random', asyncWrap(async (req, res) => {
  const term = await someOperationThatThrows();
  // asyncWrap catches the rejection and calls next(error)
  // Error handler responds to client
}));
```

### **How asyncWrap Works**

```javascript
function asyncWrap(fn) {
  return (req, res, next) => {
    // Convert promise to manual catch
    Promise.resolve(fn(req, res, next))
      .catch(next);  // Pass error to error handler
  };
}

// Before: Promise rejection crashes server
// After: Promise rejection → error handler → client response
```

### **Error Handler Signature (MUST be 4 parameters)**

```javascript
// ❌ This won't work (Express doesn't identify it)
function errorHandler(err, req, res) { }

// ✅ This works (4 parameters = error handler)
function errorHandler(err, req, res, next) {
  res.status(500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message
    }
  });
}
```

**Why?** Express uses **parameter count** to identify middleware type:
- 3 parameters → regular middleware
- 4 parameters → error middleware

### **Error Flow**

```
1. Controller throws error
         ↓
2. asyncWrap catches rejection
         ↓
3. Calls next(error)
         ↓
4. Express routes to error handler
   (skips regular middleware)
         ↓
5. Error handler sends JSON response
```

---

## 6️⃣ Phase 6: Fetch & External APIs

### **Location**: `client/src/api/client.js`

### **Fetch API (Browser Built-in)**

```javascript
// Fetch is like a browser's HTTP client
const response = await fetch('http://localhost:4000/api/terms/random', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
});

// Response is like Express's req object from the browser's POV
const json = await response.json();
console.log(json.data);
```

### **Common Patterns**

```javascript
// GET request
const data = await fetch('/api/terms/random').then(r => r.json());

// POST request
const result = await fetch('/api/evaluate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ termId: 'term_001', userAnswer: '...' })
}).then(r => r.json());

// Error handling
try {
  const data = await fetch('/api/terms/random').then(r => r.json());
  if (!r.ok) throw new Error('Request failed');
} catch (err) {
  console.error('Network error:', err.message);
}
```

### **CORS (Cross-Origin Resource Sharing)**

**Problem**: Browser blocks requests to different domains
```
Frontend: http://localhost:5173
Backend: http://localhost:4000
        ↑ Different ports = different origins
        = CORS error!
```

**Solution**: Server adds CORS headers

```javascript
// Backend (Express)
import cors from 'cors';
app.use(cors({ origin: 'http://localhost:5173' }));

// Now browser allows frontend ↔ backend communication
```

---

## 7️⃣ Phase 7: Repository Pattern

### **Location**: `server/src/repositories/`

### **The Goal: Swap Storage Without Changing Code**

```
          Controller
              ↓
              ↑↓
          Repository (interface)
          / (functions: findRandom, findById, create)
         /
        /──→ JSON implementation
        \
         \──→ MySQL implementation (Phase 9)
```

### **Current (JSON)**

```javascript
// repositories/json/termRepository.js
export async function findRandom() {
  const terms = await readJson('terms.json');
  return terms[Math.floor(Math.random() * terms.length)];
}
```

### **Future (MySQL)**

```javascript
// repositories/mysql/termRepository.js
export async function findRandom() {
  const connection = await pool.getConnection();
  const [rows] = await connection.query('SELECT * FROM terms ORDER BY RAND() LIMIT 1');
  return rows[0];
}
```

### **Controller Stays the Same**

```javascript
// Controllers don't need to change!
import * as termRepository from '../repositories/termRepository.js';

export async function getRandomTerm(req, res) {
  const term = await termRepository.findRandom();  // Works with both!
  res.json({ success: true, data: term });
}
```

### **Why This Matters**

- **Testability**: Swap real database for mock in tests
- **Flexibility**: Try different databases without rewriting business logic
- **Maintainability**: Changes to storage affect only one layer

---

## 8️⃣ Environment Variables & Secrets

### **Location**: `server/src/config/env.js`

### **The Problem**

```javascript
// ❌ BAD: Hardcoding secrets
const GEMINI_API_KEY = 'AIzaSy_abc123xyz...';
app.listen(8080);

// If you commit this, everyone sees your secret key!
// Anyone with the repo can abuse your API!
```

### **The Solution: .env Files**

```
# .env (gitignored - never committed)
PORT=4000
GEMINI_API_KEY=AIzaSy_abc123xyz...
NODE_ENV=development
```

```javascript
// .env.example (committed - shows required variables)
PORT=4000
GEMINI_API_KEY=your_key_here
NODE_ENV=development
```

```javascript
// Load with dotenv
import dotenv from 'dotenv';
dotenv.config();  // Reads .env into process.env

const PORT = process.env.PORT;
const API_KEY = process.env.GEMINI_API_KEY;
```

### **Validation at Startup**

```javascript
const required = ['GEMINI_API_KEY', 'PORT'];
const missing = required.filter(key => !process.env[key]);

if (missing.length > 0) {
  throw new Error(`Missing: ${missing.join(', ')}`);
  // Server won't start until variables are set
}
```

### **Frontend is Different**

```javascript
// Frontend environment variables are embedded in the build!
// Don't put secrets here!

// ✅ Safe
VITE_API_BASE_URL=http://localhost:4000/api

// ❌ Never do this
VITE_GEMINI_API_KEY=AIzaSy_...  // Will be in dist/!
```

---

## 🎯 Putting It All Together

### **Request Flow**

```
1. Browser sends HTTP request to http://localhost:4000/api/terms/random
   
2. OS delivers to Node.js event loop
   
3. Express middleware chain processes:
   - CORS: Adds Access-Control headers
   - JSON: Parses body (if POST)
   - Routing: Matches /api/terms/random
   
4. Route calls controller wrapped in asyncWrap:
   
   asyncWrap(async (req, res) => {
     const term = await termRepository.findRandom();
     // ↑ Async file read (non-blocking)
     // Event loop can handle other requests here
     res.json({ success: true, data: term });
   })
   
5. If error occurs:
   - asyncWrap catches it
   - Passes to errorHandler middleware
   - Sends error response to client
   
6. Response sent back to browser
   
7. Event loop continues waiting for next request
```

---

## 📖 Summary Table

| Concept | Where | Purpose |
|---------|-------|---------|
| Event Loop | Node core | Handles concurrent requests |
| fs/promises | Repositories | Non-blocking file I/O |
| Middleware | app.js | Request processing pipeline |
| Controllers | controllers/ | HTTP request/response |
| asyncWrap | middlewares/ | Catch promise rejections |
| Error Handler | middlewares/ | Centralized error response |
| env.js | config/ | Secrets management |
| Repository | repositories/ | Swap storage implementations |

---

## 🎓 Learn More

- **Event Loop Visualization**: https://loupe.tools/
- **Understanding Promises**: https://javascript.info/promise-basics
- **Express Guide**: https://expressjs.com/en/guide/routing.html
- **Node.js fs/promises**: https://nodejs.org/api/fs.html#fs_promises_api
