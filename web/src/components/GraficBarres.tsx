import { useId, useState } from "react";

// Gràfic de barres horitzontals d'una sola sèrie (una sola tonalitat, sense llegenda:
// el títol identifica la sèrie). Inclou etiquetes directes, informació en passar-hi
// el ratolí o el focus, i una taula alternativa per a lectors de pantalla.
export function GraficBarres({ titol, unitat, series, max, decimals = 2, nota }: {
  titol: string; unitat: string; series: { label: string; value: number | null }[];
  max?: number; decimals?: number; nota?: string;
}) {
  const id = useId();
  const [actiu, setActiu] = useState<number | null>(null);
  const valors = series.map((s) => s.value ?? 0);
  const m = max ?? Math.max(1, ...valors) * 1.1;
  const fmt = (v: number | null) => v === null ? "sense dades" :
    new Intl.NumberFormat("ca-ES", { maximumFractionDigits: decimals }).format(v);
  const H = 34;

  return (
    <figure className="fitxa p-4" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} className="font-bold mb-3">{titol}</figcaption>
      <div className="space-y-0" aria-hidden="true">
        {series.map((s, i) => {
          const pct = s.value === null ? 0 : Math.max(0.5, (s.value / m) * 100);
          return (
            <div key={s.label} className="mb-[10px]" onMouseEnter={() => setActiu(i)} onMouseLeave={() => setActiu(null)}>
              <div className="text-sm text-ink-2 mb-1">{s.label}</div>
              <div className="relative flex items-center gap-2" style={{ height: H - 12 }}>
                <div className="h-full rounded-r-[4px] bg-sepia transition-all"
                  style={{ width: `${pct}%`, opacity: actiu === null || actiu === i ? 1 : 0.55 }} />
                <span className="text-sm font-bold whitespace-nowrap">{fmt(s.value)}</span>
                {actiu === i && (
                  <span className="absolute -top-7 left-0 fitxa px-2 py-0.5 text-xs shadow">
                    {s.label}: {fmt(s.value)} {unitat}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-sepia">Mostra les dades en una taula</summary>
        <table className="taula mt-2">
          <caption className="sr-only">{titol}</caption>
          <thead><tr><th scope="col">Categoria</th><th scope="col">Valor ({unitat})</th></tr></thead>
          <tbody>{series.map((s) => <tr key={s.label}><th scope="row">{s.label}</th><td>{fmt(s.value)}</td></tr>)}</tbody>
        </table>
      </details>
      {/* Versió per a lectors de pantalla de les barres */}
      <ul className="sr-only">{series.map((s) => <li key={s.label}>{s.label}: {fmt(s.value)} {unitat}</li>)}</ul>
      {nota && <p className="text-xs text-ink-2 mt-3">{nota}</p>}
    </figure>
  );
}
