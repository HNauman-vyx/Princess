# OUR LITTLE WORLD — Chapter 09

A cozy, playable 3D interactive anniversary adventure built with React, Vite, TypeScript, Three.js, Tailwind CSS, Framer Motion, and Lucide React.

## Getting Started

1. Install Node.js (LTS recommended) if not already installed.
2. Install dependencies and start the development server:

```bash
npm install
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Customizing Your Story & Photos

- **All text, checkpoints, collectibles, companion lines, and the anniversary letter** are stored in one file: `src/data/anniversary.ts`.
- **Personal photos**: Drop your photos into `public/photos/` (e.g. `photo1.jpg`, `photo2.jpg`, `photo3.jpg`, or more) and update the `photos` array in `src/data/anniversary.ts`. The gallery supports any number of photos automatically.

## Controls

- **Mobile (Landscape)**: Virtual joystick (bottom-left), Interact button & Jump button (bottom-right).
- **Desktop**: `WASD` or Arrow keys to walk, `E` (or `Space` near a landmark) to interact, `Space` to jump, `Esc` to pause.
