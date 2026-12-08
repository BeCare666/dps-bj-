"use client";

import Link from "next/link";
import { PARCOURS_FORMATIONS_EH } from "@dps/shared";
import { IconArrowRight } from "@/components/icons";
import { LIBELLES_NIVEAU, PARCOURS } from "@/lib/catalogue-formations";
import type { Formation, NiveauCritere } from "@/lib/types";

// Parcours ciblés par métier (document EH uniquement) : les critères de chaque
// parcours alignés en trois colonnes, essentiel, fondamental et avancé
// (ROADMAP_FORMATIONS_VERIFICATION.md §19.2). Le niveau vient du catalogue.

const NIVEAUX: NiveauCritere[] = ["ESSENTIEL", "FONDAMENTAL", "AVANCE"];
const METIERS = PARCOURS.filter((p) => p.id !== "socle")
  .map((p, i) => ({ ...p, volumeHeures: PARCOURS_FORMATIONS_EH.parcours[i]!.volumeHeures }))
  .sort((a, b) => b.volumeHeures - a.volumeHeures);

export function ParcoursMetiers({
  formations,
  parcoursActif,
  onParcours,
}: {
  // Formations EH du catalogue.
  formations: Formation[];
  parcoursActif?: string;
  onParcours: (id: string | undefined) => void;
}) {
  return (
    <section aria-labelledby="titre-parcours" className="mt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">Ciblé par métier et par service</p>
      <h2 id="titre-parcours" className="mt-1 font-display text-xl font-semibold text-text">
        Parcours ciblés par métier (exemples)
      </h2>
      <ul className="mt-5 space-y-4">
        {METIERS.map((p) => {
          const actif = parcoursActif === p.id;
          const duParcours = formations.filter((f) => f.critere && p.criteres.includes(f.critere));
          return (
            <li
              key={p.id}
              className={`overflow-hidden rounded-[var(--radius-lg)] border bg-surface ${actif ? "border-primary" : "border-border"}`}
            >
              <div className="flex flex-col gap-3 border-b border-border bg-bg-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-text">{p.nom}</h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {p.criteres.length} formations · {p.volumeHeures.toLocaleString("fr-FR")} h
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={actif}
                  aria-label={`Voir les formations : ${p.nom}`}
                  onClick={() => onParcours(actif ? undefined : p.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-medium text-primary hover:underline sm:self-auto"
                >
                  {actif ? "Formations affichées" : "Voir les formations"}
                  <IconArrowRight width={14} height={14} />
                </button>
              </div>
              <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
                {NIVEAUX.map((niveau) => {
                  const liste = duParcours.filter((f) => f.niveau === niveau);
                  return (
                    <div key={niveau} className="min-w-0 px-5 py-4">
                      <h4 className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-primary">
                        {LIBELLES_NIVEAU[niveau]}
                        <span className="text-text-faint tabular-nums">{liste.length}</span>
                      </h4>
                      {liste.length === 0 ? (
                        <p className="mt-3 text-sm text-text-faint">Aucun critère</p>
                      ) : (
                        <ul className="mt-3 space-y-2">
                          {liste.map((f) => (
                            <li key={f.id}>
                              <Link href={`/formations/${f.id}`} className="group grid grid-cols-[4.25rem_minmax(0,1fr)] gap-2 text-sm leading-5">
                                <span className="font-mono text-xs font-semibold leading-5 text-primary">{f.critere}</span>
                                <span className="text-text-muted group-hover:text-text group-hover:underline">{f.titre}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
