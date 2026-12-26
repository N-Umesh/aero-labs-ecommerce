# Aero Labs — Cyber Obsidian E-Commerce

Full-stack MERN e-commerce application featuring a **Cyber Obsidian** dark-tech aesthetic, smooth **Framer Motion** micro-interactions, dynamic product staging, and a RESTful Node.js / Express / MongoDB backend.

## Tech Stack
- **Frontend:** React 18, Vite, React Router v6, Framer Motion, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, dotenv, CORS

## Color Palette (Cyber Obsidian — 60-30-10)
- **60% Primary Background:** `#0A0A0C` (Obsidian Void)
- **30% Surface / Cards:** `#141418` (Carbon Slate)
- **10% Accents:** `#00F0FF` (Electric Cyan) & `#7B2CBF` (Neon Violet)

## Quick Start

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update MONGO_URI in .env if needed
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies API calls to `http://localhost:5000`.
