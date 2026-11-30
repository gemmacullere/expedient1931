// Descàrrega d'un fitxer generat al navegador (no passa per cap servidor).
export function descarrega(nom: string, dades: ArrayBuffer | Blob, tipus = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
  const blob = dades instanceof Blob ? dades : new Blob([dades], { type: tipus });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
