"use client";

import type { CSSProperties, ReactNode } from "react";
import { PARCOURS_FORMATIONS_EH } from "@dps/shared";
import { IconArrowRight } from "@/components/icons";
import { PARCOURS } from "@/lib/catalogue-formations";
import { RECAPITULATIF_FORMATIONS } from "@/lib/recapitulatif-formations";
import type { Formation, NiveauCritere, TypeEtablissement } from "@/lib/types";

// Récapitulatif « Qui suit quelles formations ? » (ROADMAP_FORMATIONS_VERIFICATION.md
// §18). Textes et volumes : documents du client (lib/recapitulatif-formations.ts,
// @dps/shared) ; effectifs par domaine et par parcours : calculés sur le catalogue
// importé (identiques au tableau du §4 du document EH).

// Rampe ordinale d'un seul bleu, validée (skill dataviz, --ordinal) : du type le
// plus exigé au plus avancé.
const TEINTE_TYPE: Record<NiveauCritere, { fond: string; texte: string; nom: string }> = {
  ESSENTIEL: { fond: "#0e3d7e", texte: "#ffffff", nom: "Essentiels" },
  FONDAMENTAL: { fond: "#2370cd", texte: "#ffffff", nom: "Fondamentaux" },
  AVANCE: { fond: "#6aabf1", texte: "#0a1a38", nom: "Avancés" },
};
// Rampe séquentielle (même bleu) pour la grille par domaine : plus foncé = plus de formations.
const RAMPE = ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"];
const DOMAINES = ["A", "B", "C", "D", "E"];
const NOMS_DOMAINE_EH: Record<string, string> = {
  A: "Direction et gestion",
  B: "Implication des patients et du public",
  C: "Pratiques cliniques sécurisées",
  D: "Environnement sécurisé",
  E: "Apprentissage continu",
};

const heuresEnNombre = (h: string | null) => (h ? Number(h.replace(",", ".").replace(/[^\d.]/g, "")) : 0);
const fr = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
// Durée d'une étape du socle, lue dans son libellé (« … : 8,5 h. »).
const heuresEtape = (libelle: string) => Number((libelle.match(/:\s*([\d,]+)\s*h/)?.[1] ?? "0").replace(",", "."));

// Infobulle au survol et au focus clavier.
function Infobulle({
  contenu,
  children,
  className = "",
  style,
}: {
  contenu: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span className={`group/info relative ${className}`} style={style} tabIndex={0}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 hidden w-max max-w-64 -translate-x-1/2 rounded-[var(--radius-md)] bg-navy-deep px-3 py-2 text-xs leading-5 text-white shadow-lg group-hover/info:block group-focus/info:block"
      >
        {contenu}
      </span>
    </span>
  );
}

function Carte({ surTitre, titre, children, className = "" }: { surTitre: string; titre: string; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-[var(--radius-xl)] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6 ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{surTitre}</p>
      <h3 className="mt-1 font-display text-lg font-semibold text-text">{titre}</h3>
      {children}
    </section>
  );
}

export function RecapitulatifFormations({
  type,
  formations,
  parcoursActif,
  onParcours,
}: {
  type: TypeEtablissement;
  formations: Formation[];
  parcoursActif?: string;
  onParcours: (id: string | undefined) => void;
}) {
  const recap = RECAPITULATIF_FORMATIONS[type];
  const types = recap.types;
  const totalFormations = types.reduce((s, t) => s + t.formations, 0);
  const totalHeures = types.reduce((s, t) => s + heuresEnNombre(t.heures), 0);
  const typesAvecHeures = types.filter((t) => heuresEnNombre(t.heures) > 0);
  const niveauDe = new Map(formations.map((f) => [f.critere, f.niveau]));

  // Grille type × domaine, depuis le catalogue.
  const compte = (n: NiveauCritere, d: string) => formations.filter((f) => f.niveau === n && f.domaineCode === d).length;
  const maxCellule = Math.max(1, ...types.flatMap((t) => DOMAINES.map((d) => compte(t.niveau, d))));
  const nomDomaine = (d: string) => formations.find((f) => f.domaineCode === d)?.domaine ?? NOMS_DOMAINE_EH[d] ?? d;

  const etapesSocle = PARCOURS_FORMATIONS_EH.socle.etapes.map((e) => ({ ...e, heures: heuresEtape(e.libelle) }));
  const heuresSocle = etapesSocle.reduce((s, e) => s + e.heures, 0);
  const criteresSocle = etapesSocle.flatMap((e) => e.criteres).length;

  const parcours = PARCOURS_FORMATIONS_EH.parcours
    .map((p, i) => ({
      ...p,
      id: PARCOURS.filter((x) => x.id !== "socle")[i]!.id,
      parType: types.map((t) => ({ t, n: p.criteres.filter((c) => niveauDe.get(c) === t.niveau).length })),
    }))
    .sort((a, b) => b.volumeHeures - a.volumeHeures);
  const maxParcours = Math.max(...parcours.map((p) => p.volumeHeures));

  const chiffres =
    type === "EH"
      ? [
          { valeur: fr(totalFormations), libelle: "formations exigées par le manuel ARS EH" },
          { valeur: `${fr(totalHeures)} h`, libelle: "de contenus distincts proposés" },
          { valeur: "≈ 40 h", libelle: "de socle commun pour tout le personnel" },
          { valeur: String(PARCOURS_FORMATIONS_EH.parcours.length), libelle: "parcours ciblés par métier" },
        ]
      : [
          { valeur: fr(totalFormations), libelle: "formations exigées par le manuel ARS ESPC" },
          { valeur: `${fr(totalHeures)} h`, libelle: "proposées (50 h essentiels + 57 h fondamentaux)" },
          { valeur: "≈ 21 h", libelle: "de socle commun à tout le personnel" },
          { valeur: "0", libelle: "formation exigée par les critères avancés" },
        ];

  return (
    <section aria-labelledby="titre-recap" className="mt-10">
      {/* Bandeau : message du document et chiffres clés */}
      <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-navy-deep px-5 pb-24 pt-8 text-white sm:px-8 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_20rem_at_90%_-20%,rgba(51,140,237,0.35),transparent_70%),radial-gradient(30rem_18rem_at_0%_120%,rgba(22,87,204,0.35),transparent_70%)]"
        />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
            Récapitulatif du programme · {type === "EH" ? "Établissements hospitaliers" : "Établissements de soins de premiers contacts"}
          </p>
          <h2 id="titre-recap" className="mt-2 max-w-3xl font-display text-2xl font-bold leading-tight sm:text-4xl">
            Qui suit quelles formations{" "}?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">{recap.messagePrincipal}</p>
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-white/10 bg-white/10 lg:grid-cols-4">
            {chiffres.map((c) => (
              <div key={c.libelle} className="bg-navy-deep/80 px-4 py-4 backdrop-blur-sm sm:px-5">
                <dd className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{c.valeur}</dd>
                <dt className="mt-1 text-xs leading-5 text-white/65">{c.libelle}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="relative -mt-16 grid gap-5 px-2 sm:px-4 lg:grid-cols-12">
        {/* Volume par type de critère : barre segmentée */}
        <Carte surTitre="Volume proposé" titre="Répartition par type de critère" className="lg:col-span-7">
          <div
            className="mt-5 flex h-7 w-full gap-0.5"
            role="img"
            aria-label={typesAvecHeures.map((t) => `${t.titre} : ${t.formations} formations, ${t.heures}`).join(" ; ")}
          >
            {typesAvecHeures.map((t) => {
              const h = heuresEnNombre(t.heures);
              const part = Math.round((h / totalHeures) * 100);
              const teinte = TEINTE_TYPE[t.niveau];
              return (
                <Infobulle
                  key={t.niveau}
                  className="block h-full min-w-0 outline-none"
                  style={{ flex: `${h} 1 0%` }}
                  contenu={
                    <>
                      <b>{t.titre}</b>
                      <br />
                      {t.formations} formations · {t.heures} · {part} %
                    </>
                  }
                >
                  <span
                    className="flex h-full items-center overflow-hidden whitespace-nowrap rounded-[4px] px-2 text-xs font-semibold"
                    style={{ background: teinte.fond, color: teinte.texte }}
                  >
                    {/* Part imprimée seulement si le bloc est assez large (mobile : 16 % et plus). */}
                    {part >= 9 && <span className={part < 16 ? "hidden sm:inline" : ""}>{part}{" "}%</span>}
                  </span>
                </Infobulle>
              );
            })}
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {types.map((t) => (
              <li key={t.niveau} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 rounded-[3px]" style={{ background: TEINTE_TYPE[t.niveau].fond }} />
                <span>
                  <span className="block text-sm font-semibold text-text">{t.titre}</span>
                  <span className="block text-xs text-text-muted">
                    {t.formations > 0 ? `${t.formations} formations · ${t.heures}` : "Aucune formation exigée"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <ol className="mt-6 space-y-2 border-t border-border pt-5">
            {types.map((t, i) => (
              <li key={t.niveau} className="flex gap-3 text-sm leading-6 text-text-muted">
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{ background: TEINTE_TYPE[t.niveau].fond, color: TEINTE_TYPE[t.niveau].texte }}
                >
                  {i + 1}
                </span>
                <span>{t.priorite}</span>
              </li>
            ))}
          </ol>
        </Carte>

        {/* Grille type × domaine */}
        <Carte surTitre="Où portent les formations" titre="Formations par domaine" className="lg:col-span-5">
          <table className="mt-5 w-full table-fixed border-separate border-spacing-1 text-center text-sm">
            <caption className="sr-only">Nombre de formations par type de critère et par domaine</caption>
            <thead>
              <tr>
                <th className="w-[34%]" />
                {DOMAINES.map((d) => (
                  <th key={d} scope="col" className="pb-1 text-xs font-semibold text-text-muted">
                    <Infobulle contenu={`Domaine ${d} · ${nomDomaine(d)}`} className="cursor-help outline-none">
                      {d}
                    </Infobulle>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.niveau}>
                  <th scope="row" className="pr-1 text-left text-xs font-medium text-text">
                    {TEINTE_TYPE[t.niveau].nom}
                  </th>
                  {DOMAINES.map((d) => {
                    const n = compte(t.niveau, d);
                    const fond = n === 0 ? undefined : RAMPE[Math.min(RAMPE.length - 1, Math.round(((n - 1) / Math.max(1, maxCellule - 1)) * (RAMPE.length - 1)))];
                    const clair = n === 0 || RAMPE.indexOf(fond!) < 3;
                    return (
                      <td key={d} className="p-0">
                        <Infobulle
                          className="block outline-none"
                          contenu={`${t.titre} · domaine ${d} (${nomDomaine(d)}) : ${n === 0 ? "aucune formation" : `${n} formation${n > 1 ? "s" : ""}`}`}
                        >
                          <span
                            className={`flex h-10 items-center justify-center rounded-[4px] font-display text-sm font-semibold ${
                              n === 0 ? "border border-dashed border-border text-text-faint" : ""
                            }`}
                            style={n === 0 ? undefined : { background: fond, color: clair ? "#0a1a38" : "#ffffff" }}
                          >
                            {n === 0 ? "–" : n}
                          </span>
                        </Infobulle>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex items-center gap-2 text-xs text-text-faint">
            <span>Moins</span>
            <span className="flex flex-1 gap-0.5">
              {RAMPE.map((c) => (
                <span key={c} className="h-2 flex-1 rounded-[2px]" style={{ background: c }} />
              ))}
            </span>
            <span>Plus</span>
          </div>
          <dl className="mt-4 grid gap-1 text-xs text-text-muted">
            {DOMAINES.filter((d) => formations.some((f) => f.domaineCode === d)).map((d) => (
              <div key={d} className="flex gap-2">
                <dt className="w-4 font-semibold text-text">{d}</dt>
                <dd>{nomDomaine(d)}</dd>
              </div>
            ))}
          </dl>
        </Carte>

        {/* Socle commun */}
        <Carte surTitre="Pour tout le personnel" titre={recap.socle.titre} className="lg:col-span-12">
          {type === "EH" ? (
            <>
              <div className="mt-5 flex h-9 w-full gap-0.5" role="img" aria-label={etapesSocle.map((e) => `${e.etape} : ${fr(e.heures)} h`).join(" ; ")}>
                {etapesSocle.map((e, i) => (
                  <Infobulle key={e.etape} className="block h-full min-w-0 outline-none" style={{ flex: `${e.heures} 1 0%` }} contenu={e.libelle}>
                    <span
                      className="flex h-full items-center justify-center overflow-hidden whitespace-nowrap rounded-[4px] px-1 text-xs font-semibold text-white"
                      style={{ background: i % 2 === 0 ? "#1757ac" : "#2370cd" }}
                    >
                      {/* Mobile : les heures seules ; écran large : l'étape et ses heures. */}
                      <span className={e.heures >= 5 ? "" : "hidden sm:inline"}>
                        {e.heures >= 5 && <span className="hidden md:inline">{e.etape} · </span>}
                        {fr(e.heures)}{" "}h
                      </span>
                    </span>
                  </Infobulle>
                ))}
              </div>
              <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {etapesSocle.map((e) => (
                  <li key={e.etape} className="rounded-[var(--radius-lg)] border border-border bg-bg-subtle p-4">
                    <p className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-sm font-bold text-text">{e.etape}</span>
                      <span className="text-xs font-semibold text-primary">{fr(e.heures)} h</span>
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-text-muted">{e.libelle.replace(/\s*:\s*[\d,]+\s*h.*$/, "")}</p>
                    <p className="mt-2 flex flex-wrap gap-1.5">
                      {e.criteres.map((c) => (
                        <span key={c} className="rounded-full bg-primary-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {c}
                        </span>
                      ))}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-text-muted">
                  {fr(heuresSocle)} h · {criteresSocle} critères. {recap.socle.texte}
                </p>
                <button
                  type="button"
                  aria-pressed={parcoursActif === "socle"}
                  onClick={() => onParcours(parcoursActif === "socle" ? undefined : "socle")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  {parcoursActif === "socle" ? "Formations du socle affichées" : "Voir les formations du socle"}
                  <IconArrowRight width={14} height={14} />
                </button>
              </div>
            </>
          ) : (
            <p className="mt-4 max-w-3xl text-sm leading-6 text-text-muted">{recap.socle.texte}</p>
          )}
        </Carte>

        {/* Parcours par métier (document EH uniquement) */}
        {recap.parcoursDisponibles && (
          <Carte surTitre="Ciblé par métier et par service" titre="Parcours ciblés par métier (exemples)" className="lg:col-span-12">
            <p className="mt-1 text-sm text-text-muted">Volume de chaque parcours ; cliquez pour afficher ses formations.</p>
            <ul className="mt-5 space-y-2">
              {parcours.map((p) => {
                const actif = parcoursActif === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-pressed={actif}
                      onClick={() => onParcours(actif ? undefined : p.id)}
                      className={`grid w-full gap-x-4 gap-y-1.5 rounded-[var(--radius-lg)] border px-4 py-3 text-left transition-colors sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)_auto] sm:items-center ${
                        actif ? "border-primary bg-primary-soft" : "border-transparent hover:border-border hover:bg-bg-subtle"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-text">{p.nom}</span>
                        <span className="block text-xs text-text-muted">
                          {p.criteres.length} formations ·{" "}
                          {p.parType
                            .filter((x) => x.n > 0)
                            .map((x) => `${x.n} ${TEINTE_TYPE[x.t.niveau].nom.toLowerCase()}`)
                            .join(" · ")}
                        </span>
                      </span>
                      <span className="flex h-3 min-w-0 items-center rounded-full bg-bg-subtle">
                        <span className="h-3 rounded-full bg-primary" style={{ width: `${(p.volumeHeures / maxParcours) * 100}%` }} />
                      </span>
                      <span className="font-display text-base font-bold text-text sm:text-right">{fr(p.volumeHeures)} h</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Carte>
        )}
      </div>

      {recap.noteProgrammation && (
        <p className="mx-2 mt-5 rounded-[var(--radius-lg)] border border-primary/20 bg-primary-soft px-5 py-4 text-sm leading-6 text-text sm:mx-4">
          {recap.noteProgrammation}
        </p>
      )}
    </section>
  );
}
