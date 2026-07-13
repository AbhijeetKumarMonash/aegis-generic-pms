# Aegis PMS — Ultimate Patient Management System

Aegis PMS is a modern, state-of-the-art, **infinitely extensible** Patient Management System designed for healthcare applications. It is built using **Domain-Driven Design (DDD)** and a **Schema-Driven UI** framework, allowing you to absorb new medical records, pathology panels, and custom patient fields on the fly without structural code changes.

## Tech Stack
* **Framework:** Vue 3 (Composition API, `<script setup>`)
* **Build Tool:** Vite
* **Styling:** Tailwind CSS v4 (native build, high-performance)
* **Language:** TypeScript (Strict mode enabled)
* **State Management:** Pinia
* **Routing:** Vue Router
* **Icons:** Lucide Vue

---

## Architectural Directives

1. **Domain-Driven Structure:** Files are isolated by feature domain inside `src/domains/` (e.g. `patients`, `clinical`, `appointments`, `billing`), containing their own components, stores, and types. This prevents spaghetti code and ensures seamless vertical scaling.
2. **Infinite Extensibility (The "Any Record" Protocol):** Utilizing the schema-driven `DynamicFormBuilder` and `DynamicRecordViewer` components, new clinical diagnostic forms or record schemas can be defined as JSON schemas and rendered instantly.
3. **Strict TypeScript Generics:** Base interfaces define a flexible `metadata: Record<string, any>` bag for fallback data fields, safeguarding the frontend from validation crashes on custom data payloads.
4. **Agentic AI Hooks:** Composable endpoints like `useClinicalAgent` are isolated to connect seamlessly with autonomous LLM workflows, supporting automated history summaries and unstructured text/dictation parsing.

---

## How to Post on GitHub

Follow these steps to initialize your repository and publish your PMS codebase to GitHub:

### 1. Initialize Git in the Project Folder
Open your terminal inside the project directory (`C:\Users\Abhijeet\.gemini\antigravity\scratch\patient-management-system`) and run:
```bash
git init
git add .
git commit -m "feat: initial scaffold of Aegis PMS with infinite extensibility"
```

### 2. Create a Repository on GitHub
1. Go to [github.com](https://github.com) and click **New** to create a repository.
2. Enter your repository name (e.g. `aegis-patient-management-system`).
3. Leave "Initialize this repository with a README" **unchecked** (we already have one).
4. Click **Create repository**.

### 3. Link Remote & Push
Copy the commands from the GitHub instruction screen or run:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/aegis-patient-management-system.git
git push -u origin main
```
*(Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username).*

---

## How to Host Your Web App

Aegis PMS is a Single Page Application (SPA). You can host it for free in minutes on the following platforms:

### Option A: Netlify (Recommended - Simplest)
1. Register/Login on [Netlify](https://www.netlify.com).
2. Click **Add new site** -> **Import an existing project** (connect your GitHub repository).
3. Set configuration settings:
   * **Build command:** `npm run build`
   * **Publish directory:** `dist`
4. Click **Deploy site**.
5. *Tip:* Create a file named `public/_redirects` containing `/* /index.html 200` to support Vue Router routing on reload.

### Option B: Vercel
1. Register/Login on [Vercel](https://vercel.com).
2. Click **Add New...** -> **Project** and import your GitHub repository.
3. Vercel will automatically detect Vite + Vue.
4. Click **Deploy**.

### Option C: GitHub Pages
1. Install the GitHub Pages deploy script:
   ```bash
   npm install -D gh-pages
   ```
2. Add deploy script to `package.json`:
   ```json
   "scripts": {
     "deploy": "vite build && gh-pages -d dist"
   }
   ```
3. Set the `base` property in `vite.config.ts` to match your repository name:
   ```typescript
   export default defineConfig({
     base: '/aegis-patient-management-system/',
     // ...
   })
   ```
4. Deploy by running:
   ```bash
   npm run deploy
   ```

---

## Developer Guide

### Development Server
To launch the server locally:
```bash
npm run dev
```

### Build & Type-Check
To verify TypeScript compilation and build production assets:
```bash
npm run build
```
