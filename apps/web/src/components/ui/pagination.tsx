"use client";

// Pagination de listes publiques (catalogue des formations, référentiel des
// documents techniques — ROADMAP_FORMATIONS_VERIFICATION.md §17).

// Pages affichées : la première, la dernière, la courante et ses voisines ;
// « … » entre deux numéros non consécutifs.
export function pagesAffichees(page: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const triees = [...pages].sort((a, b) => a - b);
  const resultat: (number | "…")[] = [];
  triees.forEach((p, i) => {
    if (i > 0 && p - triees[i - 1]! > 1) resultat.push("…");
    resultat.push(p);
  });
  return resultat;
}

const bouton =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-[var(--radius-md)] border px-3 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40";

export function Pagination({
  page,
  totalPages,
  onChange,
  libelle = "Pagination",
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  libelle?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={libelle} className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        className={`${bouton} border-border bg-surface text-text hover:border-primary/40`}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Précédent
      </button>
      {pagesAffichees(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-sm text-text-faint" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={`${bouton} ${p === page ? "border-primary bg-primary text-white" : "border-border bg-surface text-text hover:border-primary/40"}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className={`${bouton} border-border bg-surface text-text hover:border-primary/40`}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Suivant
      </button>
    </nav>
  );
}
