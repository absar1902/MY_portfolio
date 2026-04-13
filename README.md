# Absar — Portfolio

A high-performance, 3D-animated personal portfolio built with vanilla HTML, CSS, and JavaScript.

## Project Structure

```
absar-portfolio/
├── index.html          ← Main HTML (all sections)
├── css/
│   └── style.css       ← All styles, variables, responsive
├── js/
│   └── main.js         ← Three.js 3D scenes, animations, interactions
└── README.md
```

## How to Run

### Option 1 — VS Code Live Server (Recommended)
1. Open the `absar-portfolio/` folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Opens at `http://127.0.0.1:5500`

### Option 2 — Python (no install needed)
```bash
cd absar-portfolio
python -m http.server 3000
# Open http://localhost:3000
```

### Option 3 — Node.js
```bash
npx serve .
```

> ⚠️ Do NOT open `index.html` directly as a file (`file://`) — Three.js requires a local server due to browser security restrictions on module loading.

## Features
- Three.js particle field + floating wireframe geometry in hero
- Per-project interactive 3D canvas scenes
- Custom magnetic cursor
- Typed text effect in hero subtitle
- Scroll-driven reveal animations
- Counter animations
- Sticky navbar with active section highlight
- Card tilt effect on hover
- Fully responsive (mobile, tablet, desktop)
- Scroll progress indicator

## Technologies Used
- HTML5 / CSS3 (custom properties, grid, flexbox)
- Vanilla JavaScript (ES6+)
- Three.js r128 (via CDN)
- Google Fonts: Bebas Neue, DM Sans, JetBrains Mono

## Customization
- Colors: edit `:root` variables in `css/style.css`
- Content: edit sections in `index.html`
- 3D scenes: edit `initHeroScene()` and `initProjectScene()` in `js/main.js`
