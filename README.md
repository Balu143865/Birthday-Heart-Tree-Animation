# 💖 Birthday Heart Tree Animation

An interactive, cinematic 3-scene birthday celebration web application with Cupid's bow and arrow, an unfolding velvet banner, a blossoming heart tree, falling leaf particles, and grand finale fireworks.

🔗 **Live Demo:** [https://birthday-heart-tree-animation.netlify.app/](https://birthday-heart-tree-animation.netlify.app/)

---

## ✨ Features

- **Scene 1: Cupid's Bow & Target Heart**:
  - Interactive bow and arrow with spring physics.
  - Pull and release or tap directly on the love symbol to shoot the arrow into the glowing heart.
  - Dynamic trajectory calculation optimized for both mobile touch and desktop.

- **Scene 2: Unfolding Velvet Birthday Banner**:
  - High-fashion typography and ribbon unfold animation.
  - Personalized recipient name customization.
  - Ambient sparkle particle burst and smooth cross-fade scene progression.

- **Scene 3: Blooming Heart Canopy Tree, Fireworks & Confetti**:
  - Growing tree branches with parametric foliage blossoming into an array of vibrant hearts.
  - Screen-wide gentle heart sparkles and tumbling heart-shaped leaves falling from branches.
  - Floating translucent 'Happy Birthday' iridescent bubbles drifting upward during the blooming stage with interactive pop sparkle effects.
  - Dual celebratory canvas explosions: grand finale fireworks with launch trails and heart bursts alongside festive high-energy confetti cannons with 3D fluttering foil ribbons, metallic stars, and heart cutouts.
  - Interactive firework & confetti pop triggers on tap/click.

- **Audio & Sound Synthesis**:
  - Procedural Web Audio API sound effects (bow pull, arrow whoosh, heart pop, chime shimmer, rocket launches, and explosion pops).
  - Background music toggle and mute controls.

- **Customization & Sharing**:
  - Modal to personalize recipient name and custom birthday message.
  - Instant share and replay controls.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Animations**: `motion` (Framer Motion / Motion for React)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Sound**: Web Audio API (zero external audio file dependencies)
- **Deployment**: Netlify

---

## 🚀 Getting Started Locally

### 1. Clone the repository
```bash
git clone https://github.com/your-username/birthday-heart-tree-animation.git
cd birthday-heart-tree-animation
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

---

## 🌐 Netlify Deployment

This project includes pre-configured `netlify.toml` and `public/_redirects` files:

1. Connect your repository to Netlify.
2. Set the build command to `npm run build`.
3. Set the publish directory to `dist`.
4. Deploy!

---

## 📄 License

MIT License — feel free to use and customize for special celebrations!
