import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { I18nProvider } from './i18n'
import { useSettingsStore } from './stores/settingsStore'

function AppWrapper() {
  const { locale } = useSettingsStore();
  
  return (
    <I18nProvider locale={locale as any}>
      <App />
    </I18nProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppWrapper />
  </StrictMode>,
)
