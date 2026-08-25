# 🚀 ECO:ONE Quick Start Guide

## One-Command Startup

### **Terminal 1: Start Backend**
```bash
cd server
npm install  # First time only
npm run dev
```

Expected output:
```
╔════════════════════════════════════════╗
║          ECO:ONE Server Started        ║
╠════════════════════════════════════════╣
║ URL: http://localhost:4000
║ Environment: development
║ Database: JSON (MVP)
╚════════════════════════════════════════╝
```

### **Terminal 2: Start Frontend**
```bash
cd client
npm install  # First time only
npm run dev
```

Expected output:
```
  VITE v... ready in ... ms
  Local:  http://localhost:5173/
```

---

## ✅ Verify Setup

### **In Browser** (http://localhost:5173)
- [x] You should see "ECO:ONE" heading
- [x] Click "새 용어 받기" (New Term) button
- [x] See a random economic term
- [x] Click "다음 용어 →" (Next Term) to get another

### **Test Backend APIs**

**Health Check:**
```bash
curl http://localhost:4000/api/health
```

Response:
```json
{
  "success": true,
  "data": {
    "status": "OK",
    "timestamp": "2026-08-25T10:22:50.034Z",
    "environment": "development"
  }
}
```

**Random Term:**
```bash
curl http://localhost:4000/api/terms/random
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "term_001",
    "term": "인플레이션",
    "category": "거시경제",
    "difficulty": "easy"
  }
}
```

**All Terms:**
```bash
curl http://localhost:4000/api/terms
```

---

## 📁 Key Files to Know

### **Backend**
- `server/src/index.js` - Server entry point
- `server/src/app.js` - Middleware setup
- `server/src/routes/` - URL routing
- `server/src/controllers/` - HTTP handlers
- `server/src/repositories/` - Data access
- `server/src/data/terms.json` - Term database

### **Frontend**
- `client/src/main.jsx` - React entry point
- `client/src/App.jsx` - Root component
- `client/src/pages/LearnPage.jsx` - Main page logic
- `client/src/api/client.js` - Backend communication
- `client/src/styles/theme.css` - Design system

### **Config**
- `server/.env` - Backend config (gitignored)
- `client/.env` - Frontend config (gitignored)
- `.gitignore` - Files to not commit

---

## 🔧 Troubleshooting

### **Backend won't start: "Port 4000 already in use"**
```bash
# Windows PowerShell
Get-Process node | Stop-Process -Force

# Or use a different port
PORT=5000 npm run dev
```

### **Frontend can't reach backend**
1. Make sure backend is running on `http://localhost:4000`
2. Check `client/.env` has `VITE_API_BASE_URL=http://localhost:4000/api`
3. Restart frontend dev server after changing `.env`

### **"Cannot find module" errors**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 🎯 Next Steps

1. **✅ Current Phase**: GET endpoints for terms
2. **Phase 2**: Add Gemini AI integration for explanations
3. **Phase 3**: User answer evaluation
4. **Phase 4**: Learning records storage
5. **Phase 5**: MySQL database migration

---

## 💡 Tips

- **Auto-reload enabled**: Edit code → browser/server reloads automatically
- **No authentication yet**: MVP is single-user (all users share learning records)
- **API responses**: All responses follow `{ success: true/false, data: {...}, error: {...} }` format
- **No Gemini key in frontend**: API key stays on backend only

---

## 📞 Common Commands

```bash
# Start with file watching (auto-reload)
npm run dev

# Start without watching
npm start

# Install dependencies
npm install

# Check Node/npm versions
node --version
npm --version
```

---

## 🎨 Design System

Open `client/src/styles/theme.css` to see:
- Color tokens: Dark backgrounds + Mint accents
- Spacing scale: `--space-sm` to `--space-xl`
- Typography: Font sizes, weights, line heights
- Shadows & border radius

---

Enjoy building! 🚀
