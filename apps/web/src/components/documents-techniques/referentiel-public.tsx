"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { IconSearch } from "@/components/icons";
import { Pagination } from "@/components/ui/pagination";
import { CartesCategorieArs } from "@/components/categorie-ars/choix-categorie-ars";
import { LIBELLES_NIVEAU } from "@/lib/catalogue-formations";
import { libelleRubrique, RUBRIQUES } from "@/lib/documents-techniques";
import type { DocumentReferentiel, NiveauCritere, RubriqueDocumentTechnique, TypeEtablissement } from "@/lib/types";

// Référentiel public des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md
// §17.2) : catégorie, rubrique et niveau dans l'adresse (partage, retour arrière).

const NIVEAUX: NiveauCritere[] = ["ESSENTIEL", "FONDAMENTAL", "AVANCE"];
const PAR_PAGE = 20;

const puce = (actif: boolean) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    actif ? "border-primary bg-primary text-white" : "border-border bg-surface text-text-muted hover:border-primary/40 hover:text-text"
  }`;

function sansAccents(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function ReferentielDocumentsPublic({ documents }: { documents: DocumentReferentiel[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const haut = useRef<HTMLDivElement>(null);
  const [recherche, setRecherche] = useState("");

  const type: TypeEtablissement = params.get("type") === "ESPC" ? "ESPC" : "EH";
  const rubrique = (RUBRIQUES as string[]).includes(params.get("rubrique") ?? "")
    ? (params.get("rubrique") as RubriqueDocumentTechnique)
    : "PROCEDURE";
  const niveau = NIVEAUX.includes(params.get("niveau") as NiveauCritere) ? (params.get("niveau") as NiveauCritere) : null;
  const page = Math.max(1, Number(params.get("page")) || 1);

  function modifier(changements: Record<string, string | undefined>, defiler = false) {
    const suivant = new URLSearchParams(params);
    for (const [cle, valeur] of Object.entries(changements)) {
      if (valeur) suivant.set(cle, valeur);
      else suivant.delete(cle);
    }
    const qs = suivant.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    if (defiler) haut.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const deLaCategorie = useMemo(() => documents.filter((d) => d.typeEtablissement === type), [documents, type]);
  const deLaRubrique = useMemo(() => deLaCategorie.filter((d) => d.rubrique === rubrique), [deLaCategorie, rubrique]);
  const niveauxPresents = NIVEAUX.filter((n) => deLaRubrique.some((d) => d.niveau === n));
  const visibles = useMemo(() => {
    const terme = sansAccents(recherche.trim());
    return deLaRubrique.filter(
      (d) =>
        (!niveau || d.niveau === niveau) &&
        (!terme || sansAccents(`${d.critere ?? ""} ${d.service ?? ""} ${d.titre} ${d.contenuMinimal ?? ""}`).includes(terme)),
    );
  }, [deLaRubrique, niveau, recherche]);

  const totalPages = Math.max(1, Math.ceil(visibles.length / PAR_PAGE));
  const pageCourante = Math.min(page, totalPages);
  const debut = (pageCourante - 1) * PAR_PAGE;
  const pageDocs = visibles.slice(debut, debut + PAR_PAGE);
  const parType = (t: TypeEtablissement) => documents.filter((d) => d.typeEtablissement === t).length;

  return (
    <div className="min-w-0">
      <section aria-labelledby="titre-categorie">
        <h2 id="titre-categorie" className="text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">
          Catégorie de l&apos;établissement
        </h2>
        <div className="mt-3">
          <CartesCategorieArs
            valeur={type}
            onChoisir={(t) => modifier({ type: t, rubrique: undefined, niveau: undefined, page: undefined })}
            details={{ EH: `${parType("EH")} documents du manuel ARS EH`, ESPC: `${parType("ESPC")} documents du manuel ARS ESPC` }}
          />
        </div>
      </section>

      <div ref={haut} className="scroll-mt-24" />
      <div className="scrollbar-fin -mx-1 mt-8 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Rubriques">
        {RUBRIQUES.map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={rubrique === r}
            className={puce(rubrique === r)}
            onClick={() => modifier({ rubrique: r === "PROCEDURE" ? undefined : r, niveau: undefined, page: undefined })}
          >
            {libelleRubrique(r, type)} · {deLaCategorie.filter((d) => d.rubrique === r).length}
          </button>
        ))}
      </div>

      <div className="mt-4 flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
        {niveauxPresents.length > 0 && (
          <div className="scrollbar-fin -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1" aria-label="Niveau du critère">
            <button type="button" className={puce(!niveau)} onClick={() => modifier({ niveau: undefined, page: undefined })}>
              Tous les niveaux
            </button>
            {niveauxPresents.map((n) => (
              <button key={n} type="button" className={puce(niveau === n)} onClick={() => modifier({ niveau: n, page: undefined })}>
                {LIBELLES_NIVEAU[n]} · {deLaRubrique.filter((d) => d.niveau === n).length}
              </button>
            ))}
          </div>
        )}
        <label className="relative block min-w-0 lg:ml-auto lg:w-80">
          <span className="sr-only">Rechercher un document</span>
          <IconSearch width={16} height={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              if (page !== 1) modifier({ page: undefined });
            }}
            placeholder="Critère, intitulé, contenu…"
            className="w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 pl-9 text-sm text-text outline-none focus:border-primary"
          />
        </label>
      </div>

      <p className="mt-5 text-sm text-text-muted" aria-live="polite">
        {visibles.length === 0 ? (
          "Aucun document"
        ) : (
          <>
            Documents <b className="text-text">{debut + 1}</b> à <b className="text-text">{debut + pageDocs.length}</b> sur{" "}
            <b className="text-text">{visibles.length}</b>
          </>
        )}
      </p>

      {visibles.length === 0 ? (
        <p className="mt-3 rounded-[var(--radius-lg)] border border-dashed border-border bg-bg-subtle px-5 py-8 text-center text-sm text-text-muted">
          Aucun document ne correspond à ces filtres.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
          {pageDocs.map((d) => (
            <li key={d.id}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-start gap-4 px-4 py-3.5 hover:bg-bg-subtle sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="w-24 shrink-0 pt-0.5 font-mono text-xs font-semibold text-primary sm:w-28">{d.critere ?? d.service ?? "—"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium leading-6 text-text">
                      {d.rubrique === "PROTOCOLE_SERVICE" ? `Protocoles écrits · ${d.service}` : d.titre}
                    </span>
                    {d.niveau && <span className="mt-0.5 block text-xs text-text-faint">{LIBELLES_NIVEAU[d.niveau]}</span>}
                  </span>
                  {(d.contenuMinimal || d.domaine) && (
                    <span aria-hidden="true" className="shrink-0 pt-0.5 text-text-faint transition-transform group-open:rotate-90">
                      ›
                    </span>
                  )}
                </summary>
                {(d.contenuMinimal || d.domaine) && (
                  <div className="space-y-2 border-t border-border bg-bg-subtle px-4 py-3 text-sm leading-6 text-text sm:pl-[9.25rem] sm:pr-5">
                    {d.domaine && (
                      <p className="text-xs text-text-faint">
                        Domaine {d.domaineCode} · {d.domaine}
                      </p>
                    )}
                    {d.contenuMinimal && (
                      <p>
                        <span className="font-medium">
                          {d.rubrique === "PROTOCOLE_SERVICE" ? "Protocoles et procédures écrits : " : "Contenu minimal précisé par le manuel : "}
                        </span>
                        {d.contenuMinimal}
                      </p>
                    )}
                  </div>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6">
        <Pagination page={pageCourante} totalPages={totalPages} onChange={(p) => modifier({ page: p > 1 ? String(p) : undefined }, true)} libelle="Pages des documents" />
      </div>
    </div>
  );
}
