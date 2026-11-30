import { useState } from "react";
import type { Font } from "../lib/tipus.ts";

const TIPUS: Record<string, string> = { fotografia: "Fotografia", document: "Document", premsa: "Premsa", cartell: "Cartell", discurs: "Discurs" };
const base = import.meta.env.BASE_URL;

/** Imatge d'arxiu. Si el fitxer local no hi és, s'ofereix l'enllaç a l'original. */
export function ImatgeArxiu({ font, compacta }: { font: Font; compacta?: boolean }) {
  const [falla, setFalla] = useState(false);
  if (!font.image_path) return null;
  if (falla) {
    return (
      <div className="carpeta p-4 text-sm">
        La imatge no s'ha pogut carregar. {font.url && <a className="text-sepia underline" href={font.url} target="_blank" rel="noreferrer noopener">Consulta-la a l'arxiu original</a>}
      </div>
    );
  }
  return (
    <img src={base + font.image_path} alt={`${TIPUS[font.kind] ?? "Document"}: ${font.title}${font.date_text ? ` (${font.date_text})` : ""}`}
      loading="lazy" onError={() => setFalla(true)}
      className={`w-full rounded border border-line bg-paper-2 object-contain ${compacta ? "max-h-48" : "max-h-[60vh]"}`}
      style={{ filter: "sepia(0.15)" }} />
  );
}

/** Fitxa completa d'un document: títol, data, autoria, arxiu, referència, llicència i context. */
export function FitxaFont({ font, onObre }: { font: Font; onObre?: (id: string) => void }) {
  const [obert, setObert] = useState(false);
  const [traduccio, setTraduccio] = useState(false);
  const obre = () => { setObert((v) => !v); if (!obert) onObre?.(font.id); };
  return (
    <article className="fitxa p-4 my-4" aria-labelledby={`font-${font.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-sepia font-display">{TIPUS[font.kind] ?? "Document"} · Arxiu</p>
          <h3 id={`font-${font.id}`} className="text-lg">{font.title}</h3>
          {font.date_text && <p className="text-sm text-ink-2">{font.date_text}</p>}
        </div>
        <button className="btn btn-secundari text-sm" aria-expanded={obert} onClick={obre}>
          {obert ? "Tanca la fitxa" : "Examina el document"}
        </button>
      </div>
      {font.image_path && <div className="mt-3"><ImatgeArxiu font={font} compacta={!obert} /></div>}
      {obert && (
        <div className="mt-4 space-y-3 aparicio">
          {font.context && <p className="lectura"><strong>Context: </strong>{font.context}</p>}
          {font.transcription && (
            <div className="carpeta p-4">
              <div className="flex flex-wrap justify-between gap-2 mb-2">
                <strong>{traduccio ? "Traducció al català" : "Transcripció"}</strong>
                {font.translation && (
                  <button className="text-sepia underline text-sm" onClick={() => setTraduccio((v) => !v)}>
                    {traduccio ? "Mostra el text original" : "Mostra la traducció"}
                  </button>
                )}
              </div>
              <p className="lectura whitespace-pre-line">{traduccio ? font.translation : font.transcription}</p>
            </div>
          )}
          <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
            {font.author && <><dt className="font-bold">Autoria</dt><dd>{font.author}</dd></>}
            {font.institution && <><dt className="font-bold">Arxiu / institució</dt><dd>{font.institution}</dd></>}
            {font.reference && <><dt className="font-bold">Referència</dt><dd>{font.reference}</dd></>}
            {font.license && <><dt className="font-bold">Llicència</dt><dd>{font.license}{font.license_note ? `. ${font.license_note}` : ""}</dd></>}
            {font.url && <><dt className="font-bold">Enllaç</dt><dd><a className="text-sepia underline break-all" href={font.url} target="_blank" rel="noreferrer noopener">Consulta l'original</a></dd></>}
          </dl>
        </div>
      )}
    </article>
  );
}
