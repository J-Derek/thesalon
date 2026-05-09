# Agents Guide - Mini Miss Salon

Welcome to the **Mini Miss Salon** repository. This is a boutique frontend project for a premium child-friendly spa and salon in Kenya.

## 🛠 Tech Stack & Essential Commands

- **Framework**: React 19 + Vite 8
- **Routing**: React Router 7
- **Styling**: Tailwind CSS 4 (using the `@tailwindcss/vite` plugin)
- **Animations**: Framer Motion 12
- **Icons**: Lucide React

### Commands
All commands should be run from the `mini-miss-salon/` directory.

- `npm run dev`: Start local development server
- `npm run build`: Build for production (output to `dist/`)
- `npm run lint`: Run ESLint checks
- `npm run preview`: Preview the production build locally

## 📂 Project Structure

```text
mini-miss-salon/
├── src/
│   ├── components/    # Reusable UI components (Navbar, Footer, etc.)
│   ├── pages/         # Page components (Home, Services, etc.)
│   ├── layouts/       # (Planned) Layout wrappers
│   ├── assets/        # Static assets (images, svgs)
│   ├── App.jsx        # Main application component & routing
│   ├── main.jsx       # Entry point
│   └── index.css      # Global styles & Tailwind 4 configuration
├── public/            # Static assets served from root
└── package.json       # Dependencies and scripts
```

## 🎨 Architecture & Patterns

### Routing & Transitions
- The app uses `react-router-dom` for navigation.
- **Animated Transitions**: `AnimatePresence` from Framer Motion is used in `App.jsx` to wrap `Routes`. Note the `location` and `key={location.pathname}` props passed to `Routes` to enable exit animations.

### Styling (Tailwind CSS 4)
- **Config**: Tailwind 4 configuration is handled via CSS variables and the `@theme` block in `src/index.css` instead of a traditional `tailwind.config.js`.
- **Colors**: Defined in `:root` and mapped in `@theme`. Use semantic names like `bg-primary`, `text-gold`, `bg-bg`.
- **Components**: Common button styles (`btn-primary`, `btn-outline`) are defined in `src/index.css`.
- **Utility**: `clsx` and `tailwind-merge` are used for dynamic class handling (often found as a local `cn` helper function in components).

### Animations (Framer Motion)
- **Staggered Entrance**: Used on hero sections and lists (see `Home.jsx` `containerVariants`).
- **Interactive States**: Use `whileTap={{ scale: 0.97 }}` for buttons and `whileHover={{ y: -4 }}` for cards.

## 📏 Conventions

- **Components**: Functional components with arrow function syntax preferred.
- **Naming**: PascalCase for components and pages, camelCase for functions and variables.
- **Icons**: Use `lucide-react` for all iconography.
- **Images**: Use `loading="lazy"` and provide an `onError` fallback (using `placehold.co` or similar) for external images.

## ⚠️ Gotchas & Non-Obvious Patterns

- **Path Context**: The repository contains a parent folder and a nested `mini-miss-salon` folder. **Always ensure you are in the `mini-miss-salon` directory before running npm commands.**
- **Tailwind 4 Imports**: Note that `@import "tailwindcss";` is used in `index.css`. This project uses the new Vite-native Tailwind 4 engine.
- **WhatsApp Integration**: The `WhatsAppButton` component uses a hardcoded phone number and pre-filled message.
- **Z-Index**: The Navbar has `z-50`, and the `WhatsAppButton` has `z-[9999]` to ensure it stays on top of all other elements including drawers/modals.
- **Layouts**: While there is a `layouts/` directory, the current layout (Navbar + Main + Footer) is directly implemented in `App.jsx`. Future refactoring might move this to a `RootLayout`.

## 🧪 Testing Approach
Currently, there is no formal testing framework (Jest/Vitest) configured. Manual verification of responsiveness and animation fluidity is expected.
