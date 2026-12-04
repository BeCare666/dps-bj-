"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { PARCOURS_FORMATIONS_EH } from "@dps/shared";
import { IconArrowRight, IconFilter, IconSearch } from "@/components/icons";
import { CouvertureFormation } from "@/components/formations/couverture-formation";
import { Pagination } from "@/components/ui/pagination";
import {
  LIBELLES_NIVEAU,
  LIBELLES_TYPE,
  PARCOURS,
  TRANCHES_DUREE,
  TRIS,
  domainesDe,
  filtrerFormations,
  prixMinimum,
  type FiltresCatalogue,
} from "@/lib/catalogue-formations";
import { RECAPITULATIF_FORMATIONS } from "@/lib/recapitulatif-formations";
import { formaterFcfa } from "@/lib/format";
import { CartesCategorieArs, ModaleCategorieArs } from "@/components/categorie-ars/choix-categorie-ars";
import type { Formation, NiveauCritere, TypeEtablissement } from "@/lib/types";

const NIVEAUX: NiveauCritere[] = ["ESSENTIEL", "FONDAMENTAL", "AVANCE"];
// §17.5 — 12 formations par page (grille de 3 colonnes).
const PAR_PAGE = 12;

// Catégorie choisie par le visiteur, mémorisée dans le navigateur (stockage
// local, préférence d'affichage) pour ne pas la redemander à chaque visite.
const CLE_CATEGORIE = "dps.formations.categorieArs";

function lireCategorieMemorisee(): string | null {
  try {
    return localStorage.getItem(CLE_CATEGORIE);
  } catch {
    return null; // stockage indisponible (navigation privée)
  }
}
const sansAbonnement = () => () => {};

// §17.4 — le type de critère est toujours connu : sans paramètre, la liste
// s'ouvre sur les critères essentiels, à programmer en premier.
function lireFiltres(p: URLSearchParams): FiltresCatalogue & { niveau: NiveauCritere } {
  const niveau = p.get("niveau");
  return {
    type: p.get("type") === "ESPC" ? "ESPC" : "EH",
    niveau: NIVEAUX.includes(niveau as NiveauCritere) ? (niveau as NiveauCritere) : "ESSENTIEL",
    domaine: p.get("domaine") ?? undefined,
    parcours: p.get("parcours") ?? undefined,
    q: p.get("q") ?? undefined,
    public: p.get("public") ?? undefined,
    duree: p.get("duree") ?? undefined,
    tri: p.get("tri") ?? undefined,
  };
}

const puce = (actif: boolean) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    actif ? "border-primary bg-primary text-white" : "border-border bg-surface text-text-muted hover:border-primary/40 hover:text-text"
  }`;

const champ =
  "w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary";

export function CatalogueFormations({ formations }: { formations: Formation[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, demarrer] = useTransition();
  const filtres = lireFiltres(params);
  const typeDansUrl = params.get("type") === "EH" || params.get("type") === "ESPC";
  // « serveur » pendant le rendu serveur et l'hydratation : la fenêtre ne
  // s'ouvre qu'une fois le choix mémorisé lu dans le navigateur.
  const memorise = useSyncExternalStore(sansAbonnement, lireCategorieMemorisee, () => "serveur");
  const [modaleFermee, setModaleFermee] = useState(false);
  const modaleOuverte = !typeDansUrl && memorise !== "serveur" && memorise !== "EH" && memorise !== "ESPC" && !modaleFermee;
  const [avances, setAvances] = useState(Boolean(filtres.public || filtres.duree));
  const [recherche, setRecherche] = useState(filtres.q ?? "");
  const ancreListe = useRef<HTMLDivElement>(null);
  const recap = RECAPITULATIF_FORMATIONS[filtres.type];
  const parcoursChoisi = filtres.type === "EH" && filtres.parcours ? PARCOURS.find((p) => p.id === filtres.parcours) : undefined;
  // Parcours, socle ou recherche : la liste mélange les types de critère, elle
  // est alors groupée par type (chaque formation reste rangée sous son type).
  const modeGroupe = Boolean(parcoursChoisi || filtres.q);

  // Filtres conservés dans l'URL (partage, retour arrière). Tout changement de
  // filtre ramène à la première page.
  function modifier(changements: Record<string, string | undefined>, defiler = false) {
    const suivant = new URLSearchParams(params);
    if (!("page" in changements)) suivant.delete("page");
    for (const [cle, valeur] of Object.entries(changements)) {
      if (valeur) suivant.set(cle, valeur);
      else suivant.delete(cle);
    }
    const qs = suivant.toString();
    demarrer(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    if (defiler) ancreListe.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function choisirCategorie(type: TypeEtablissement) {
    try {
      localStorage.setItem(CLE_CATEGORIE, type);
    } catch {
      // Stockage indisponible (navigation privée) : le choix reste dans l'URL.
    }
    setModaleFermee(true);
    if (type !== filtres.type || !typeDansUrl) modifier({ type, domaine: undefined, parcours: undefined, niveau: undefined });
  }

  // Sans catégorie dans l'adresse : reprise du choix mémorisé, sinon la
  // fenêtre demande au visiteur s'il est un EH ou un ESPC.
  useEffect(() => {
    if (!typeDansUrl && (memorise === "EH" || memorise === "ESPC")) modifier({ type: memorise });
  }, [typeDansUrl, memorise]); // eslint-disable-line react-hooks/exhaustive-deps

  const duType = useMemo(() => formations.filter((f) => f.typeEtablissement === filtres.type), [formations, filtres.type]);
  // En mode groupé, tous les types ; sinon, le type de critère en cours.
  const resultats = useMemo(
    () => filtrerFormations(formations, { ...filtres, niveau: modeGroupe ? undefined : filtres.niveau }),
    [formations, params], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const domaines = useMemo(() => domainesDe(formations, filtres.type), [formations, filtres.type]);
  const autres = useMemo(() => formations.filter((f) => !f.typeEtablissement), [formations]);
  const parType = (t: TypeEtablissement) => formations.filter((f) => f.typeEtablissement === t).length;
  const filtresActifs = Boolean(filtres.domaine || filtres.parcours || filtres.q || filtres.public || filtres.duree);

  const totalPages = Math.max(1, Math.ceil(resultats.length / PAR_PAGE));
  const page = Math.min(Math.max(1, Number(params.get("page")) || 1), totalPages);
  const debut = (page - 1) * PAR_PAGE;
  const pageFormations = resultats.slice(debut, debut + PAR_PAGE);

  const typesDisponibles = recap.types.filter((t) => duType.some((f) => f.niveau === t.niveau));
  const indexType = typesDisponibles.findIndex((t) => t.niveau === filtres.niveau);
  const typeCourant = recap.types.find((t) => t.niveau === filtres.niveau)!;
  const typePrecedent = indexType > 0 ? typesDisponibles[indexType - 1] : undefined;
  const typeSuivant = indexType >= 0 ? typesDisponibles[indexType + 1] : undefined;

  return (
    <div>
      <ModaleCategorieArs
        open={modaleOuverte}
        onClose={() => setModaleFermee(true)}
        valeur={typeDansUrl ? filtres.type : null}
        onChoisir={choisirCategorie}
        description="Les formations exigées par l'ARS ne sont pas les mêmes pour un établissement hospitalier et pour un établissement de soins de premiers contacts."
        details={{ EH: `${parType("EH")} formations`, ESPC: `${parType("ESPC")} formations` }}
      />

      {/* Catégorie ARS : EH ou ESPC */}
      <section aria-labelledby="titre-categorie">
        <h2 id="titre-categorie" className="text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">
          Catégorie de votre établissement
        </h2>
        <div className="mt-3">
          <CartesCategorieArs
            valeur={typeDansUrl ? filtres.type : null}
            onChoisir={choisirCategorie}
            details={{ EH: `${parType("EH")} formations du manuel ARS EH`, ESPC: `${parType("ESPC")} formations du manuel ARS ESPC` }}
          />
        </div>
      </section>

      {/* §17.3 — Qui suit quelles formations ? */}
      <section aria-labelledby="titre-recap" className="mt-10 rounded-[var(--radius-xl)] border border-border bg-bg-subtle p-5 sm:p-7">
        <h2 id="titre-recap" className="font-display text-xl font-semibold text-text sm:text-2xl">
          Qui suit quelles formations ?
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-text-muted sm:text-base sm:leading-7">{recap.messagePrincipal}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-text-faint">
                <th className="py-2 pr-4 font-semibold">Type de critère</th>
                <th className="py-2 pr-4 text-right font-semibold">Formations</th>
                <th className="py-2 font-semibold">Volume proposé</th>
              </tr>
            </thead>
            <tbody>
              {recap.types.map((t) => (
                <tr key={t.niveau} className="border-b border-border/70 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-text">{t.titre}</td>
                  <td className="py-2.5 pr-4 text-right font-display font-semibold text-text">{t.formations}</td>
                  <td className="py-2.5 text-text-muted">{t.heures ?? "Aucune formation exigée"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`mt-7 grid gap-6 ${recap.parcoursDisponibles ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : ""}`}>
          <div className="min-w-0 rounded-[var(--radius-lg)] border border-border bg-surface p-5">
            <h3 className="font-display text-base font-semibold text-text">{recap.socle.titre}</h3>
            {filtres.type === "EH" && (
              <ol className="mt-3 space-y-2 text-sm leading-6 text-text-muted">
                {PARCOURS_FORMATIONS_EH.socle.etapes.map((e) => (
                  <li key={e.etape}>
                    <span className="font-semibold text-text">{e.etape}</span> – {e.libelle}
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-sm leading-6 text-text-muted">{recap.socle.texte}</p>
            {filtres.type === "EH" && (
              <button
                type="button"
                className={`mt-4 ${puce(filtres.parcours === "socle")} inline-flex items-center gap-2`}
                onClick={() => modifier({ parcours: "socle", q: undefined }, true)}
              >
                Voir les formations du socle
                <IconArrowRight width={14} height={14} />
              </button>
            )}
          </div>

          {recap.parcoursDisponibles && (
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-text">Parcours ciblés par métier (exemples)</h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {PARCOURS.filter((p) => p.id !== "socle").map((p, i) => {
                  const actif = filtres.parcours === p.id;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        aria-pressed={actif}
                        onClick={() => modifier({ parcours: actif ? undefined : p.id, q: undefined }, !actif)}
                        className={`flex h-full w-full flex-col rounded-[var(--radius-lg)] border p-4 text-left transition-colors ${
                          actif ? "border-primary bg-primary-soft" : "border-border bg-surface hover:border-primary/40"
                        }`}
                      >
                        <span className="text-sm font-semibold text-text">{p.nom}</span>
                        <span className="mt-1 text-xs text-text-muted">
                          {p.criteres.length} formations · {PARCOURS_FORMATIONS_EH.parcours[i]!.volumeHeures.toLocaleString("fr-FR")} h
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        {recap.noteProgrammation && <p className="mt-6 text-sm leading-6 text-text-muted">{recap.noteProgrammation}</p>}
      </section>

      <div ref={ancreListe} className="scroll-mt-24" />

      {/* §17.4 — navigation par type de critère, ou parcours choisi */}
      {parcoursChoisi ? (
        <div className="mt-10 flex flex-col gap-3 rounded-[var(--radius-lg)] border border-primary/30 bg-primary-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {parcoursChoisi.id === "socle" ? "Socle commun" : "Parcours par métier"}
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-text">{parcoursChoisi.nom}</p>
            <p className="mt-1 text-sm text-text-muted">Formations classées par type de critère.</p>
          </div>
          <button type="button" className={puce(false)} onClick={() => modifier({ parcours: undefined }, true)}>
            Revenir aux types de critère
          </button>
        </div>
      ) : (
        <nav aria-label="Types de critère" className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">Type de critère</p>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {recap.types.map((t, i) => {
              const disponible = duType.some((f) => f.niveau === t.niveau);
              const actif = !modeGroupe && filtres.niveau === t.niveau;
              return (
                <li key={t.niveau}>
                  <button
                    type="button"
                    disabled={!disponible}
                    aria-current={actif ? "step" : undefined}
                    onClick={() => modifier({ niveau: t.niveau === "ESSENTIEL" ? undefined : t.niveau, q: undefined }, true)}
                    className={`flex h-full w-full items-start gap-3 rounded-[var(--radius-lg)] border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      actif ? "border-primary bg-primary text-white shadow-[var(--shadow-card)]" : "border-border bg-surface hover:border-primary/40"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold ${
                        actif ? "bg-white text-primary" : "bg-primary-soft text-primary"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-sm font-semibold ${actif ? "text-white" : "text-text"}`}>{t.titre}</span>
                      <span className={`mt-0.5 block text-xs ${actif ? "text-white/80" : "text-text-muted"}`}>
                        {disponible ? `${duType.filter((f) => f.niveau === t.niveau).length} formations${t.heures ? ` · ${t.heures}` : ""}` : t.priorite}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!modeGroupe && typeCourant.formations > 0 && (
            <p className="mt-3 rounded-[var(--radius-md)] border-l-4 border-primary bg-surface px-4 py-3 text-sm leading-6 text-text-muted">
              <span className="font-semibold text-text">{typeCourant.titre} : </span>
              {typeCourant.priorite}
            </p>
          )}
        </nav>
      )}

      {/* Recherche, tri, filtres avancés */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          role="search"
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            modifier({ q: recherche.trim() || undefined, parcours: undefined });
          }}
        >
          <IconSearch width={17} height={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              if (e.target.value === "") modifier({ q: undefined });
            }}
            onBlur={() => recherche.trim() !== (filtres.q ?? "") && modifier({ q: recherche.trim() || undefined, parcours: undefined })}
            placeholder="Rechercher une formation, un critère (ex. C.2.1.1), un thème…"
            aria-label="Rechercher une formation"
            className={`${champ} pl-9`}
          />
        </form>
        <label className="flex items-center gap-2 text-sm text-text-muted">
          <span className="whitespace-nowrap">Trier par</span>
          <select value={filtres.tri ?? "critere"} onChange={(e) => modifier({ tri: e.target.value === "critere" ? undefined : e.target.value })} className={champ}>
            {TRIS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.libelle}
              </option>
            ))}
          </select>
        </label>
        <button type="button" aria-expanded={avances} onClick={() => setAvances(!avances)} className={`${puce(avances)} inline-flex items-center gap-2`}>
          <IconFilter width={15} height={15} />
          Filtres avancés
        </button>
      </div>

      {avances && (
        <div className="mt-3 grid gap-3 rounded-[var(--radius-lg)] border border-border bg-bg-subtle p-4 sm:grid-cols-3">
          <label className="text-sm text-text-muted">
            Public
            <input
              type="text"
              defaultValue={filtres.public ?? ""}
              onBlur={(e) => modifier({ public: e.target.value.trim() || undefined })}
              onKeyDown={(e) => e.key === "Enter" && modifier({ public: e.currentTarget.value.trim() || undefined })}
              placeholder="ex. infirmiers, sages-femmes"
              className={`${champ} mt-1`}
            />
          </label>
          <label className="text-sm text-text-muted">
            Durée
            <select value={filtres.duree ?? ""} onChange={(e) => modifier({ duree: e.target.value || undefined })} className={`${champ} mt-1`}>
              <option value="">Toutes</option>
              {TRANCHES_DUREE.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.libelle}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Domaine (à l'intérieur du type de critère) */}
      <div className="mt-6 min-w-0">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">Domaine</p>
        <div className="scrollbar-fin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" className={puce(!filtres.domaine)} onClick={() => modifier({ domaine: undefined })}>
            Tous
          </button>
          {domaines.map((d) => (
            <button key={d.code} type="button" title={d.nom} className={puce(filtres.domaine === d.code)} onClick={() => modifier({ domaine: d.code })}>
              {d.code} · {d.nom}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-text-muted" aria-live="polite">
          {resultats.length === 0 ? (
            "Aucune formation"
          ) : modeGroupe ? (
            <>
              <span className="font-semibold text-text">
                {resultats.length} formation{resultats.length > 1 ? "s" : ""}
              </span>{" "}
              pour les {LIBELLES_TYPE[filtres.type].replace(/^É/, "é")}
            </>
          ) : (
            <>
              {typeCourant.titre} · formations <span className="font-semibold text-text">{debut + 1}</span> à{" "}
              <span className="font-semibold text-text">{debut + pageFormations.length}</span> sur{" "}
              <span className="font-semibold text-text">{resultats.length}</span>
            </>
          )}
        </p>
        {filtresActifs && (
          <button
            type="button"
            className="text-sm font-medium text-primary hover:underline"
            onClick={() => {
              setRecherche("");
              modifier({ domaine: undefined, parcours: undefined, q: undefined, public: undefined, duree: undefined });
            }}
          >
            Effacer les filtres
          </button>
        )}
      </div>

      {resultats.length === 0 ? (
        <p className="mt-4 rounded-[var(--radius-lg)] border border-dashed border-border bg-bg-subtle px-6 py-10 text-center text-sm text-text-muted">
          Aucune formation ne correspond à ces critères.
        </p>
      ) : modeGroupe ? (
        // Parcours, socle ou recherche : un groupe par type de critère.
        recap.types
          .map((t) => ({ t, liste: resultats.filter((f) => f.niveau === t.niveau) }))
          .filter(({ liste }) => liste.length > 0)
          .map(({ t, liste }) => (
            <section key={t.niveau} className="mt-8" aria-label={t.titre}>
              <h3 className="flex items-baseline gap-2 border-b border-border pb-2 font-display text-lg font-semibold text-text">
                {t.titre}
                <span className="text-sm font-medium text-text-muted">· {liste.length}</span>
              </h3>
              <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {liste.map((f) => (
                  <li key={f.id}>
                    <CarteFormation formation={f} />
                  </li>
                ))}
              </ul>
            </section>
          ))
      ) : (
        <>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pageFormations.map((f) => (
              <li key={f.id}>
                <CarteFormation formation={f} />
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={(p) => modifier({ page: p > 1 ? String(p) : undefined }, true)}
              libelle="Pages des formations"
            />
          </div>
          {(typePrecedent || typeSuivant) && (
            <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
              {typePrecedent ? (
                <button
                  type="button"
                  className="text-left text-sm font-medium text-primary hover:underline"
                  onClick={() => modifier({ niveau: typePrecedent.niveau === "ESSENTIEL" ? undefined : typePrecedent.niveau }, true)}
                >
                  ← Type précédent : {typePrecedent.titre}
                </button>
              ) : (
                <span />
              )}
              {typeSuivant && (
                <button
                  type="button"
                  className={`${puce(true)} inline-flex items-center justify-center gap-2 py-2.5`}
                  onClick={() => modifier({ niveau: typeSuivant.niveau }, true)}
                >
                  Type suivant : {typeSuivant.titre} ({duType.filter((f) => f.niveau === typeSuivant.niveau).length} formations)
                  <IconArrowRight width={15} height={15} />
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Formations créées dans l'admin hors catalogue officiel (sans type). */}
      {autres.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-xl font-semibold text-text">Autres formations DSP</h2>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {autres.map((f) => (
              <li key={f.id}>
                <CarteFormation formation={f} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function CarteFormation({ formation: f }: { formation: Formation }) {
  const prix = prixMinimum(f);
  const prochaine = f.sessions?.[0];
  return (
    <Link
      href={`/formations/${f.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-[border-color,box-shadow] hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
    >
      <div className="h-36 shrink-0">
        <CouvertureFormation formation={f} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-text-faint">
          {f.critere && <span className="font-mono font-semibold text-primary">{f.critere}</span>}
          {f.niveau && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-primary">{LIBELLES_NIVEAU[f.niveau]}</span>}
          {f.dureeLibelle && <span>{f.dureeLibelle}</span>}
        </div>
        <h2 className="mt-2 font-display text-base font-semibold leading-snug text-text">{f.titre}</h2>
        {f.publicCible && <p className="mt-2 line-clamp-2 text-sm leading-6 text-text-muted">{f.publicCible}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-text-faint">À partir de</span>
            <p className="font-display text-lg font-bold text-primary">
              {formaterFcfa(prix)} <span className="text-xs font-medium text-text-muted">/ personne</span>
            </p>
          </div>
          {prochaine && (
            <span className="text-right text-xs text-text-muted">
              Prochaine session
              <br />
              {new Date(prochaine.debut).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Africa/Porto-Novo" })}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
