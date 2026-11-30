import { useEffect, useRef, type ReactNode } from "react";

export function Carregant({ text = "Obrint l'arxiu…" }: { text?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 p-8 text-ink-2">
      <span aria-hidden="true" className="inline-block h-5 w-5 rounded-full border-4 border-line border-t-sepia animate-spin" />
      {text}
    </div>
  );
}

export function Avis({ tipus = "error", children }: { tipus?: "error" | "ok" | "info" | "alerta"; children: ReactNode }) {
  const estils = {
    error: "border-stamp text-stamp bg-[#fbeaea]",
    ok: "border-ok text-ok bg-[#e8f1ea]",
    info: "border-sepia text-ink bg-card",
    alerta: "border-warn text-ink bg-[#f8efd2]",
  }[tipus];
  return (
    <div role={tipus === "error" ? "alert" : "status"} className={`border-l-4 rounded px-4 py-3 my-3 ${estils}`}>
      {children}
    </div>
  );
}

/** Diàleg modal accessible (fa servir l'element natiu <dialog>). */
export function Modal({ obert, titol, onTanca, children, peu }: {
  obert: boolean; titol: string; onTanca: () => void; children: ReactNode; peu?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (obert && !d.open) d.showModal();
    if (!obert && d.open) d.close();
  }, [obert]);
  return (
    <dialog ref={ref} onClose={onTanca} aria-labelledby="modal-titol"
      className="fitxa m-auto w-[min(640px,94vw)] p-0 backdrop:bg-black/50">
      <div className="p-6">
        <h2 id="modal-titol" className="text-xl mb-3">{titol}</h2>
        <div>{children}</div>
        <div className="mt-5 flex flex-wrap gap-2 justify-end">
          {peu ?? <button className="btn btn-secundari" onClick={onTanca}>Tanca</button>}
        </div>
      </div>
    </dialog>
  );
}

export function Barra({ valor, max, etiqueta }: { valor: number; max: number; etiqueta: string }) {
  const pct = max > 0 ? Math.round((valor / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm"><span>{etiqueta}</span><span>{valor}/{max}</span></div>
      <div className="h-3 rounded bg-paper-2 border border-line overflow-hidden" role="progressbar"
        aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor} aria-label={etiqueta}>
        <div className="h-full bg-sepia" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Titol({ petit, children }: { petit?: string; children: ReactNode }) {
  return (
    <header className="mb-6">
      {petit && <p className="font-display text-sepia uppercase tracking-widest text-sm">{petit}</p>}
      <h1 className="text-3xl md:text-4xl leading-tight">{children}</h1>
    </header>
  );
}
