import { Fragment, type ReactNode } from "react";

// Converteix **negreta** en <strong> sense fer servir HTML (evita injeccions).
export function Ric({ text }: { text: string }): ReactNode {
  const trossos = text.split(/(\*\*[^*]+\*\*)/g);
  return trossos.map((t, i) =>
    t.startsWith("**") && t.endsWith("**") ? <strong key={i}>{t.slice(2, -2)}</strong> : <Fragment key={i}>{t}</Fragment>
  );
}
