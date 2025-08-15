import { useEffect, useMemo, useState } from "react";

function candidatesFor(url: string): string[] {
  try {
    const { host, protocol } = new URL(url);
    const root = `${protocol}//${host}/favicon.ico`;
    return [
      `https://www.google.com/s2/favicons?domain=${host}&sz=64`,
      `https://icons.duckduckgo.com/ip3/${host}.ico`,
      root,
    ];
  } catch {
    return [];
  }
}

function cacheKey(host: string) { return `favsrc:${host}`; }

export default function Favicon({ url, className, fallback }: { url: string; className?: string; fallback?: React.ReactNode }) {
  const { host } = useMemo(() => { try { return new URL(url); } catch { return { host: "" } as any; } }, [url]);
  const sources = useMemo(() => candidatesFor(url), [url]);
  const [idx, setIdx] = useState<number>(0);
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    if (!host) return;
    const cached = safeRead<string>(cacheKey(host));
    if (cached) setSrc(cached);
    else setSrc(sources[0] || "");
    setIdx(0);
  }, [host, sources]);

  if (!src) return fallback ? <span className={className}>{fallback}</span> : null;

  return (
    <img
      src={src}
      alt=""
      className={className}
      onError={() => {
        const next = idx + 1;
        if (next < sources.length) {
          setIdx(next);
          setSrc(sources[next]);
        } else {
          setSrc("");
        }
      }}
      onLoad={() => {
        if (host && src) safeWrite(cacheKey(host), src, 7 * 24 * 60 * 60 * 1000);
      }}
    />
  );
}

function safeRead<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { v, ts, ttl } = JSON.parse(raw);
    if (ttl && ts && Date.now() - ts > ttl) { localStorage.removeItem(key); return null; }
    return v as T;
  } catch { return null; }
}
function safeWrite(key: string, value: any, ttl?: number) {
  try { localStorage.setItem(key, JSON.stringify({ v: value, ts: Date.now(), ttl })); } catch {}
}


