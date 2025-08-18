import { useEffect, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";

type Props = { compact?: boolean };

type WeatherData = {
  temp: number | null;
  code: number | null;
  city?: string;
  forecast?: Array<{ date: string; tMin: number; tMax: number; code: number }>
  sunrise?: string;
  sunset?: string;
};

export default function Weather({ compact }: Props) {
  const { location, useGeolocation, locationPriority, weather: weatherSettings, locale } = useSettingsStore();
  const t = useT();
  const [data, setData] = useState<WeatherData>({ temp: null, code: null, city: "" });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      try {
        // Decide where to get coordinates
        let lat: number; let lon: number; let cityName = "";
        const preferGeo = locationPriority === 'geolocation';
        if (preferGeo && useGeolocation) {
          const pos = await getPosition().catch(() => ({ coords: { latitude: 59.9139, longitude: 10.7522 } })); // Oslo fallback
          lat = (pos as GeolocationPosition).coords.latitude;
          lon = (pos as GeolocationPosition).coords.longitude;
          cityName = await reverseLookup(lat, lon).catch(() => "");
        } else if (!preferGeo && location) {
          lat = location.lat; lon = location.lon; cityName = location.city;
        } else {
          // fallback to whichever available
          if (location) { lat = location.lat; lon = location.lon; cityName = location.city; }
          else if (useGeolocation) {
            const pos = await getPosition().catch(() => ({ coords: { latitude: 59.9139, longitude: 10.7522 } }));
            lat = (pos as GeolocationPosition).coords.latitude;
            lon = (pos as GeolocationPosition).coords.longitude;
            cityName = await reverseLookup(lat, lon).catch(() => "");
          } else {
            lat = 59.9139; lon = 10.7522; cityName = "";
          }
        }

        // Cache key by coords + unit + provider
        const tempUnit = weatherSettings.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius';
        const providerKey = weatherSettings.provider || 'auto';
        const cacheKey = `weather:${lat.toFixed(3)},${lon.toFixed(3)}:${tempUnit}:${providerKey}`;

        const cached = safeReadCache(cacheKey);
        const FIFTEEN_MIN = 15 * 60 * 1000;
        if (cached && Date.now() - cached.ts < FIFTEEN_MIN) {
          if (cancelled) return;
          setData({
            temp: cached.data.temp,
            code: cached.data.code,
            forecast: cached.data.forecast || [],
            sunrise: cached.data.sunrise || undefined,
            sunset: cached.data.sunset || undefined,
            city: cityName || location?.city || "",
          });
          setLastUpdated(cached.ts);
          // using open-meteo
          setLoading(false);
          return;
        }

        // Try provider(s)
        const result = await fetchWeather(lat, lon, tempUnit, weatherSettings);
        if (cancelled) return;
        const next = {
          temp: result.temp,
          code: result.code,
          forecast: result.forecast,
          sunrise: result.sunrise,
          sunset: result.sunset,
        } as WeatherData;
        setData({ ...next, city: cityName || location?.city || "" });
        setLastUpdated(Date.now());
        // using open-meteo
        safeWriteCache(cacheKey, { data: next, ts: Date.now() });
      } catch {
        if (!cancelled) {
          setData({ temp: null, code: null, city: location?.city || "" });
          setLastUpdated(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    const id = setInterval(run, 1000 * 60 * 15);
    return () => { cancelled = true; clearInterval(id); };
  }, [location?.lat, location?.lon, location?.city, useGeolocation, weatherSettings.unit]);

  const icon = codeToEmoji(data.code);

  const sourceLabel = useGeolocation ? t.weather.source.device : (data.city ? t.weather.source.manual : t.weather.source.default);

  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80 backdrop-blur" role="status" aria-live="polite" aria-label={t.weather.label}>
        <span className="text-base">{icon}</span>
        {loading ? <span className="animate-pulse text-white/50">{t.weather.updating}</span> : (
          <span title={lastUpdated ? t.weather.updated(timeAgo(lastUpdated, t), sourceLabel) : sourceLabel} className="inline-flex items-center gap-1">
            <span>{data.temp != null ? `${Math.round(data.temp)}°` : "—"} {data.city ? `• ${data.city}` : ""}</span>
            <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0 text-[10px] leading-5 text-white/70">{sourceLabel}</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col" role="group" aria-label={t.weather.label}>
      <div className="text-white/70 inline-flex items-center gap-2">
        <span>{data.city || t.weather.localWeather}</span>
        <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0 text-[10px] leading-5 text-white/70">{sourceLabel}</span>
      </div>
      <div className="mt-1 flex items-center gap-3 text-3xl">
        <span aria-hidden>{icon}</span>
        <span className="font-semibold" aria-label="Temperature">{data.temp != null ? `${Math.round(data.temp)}°` : "—"}</span>
      </div>
      {data.forecast && data.forecast.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs text-white/70">
          {data.forecast.slice(0,3).map((f, index) => {
            const forecastLabels = [t.weather.forecast.today, t.weather.forecast.tomorrow, t.weather.forecast.dayAfter];
            return (
              <div key={f.date} className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="mb-1">{forecastLabels[index] || new Date(f.date).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { weekday: 'short' })}</div>
                <div className="text-base">{codeToEmoji(f.code)}</div>
                <div className="mt-1">{Math.round(f.tMin)}° / {Math.round(f.tMax)}°</div>
              </div>
            );
          })}
        </div>
      )}
      {data.sunrise && data.sunset && (
        <div className="mt-2 text-xs text-white/50">{t.weather.sunriseSunset(toLocalTime(data.sunrise), toLocalTime(data.sunset))}</div>
      )}
      <div className="mt-1 text-xs text-white/50">
        {loading ? t.weather.updating : lastUpdated ? t.weather.updated(timeAgo(lastUpdated, t), sourceLabel) : sourceLabel}
      </div>
    </div>
  );
}

function codeToEmoji(code: number | null) {
  if (code == null) return "⛅";
  // Simple mapping
  if ([0].includes(code)) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if ([3, 45, 48].includes(code)) return "☁️";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌥️";
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("no geo"));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000 });
  });
}

async function reverseLookup(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}`);
    const json = await res.json();
    return json?.address?.city || json?.address?.town || json?.address?.village || json?.name || "";
  } catch {
    return "";
  }
}

function safeReadCache(key: string): { data: { temp: number | null; code: number | null; forecast?: WeatherData['forecast']; sunrise?: string; sunset?: string }; ts: number } | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeWriteCache(key: string, value: { data: { temp: number | null; code: number | null; forecast?: WeatherData['forecast']; sunrise?: string; sunset?: string }; ts: number }) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function timeAgo(ts: number, t: any): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t.weather.timeAgo.justNow;
  if (mins === 1) return t.weather.timeAgo.oneMinAgo;
  if (mins < 60) return t.weather.timeAgo.minsAgo(mins);
  const hrs = Math.floor(mins / 60);
  return hrs === 1 ? t.weather.timeAgo.oneHrAgo : t.weather.timeAgo.hrsAgo(hrs);
}

type TempUnit = 'celsius' | 'fahrenheit';
async function fetchWeather(lat: number, lon: number, unit: TempUnit, settings: { provider: 'auto'|'open-meteo'|'openweathermap'; openWeatherApiKey?: string }) {
  // Try chosen provider, with fallback if auto
  const tryOpenMeteo = async () => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=${unit}&timezone=auto`;
    const res = await fetch(url);
    const j = await res.json();
    const forecast = Array.isArray(j?.daily?.time) ? j.daily.time.map((d: string, i: number) => ({
      date: d,
      tMin: j.daily.temperature_2m_min?.[i] ?? null,
      tMax: j.daily.temperature_2m_max?.[i] ?? null,
      code: j.daily.weather_code?.[i] ?? null,
    })) : [];
    return {
      temp: j?.current?.temperature_2m ?? null,
      code: j?.current?.weather_code ?? null,
      forecast,
      sunrise: j?.daily?.sunrise?.[0] || null,
      sunset: j?.daily?.sunset?.[0] || null,
      provider: 'open-meteo' as const
    };
  };
  const tryOpenWeather = async () => {
    if (!settings.openWeatherApiKey) throw new Error('no key');
    const units = unit === 'celsius' ? 'metric' : 'imperial';
    const res = await fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&exclude=minutely,hourly,alerts&units=${units}&appid=${settings.openWeatherApiKey}`);
    const j = await res.json();
    const daily = Array.isArray(j?.daily) ? j.daily : [];
    const forecast = daily.map((d: any) => ({
      date: new Date(d.dt * 1000).toISOString(),
      tMin: d.temp?.min ?? null,
      tMax: d.temp?.max ?? null,
      code: d.weather?.[0]?.id ?? null,
    }));
    return {
      temp: j?.current?.temp ?? null,
      code: j?.current?.weather?.[0]?.id ?? null,
      forecast,
      sunrise: j?.current?.sunrise ? new Date(j.current.sunrise * 1000).toISOString() : null,
      sunset: j?.current?.sunset ? new Date(j.current.sunset * 1000).toISOString() : null,
      provider: 'openweathermap' as const
    };
  };
  if (settings.provider === 'open-meteo') return tryOpenMeteo();
  if (settings.provider === 'openweathermap') return tryOpenWeather();
  try { return await tryOpenMeteo(); } catch { return await tryOpenWeather(); }
}

function toLocalTime(iso: string): string {
  try { return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
}