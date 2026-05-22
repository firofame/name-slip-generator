# 📸 Photo Name Slip Studio

A browser-based tool for generating print-ready student photo name slips. Built for schools, teachers, and parents who need pixel-perfect labels for books, notebooks, and ID cards — all processed locally in the browser with zero data leaving your machine.

## Features

- **Live Canvas Preview** — Real-time WYSIWYG rendering on an HTML5 canvas at the exact export resolution
- **Photo Crop & Adjust** — Upload a student photo and fine-tune it with zoom, pan, and rotation controls
- **Print-Ready Export** — Downloads at exactly **1086 × 614 px** (9.2 × 5.2 cm at 300 DPI)
- **Multiple Card Types** — Switch between book labels and ID card layouts
- **Theme Presets** — Five curated color themes (Playful Kindergarten, Royal Academic, Modern Mint, Cyber Mono, Warm Sunset)
- **Design Customization** — Configurable colors, fonts, background patterns, and layout orientations
- **Format Options** — Export as lossless PNG or compressed JPEG
- **100% Local** — All processing happens in your browser. No server, no uploads, no tracking

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Framework  | React 19                            |
| Build Tool | Vite 6                              |
| Language   | TypeScript 5.8                      |
| Styling    | Tailwind CSS 4 (Vite plugin)        |
| Icons      | Lucide React                        |
| Rendering  | HTML5 Canvas API (manual 300 DPI)   |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)

### Install & Run

```bash
# Install dependencies
npm install

# Start the dev server on port 3000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Scripts

```bash
npm run build     # Production build to ./dist
npm run preview   # Preview the production build
npm run lint      # Type-check with tsc (no emit)
npm run clean     # Remove dist/ and any stale server.js
```

## Project Structure

```
Photo Name Slip/
├── index.html                  # Entry HTML
├── vite.config.ts              # Vite + React + Tailwind config
├── tsconfig.json               # TypeScript configuration
├── package.json
└── src/
    ├── main.tsx                # React root mount
    ├── App.tsx                 # Main app layout, preview canvas, export logic
    ├── index.css               # Tailwind imports & custom theme tokens
    ├── types.ts                # Shared types, initial state, theme presets
    ├── components/
    │   ├── ImageCropper.tsx    # Photo upload with zoom/pan/rotate controls
    │   └── EditorPanel.tsx     # Student metadata form (name, class, roll no, etc.)
    └── utils/
        └── canvasExporter.ts   # 300 DPI canvas rendering engine
```

## Usage

1. **Upload a photo** using the image cropper panel. Adjust zoom, position, and rotation as needed.
2. **Fill in student details** — name, class, division, roll number, subject, and school name.
3. **Preview in real time** on the live canvas viewport.
4. **Choose PNG or JPEG** format, then click **Download**.

The exported image is sized at exactly **1086 × 614 px**, which maps to **9.2 × 5.2 cm** at 300 DPI.

## Printing Guide

To print at the correct physical size (9.2 × 5.2 cm):

| Method                  | Steps                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Word / Google Docs**  | Insert the image → right-click → Size & Position → set width to 9.2 cm and height to 5.2 cm                |
| **Canva / Photoshop**   | Create a custom canvas at 9.2 × 5.2 cm → place the exported image → stretch to fill                       |
| **Direct Print Dialog** | Set scale to 100% (disable "Fit to page") → print in 300 DPI High Quality mode                             |

## License

This project is private and not currently published under an open-source license.
