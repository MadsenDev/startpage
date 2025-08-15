# Modern Browser Startpage

A beautiful, feature-rich browser startpage built with React 19, TypeScript, and Tailwind CSS 4.x. Features a comprehensive onboarding experience, advanced theming system, internationalization, and powerful customization options.

![Startpage Preview](https://via.placeholder.com/800x400/1a1a2e/ffffff?text=Modern+Startpage+Preview)

## ✨ Features

### 🎯 Core Experience
- **Multi-Engine Search**: Google, DuckDuckGo, Bing, YouTube, GitHub, MDN with keyboard shortcuts
- **Smart Search Features**: Bang commands (`:g`, `:ddg`), custom aliases, local suggestions, power commands
- **Live Clock & Date**: Real-time display with customizable format
- **Quick Links System**: Categorized bookmarks with drag-and-drop, groups, custom icons, and favicon fetching
- **Weather Widget**: Multi-provider support (Open-Meteo, OpenWeatherMap) with forecasts and location management
- **Scratch Pad**: Quick notes with persistent storage

### 🎨 Advanced Theming
- **Theme Editor**: Live color picker with OKLCH support, import/export themes
- **Theme Library**: Save, manage, and apply custom themes
- **Scheduled Themes**: Automatic day/night theme switching
- **Background Effects**: Animated gradients, particles, and noise with performance controls
- **Accessibility**: High contrast mode, reduced motion, ARIA labels

### 🌍 Internationalization
- **Multi-Language Support**: English and Spanish with extensible system
- **Localized UI**: All text, labels, and messages translated
- **RTL Ready**: Built with internationalization best practices

### 🚀 User Experience
- **First-Time Onboarding**: Multi-step wizard with theme preview, location setup, and quick link selection
- **Command Palette**: Quick access to all features with keyboard shortcuts
- **Settings Dashboard**: Comprehensive settings with tabbed interface
- **Responsive Design**: Works perfectly on desktop and mobile
- **Keyboard Navigation**: Full keyboard support with shortcuts

### 🔧 Customization
- **Quick Link Catalog**: 100+ preset links across 8 categories (Communication, Development, Learning, etc.)
- **Custom Quick Links**: Add your own with favicon fetching and emoji fallbacks
- **Search Engine Management**: Customize default engine and add custom engines
- **Weather Configuration**: Multiple providers, units, and API key management
- **Profile Settings**: Personalized greeting and preferences

## 🛠 Tech Stack

- **React 19** - Latest React with concurrent features
- **TypeScript** - Full type safety
- **Tailwind CSS 4.x** - Latest styling with OKLCH colors
- **Zustand** - Lightweight state management with persistence
- **Framer Motion** - Smooth animations and transitions
- **React Colorful** - Color picker components
- **Vite** - Fast build tool and dev server

## 🚀 Getting Started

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

## 📖 Usage Guide

### First-Time Setup

When you first visit the startpage, you'll be guided through a comprehensive onboarding process:

1. **Welcome & Theme Selection**: Choose your preferred theme with live preview
2. **Personalization**: Set your name for personalized greetings
3. **Location Setup**: Configure weather location (geolocation or manual search)
4. **Weather Configuration**: Choose weather provider and units
5. **Search Engine**: Set your default search engine
6. **Quick Links**: Select from curated categories or add custom links
7. **Finish**: Review your settings and start using your startpage

### Search Features

- **Multi-Engine Search**: Use Tab to switch between search engines
- **Bang Commands**: Type `:g` for Google, `:ddg` for DuckDuckGo, etc.
- **Custom Aliases**: Create your own shortcuts in Settings
- **Power Commands**: Built-in calculator, UUID generator, timezone converter
- **Local Suggestions**: Get suggestions from your search history

### Quick Links Management

- **Add Links**: Use the "+" button or right-click menu
- **Catalog Browsing**: Browse 100+ preset links by category
- **Custom Links**: Add your own URLs with custom icons
- **Organization**: Create groups and drag-and-drop to reorder
- **Favicon Fetching**: Automatic favicon detection with emoji fallbacks

### Theme Customization

- **Theme Editor**: Access via Settings → Themes or ⌘K → "Theme Editor"
- **Color Picker**: Use the visual color picker or type OKLCH values
- **Import/Export**: Share themes as JSON files
- **Scheduled Themes**: Set different themes for day and night
- **Background Effects**: Configure particles, gradients, and noise

### Keyboard Shortcuts

- `⌘/Ctrl + K` - Open command palette
- `Tab` - Switch search engines
- `S` - Open settings
- `Escape` - Close modals
- `Enter` - Execute commands
- `Arrow Keys` - Navigate in onboarding and modals

## ⚙️ Configuration

### Search Engines

Add custom search engines in Settings → Search:

```typescript
{
  name: 'Custom Engine',
  url: (query) => `https://example.com/search?q=${encodeURIComponent(query)}`,
  hint: 'Custom search engine'
}
```

### Weather Providers

Configure weather in Settings → Weather:

- **Auto**: Automatically chooses the best available provider
- **Open-Meteo**: Free, no API key required
- **OpenWeatherMap**: Requires API key for enhanced features

### Quick Links

Organize your quick links with groups and categories:

```typescript
{
  id: 'work',
  name: 'Work',
  links: [
    { label: 'Email', url: 'https://mail.google.com', emoji: '📧' },
    { label: 'Calendar', url: 'https://calendar.google.com', emoji: '📅' }
  ]
}
```

## 🌐 Internationalization

The startpage supports multiple languages with a custom i18n system:

### Adding New Languages

1. Create a new locale file in `src/i18n/locales/`
2. Add the locale to the `I18nProvider`
3. Update the language selector in Settings

### Translation Structure

```typescript
{
  app: {
    greeting: 'Good morning',
    settingsBtn: 'Settings',
    // ... more app strings
  },
  settings: {
    title: 'Settings',
    tabs: {
      general: 'General',
      // ... more tabs
    }
  }
  // ... more sections
}
```

## 🎨 Theming System

### Color Variables

The theming system uses CSS custom properties:

```css
--color-primary: oklch(0.72 0.11 178);
--color-secondary: oklch(0.85 0.05 240);
--color-accent: oklch(0.65 0.15 45);
--color-surface: oklch(0.1 0.02 240);
--color-text: oklch(0.9 0.02 240);
```

### Creating Themes

1. Open the Theme Editor
2. Use the color picker or type OKLCH values
3. Preview changes in real-time
4. Save to your theme library
5. Export as JSON to share

## 📱 Browser Setup

### Chrome/Edge
1. Go to Settings → On startup
2. Select "Open a specific page or set of pages"
3. Add your startpage URL

### Firefox
1. Go to Settings → Home
2. Under "Homepage and new windows", enter your startpage URL

### Safari
1. Go to Safari → Preferences → General
2. Set "New windows open with" to "Homepage"
3. Enter your startpage URL

## 🚀 Deployment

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

## 🔧 Development

### Project Structure

```
src/
├── components/          # React components
│   ├── Onboarding.tsx  # First-time setup wizard
│   ├── SearchBar.tsx   # Multi-engine search
│   ├── QuickLinks.tsx  # Bookmark management
│   ├── Weather.tsx     # Weather widget
│   ├── Settings.tsx    # Settings dashboard
│   └── ...
├── stores/             # Zustand state management
│   ├── settingsStore.ts
│   └── weatherStore.ts
├── i18n/               # Internationalization
│   ├── index.tsx
│   └── locales/
├── data/               # Static data
│   └── quickLinkCatalog.ts
└── services/           # API services
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### State Management

The app uses Zustand for state management with persistence:

- **Settings Store**: All user preferences and settings
- **Weather Store**: Weather data and API management
- **Persistence**: Automatic saving to localStorage with migration support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm run lint`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Submit a pull request

## 📄 License

MIT License - feel free to use this project for your own startpage!

## 🙏 Acknowledgments

- [Tailwind CSS](https://tailwindcss.com/) for the styling framework
- [Framer Motion](https://www.framer.com/motion/) for animations
- [React Colorful](https://github.com/omgovich/react-colorful) for color pickers
- [Zustand](https://github.com/pmndrs/zustand) for state management
- [Open-Meteo](https://open-meteo.com/) for weather data
- [Nominatim](https://nominatim.org/) for geocoding

---

**Built with ❤️ using modern web technologies**
