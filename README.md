# Hacker House Goa 2026 — Frame & Builder Identity Pass Generator

Official digital pass generator for **Hacker House Goa 2026**.

## 📁 Project Structure

Ensure all these files are in the root directory when uploading to Vercel or GitHub:

```
hh-goa-2026/
├── index.html        # Main HTML layout & poster hero
├── index.css         # Light Goa Theme CSS design system
├── app.js            # Main application state & UI handlers
├── renderer.js       # Canvas image renderer (3 pass styles, 3 ratios, QR matrix)
├── builder-title.js  # Builder class & title generator
├── demo-data.js      # Sample avatar & demo profile dataset
├── vercel.json       # Vercel static routing configuration
├── package.json      # Package metadata
└── README.md         # Instructions
```

## 🚀 Deploying to Vercel

### Method 1: Vercel Web Dashboard (Drag & Drop or Git)
1. Go to [vercel.com/new](https://vercel.com/new).
2. Connect your GitHub repository containing this directory, OR drag and drop the `hh-goa-2026` folder.
3. Leave **Framework Preset** as **Other** (or Static).
4. Click **Deploy**. Vercel will instantly publish your site with clean URLs!

### Method 2: Vercel CLI
```bash
npx vercel
```

## 💻 Local Testing
Open PowerShell inside the project directory and run:
```powershell
powershell -ExecutionPolicy Bypass -File server.ps1
```
Or with Node.js:
```bash
npm start
```
Then visit: `http://localhost:5000/`
