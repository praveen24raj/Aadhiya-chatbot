# Aadhiya — Elegant Conversational Companion

Aadhiya is a beautifully crafted, highly intelligent full-stack conversational companion with a focus on deep analytical clarity, fluid multi-persona interactions, and an impeccable, minimalist user interface. Inspired by modern AI architectures, Aadhiya bridges raw intelligence and elegant aesthetic pairings to deliver highly professional responses, step-by-step reasoning proofs, and responsive code blocks.

---

## Key Features

- **Adaptive Personas**: Dynamic thinking profiles that shift Aadhiya’s focus across several fields:
  - **General**: Dynamic helper matching balanced conversational reasoning.
  - **Creative**: Multi-modal writer centering rich storytelling and immersive analogies.
  - **Developer**: Rigorous technical companion with syntax-highlighted code blocks, quick-copy capabilities, and optimal design patterns.
  - **Academic**: Authoritative proof handler and literature review synthesizer.
- **Multitier Engine Switching**: Seamless on-the-fly toggling between the **Standard** (high performance) and **Pro** (complex reasoning) computation models.
- **Robust Caching & Offline History Persistence**: Built-in instant-save logs and local search indexes to securely store conversation threads right in your browser.
- **Bento Core Navigation Layout**: Collapsible custom sidebars, responsive typography, and beautiful sliding interface panels.
- **Intelligent Fault Tolerance**: Embedded multi-layer resilience routes queries to stable fallback paths if main nodes experience peak volume load.

---

## Core Technologies

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS (v4), Motion (React animations)
- **Backend**: Node.js, Express, Google GenAI SDK
- **Data Rendering**: React Markdown

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [NPM](https://www.npmjs.com/) or Yarn package manager

### Initialization

1. Clone the project to your local directory:
   ```bash
   git clone https://github.com/praveen24raj/aadhiya-chatbot
   cd aadhiya
   ```

2. Install dependency modules:
   ```bash
   npm install
   ```

3. Configure your API credentials:
   Clone `.env.example` as `.env` at your root directory & add your secret key:
   ```bash
   cp .env.example .env
   ```
   Modify `.env`:
   ```env
   GEMINI_API_KEY="YOUR_ACTUAL_API_KEY_HERE"
   ```

4. Boot the development platform:
   ```bash
   npm run dev
   ```

5. Access the user interface:
   Open [http://localhost:3000](http://localhost:3000) on your favorite browser.

---

## Scripts

The following commands are configured inside `package.json`:

- `npm run dev` - Fires up the tsx compilation and launches the Express server with Vite middle-layer hot module rendering.
- `npm run build` - Bundle and compile the client-side files to `/dist` and compile the backend `server.ts` into a stable standalone executable at `/dist/server.cjs`.
- `npm run start` - Boots the standalone node server utilizing the pre-compiled production build.

---

## License

This project is licensed under the MIT License
