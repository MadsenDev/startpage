import { useEffect, useState } from "react";
import Weather from "./Weather";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";

export default function Clock() {
  const [now, setNow] = useState(new Date());
  const { showWeather, locale } = useSettingsStore();
  const t = useT();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hours = now.getHours().toString().padStart(2, "0");
  const mins = now.getMinutes().toString().padStart(2, "0");
  const secs = now.getSeconds().toString().padStart(2, "0");

  const day = now.toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex h-full flex-col" role="group" aria-label="Clock">
      <div className="flex items-baseline gap-3">
        <div className="text-5xl font-semibold tracking-tight" aria-label="Current time">{hours}:{mins}</div>
        <div className="text-lg text-white/50" aria-label="Seconds">{secs}</div>
      </div>
      <div className="mt-1 text-sm text-white/60" aria-label="Date">{day}</div>

      {showWeather && (
        <div className="mt-4">
          <Weather />
        </div>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-white/60">
        <Chip label={t.app.clock.cmdKFocus} />
        <Chip label={t.app.clock.tabChangeEngine} />
        <Chip label={t.app.clock.slashFocusSearch} />
      </div>

      <div className="mt-auto rounded-xl border border-white/10 bg-gradient-to-br from-white/[.06] to-transparent p-3 text-xs text-white/60" aria-live="polite">
        {t.app.clock.tipPressS} <kbd className="rounded bg-white/10 px-1.5 py-0.5">S</kbd> {t.app.clock.toOpenSettings}
      </div>
    </div>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-2 py-1">{label}</div>
  );
}