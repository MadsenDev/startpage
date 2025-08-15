# Browser Startpage

A beautiful, modern browser startpage built with React, TypeScript, and Tailwind CSS 4.x.

## Features

- **Live Clock & Date**: Real-time display of current time and date
- **Multi-Engine Search**: Search across Google, DuckDuckGo, Bing, YouTube, and GitHub
- **Quick Links**: Categorized bookmarks for easy access to frequently visited sites
- **Weather Widget**: Current weather information (mock data for demo)
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Dark Mode Support**: Automatic dark/light mode based on system preferences
- **Modern UI**: Clean, minimalist design with smooth animations

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 4.x** - Styling with the latest version
- **Vite** - Build tool and development server

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd startpage
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Customization

### Adding Quick Links

Edit `src/components/QuickLinks.tsx` to add or modify the quick links:

```typescript
const quickLinks: QuickLink[] = [
  { name: 'Your Site', url: 'https://yoursite.com', icon: '🌟', category: 'Custom' },
  // ... more links
]
```

### Changing Search Engines

Edit `src/components/SearchBar.tsx` to modify the available search engines:

```typescript
const searchEngines = {
  yourEngine: {
    name: 'Your Engine',
    url: 'https://your-engine.com/search?q=',
    icon: '🔍'
  },
  // ... more engines
}
```

### Customizing Colors

Edit `src/index.css` to customize the theme colors:

```css
@theme {
  --color-primary: oklch(0.72 0.11 178);
  --color-secondary: oklch(0.85 0.05 240);
  --color-accent: oklch(0.65 0.15 45);
}
```

## Setting as Browser Startpage

### Chrome/Edge
1. Go to Settings > On startup
2. Select "Open a specific page or set of pages"
3. Add the URL of your deployed startpage

### Firefox
1. Go to Settings > Home
2. Under "Homepage and new windows", enter the URL of your deployed startpage

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically

### Netlify
1. Push your code to GitHub
2. Connect your repository to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`

### GitHub Pages
1. Build the project: `npm run build`
2. Push the `dist` folder to a `gh-pages` branch
3. Enable GitHub Pages in your repository settings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own startpage!
