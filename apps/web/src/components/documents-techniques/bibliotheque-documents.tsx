"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { IconDownload, IconFileText, IconSearch } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { LIBELLES_NIVEAU } from "@/lib/catalogue-formations";
import { formaterDate } from "@/lib/format";
import {
  deposerFichierAction,
  mettreAJourSuiviAction,
  retirerFichierAction,
  type EtatAction,
} from "@/lib/documents-techniques-actions";
import { libelleRubrique, RUBRIQUES, STATUT, statutDe, STATUTS } from "@/lib/documents-techniques";
import type {
  DocumentTechnique,
  NiveauCritere,
  RubriqueDocumentTechnique,
  StatutDocumentTechnique,
  TypeEtablissement,
} from "@/lib/types";

// Bibliothèque des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md §16).

const NIVEAUX: NiveauCritere[] = ["ESSENTIEL", "FONDAMENTAL", "AVANCE"];

const puce = (actif: boolean) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    actif ? "border-primary bg-primary text-white" : "border-border bg-surface text-text-muted hover:border-primary/40 hover:text-text"
  }`;
const champ =
  "w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary";

function sansAccents(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function formaterTaille(octets: number): string {
  return octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024)).toLocaleString("fr-FR")} Ko`
    : `${(octets / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

export function BibliothequeDocuments({ categorie, documents }: { categorie: TypeEtablissement; documents: DocumentTechnique[] }) {
  const [rubrique, setRubrique] = useState<RubriqueDocumentTechnique>("PROCEDURE");
  const [niveau, setNiveau] = useState<NiveauCritere | "">("");
  const [statut, setStatut] = useState<StatutDocumentTechnique | "">("");
  const [recherche, setRecherche] = useState("");
  const [ouvertId, setOuvertId] = useState<string | null>(null);

  const deLaRubrique = useMemo(() => documents.filter((d) => d.rubrique === rubrique), [documents, rubrique]);
  const niveauxPresents = NIVEAUX.filter((n) => deLaRubrique.some((d) => d.niveau === n));
  const visibles = useMemo(() => {
    const terme = sansAccents(recherche.trim());
    return deLaRubrique.filter(
      (d) =>
        (!niveau || d.niveau === niveau) &&
        (!statut || statutDe(d) === statut) &&
        (!terme || sansAccents(`${d.critere ?? ""} ${d.service ?? ""} ${d.titre} ${d.contenuMinimal ?? ""}`).includes(terme)),
    );
  }, [deLaRubrique, niveau, statut, recherche]);

  // Le document ouvert est relu dans les données fraîches après chaque enregistrement.
  const ouvert = documents.find((d) => d.id === ouvertId) ?? null;

  function changerRubrique(r: RubriqueDocumentTechnique) {
    setRubrique(r);
    setNiveau("");
  }

  return (
    <div className="min-w-0">
      <div className="scrollbar-fin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Rubriques">
        {RUBRIQUES.map((r) => (
          <button key={r} type="button" role="tab" aria-selected={rubrique === r} className={puce(rubrique === r)} onClick={() => changerRubrique(r)}>
            {libelleRubrique(r, categorie)} · {documents.filter((d) => d.rubrique === r).length}
          </button>
        ))}
      </div>

      <div className="mt-4 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <label className="relative block min-w-0">
          <span className="sr-only">Rechercher un document</span>
          <IconSearch width={16} height={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Critère, intitulé, contenu…"
            className={`${champ} pl-9`}
          />
        </label>
        {niveauxPresents.length > 0 ? (
          <label className="block">
            <span className="sr-only">Niveau du critère</span>
            <select value={niveau} onChange={(e) => setNiveau(e.target.value as NiveauCritere | "")} className={champ}>
              <option value="">Tous les niveaux</option>
              {niveauxPresents.map((n) => (
                <option key={n} value={n}>
                  {LIBELLES_NIVEAU[n]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span className="hidden sm:block" />
        )}
        <label className="block">
          <span className="sr-only">Statut</span>
          <select value={statut} onChange={(e) => setStatut(e.target.value as StatutDocumentTechnique | "")} className={champ}>
            <option value="">Tous les statuts</option>
            {STATUTS.filter((s) => s.valeur !== "NON_APPLICABLE" || rubrique === "PROTOCOLE_SERVICE").map((s) => (
              <option key={s.valeur} value={s.valeur}>
                {s.libelle}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-4 text-sm text-text-muted" aria-live="polite">
        <b className="text-text">{visibles.length}</b> document{visibles.length > 1 ? "s" : ""}
        {visibles.length !== deLaRubrique.length && ` sur ${deLaRubrique.length}`}
      </p>

      {visibles.length === 0 ? (
        <p className="mt-3 rounded-[var(--radius-lg)] border border-dashed border-border bg-surface px-5 py-8 text-center text-sm text-text-muted">
          Aucun document ne correspond à ces filtres.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
          {visibles.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => setOuvertId(d.id)}
                className="flex w-full items-start gap-4 px-4 py-3.5 text-left transition-colors hover:bg-bg-subtle focus-visible:bg-bg-subtle focus-visible:outline-none sm:px-5"
              >
                <span className="w-24 shrink-0 pt-0.5 font-mono text-xs font-semibold text-primary sm:w-28">
                  {d.critere ?? d.service ?? "—"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-medium leading-6 text-text">{d.rubrique === "PROTOCOLE_SERVICE" ? d.contenuMinimal : d.titre}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-faint">
                    {d.niveau && <span>{LIBELLES_NIVEAU[d.niveau]}</span>}
                    {d.rubrique === "LIGNE_DIRECTRICE" && d.contenuMinimal && <span className="line-clamp-1">{d.contenuMinimal}</span>}
                    {d.suivi?.fichierNom && (
                      <span className="inline-flex items-center gap-1 text-primary">
                        <IconFileText width={13} height={13} /> Fichier joint
                      </span>
                    )}
                  </span>
                </span>
                <Badge variant={STATUT[statutDe(d)].variante} className="shrink-0">
                  {STATUT[statutDe(d)].libelle}
                </Badge>
              </button>
            </li>
          ))}
        </ul>
      )}

      {ouvert && <FicheDocument key={ouvert.id} document={ouvert} categorie={categorie} onClose={() => setOuvertId(null)} />}
    </div>
  );
}

function BoutonEnvoi({ libelle, enCours }: { libelle: string; enCours: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
    >
      {pending ? enCours : libelle}
    </button>
  );
}

function useNotifierSucces(etat: EtatAction, message: string) {
  const { notifier } = useToast();
  useEffect(() => {
    if (etat.succes) notifier(message, "success");
  }, [etat, message, notifier]);
}

function FicheDocument({
  document: d,
  categorie,
  onClose,
}: {
  document: DocumentTechnique;
  categorie: TypeEtablissement;
  onClose: () => void;
}) {
  const [etatSuivi, actionSuivi] = useActionState(mettreAJourSuiviAction.bind(null, d.id), {} as EtatAction);
  const [etatFichier, actionFichier] = useActionState(deposerFichierAction.bind(null, d.id), {} as EtatAction);
  const [erreurRetrait, setErreurRetrait] = useState<string | null>(null);
  const [retraitEnCours, demarrerRetrait] = useTransition();
  const { notifier } = useToast();
  useNotifierSucces(etatSuivi, "Suivi du document enregistré.");
  useNotifierSucces(etatFichier, "Fichier enregistré.");

  const statutsPossibles = STATUTS.filter((s) => s.valeur !== "NON_APPLICABLE" || d.rubrique === "PROTOCOLE_SERVICE");
  const suivi = d.suivi;

  function retirer() {
    setErreurRetrait(null);
    demarrerRetrait(async () => {
      const resultat = await retirerFichierAction(d.id);
      if (resultat.erreur) setErreurRetrait(resultat.erreur);
      else notifier("Fichier retiré.", "success");
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      largeur="large"
      title={d.rubrique === "PROTOCOLE_SERVICE" ? `Protocoles écrits · ${d.service}` : d.titre}
      description={libelleRubrique(d.rubrique, categorie)}
    >
      <dl className="grid gap-3 rounded-[var(--radius-md)] bg-bg-subtle p-4 text-sm sm:grid-cols-3">
        {d.critere && (
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-text-faint">Critère</dt>
            <dd className="mt-0.5 font-mono font-semibold text-primary">{d.critere}</dd>
          </div>
        )}
        {d.niveau && (
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-text-faint">Niveau</dt>
            <dd className="mt-0.5 text-text">{LIBELLES_NIVEAU[d.niveau]}</dd>
          </div>
        )}
        {d.domaine && (
          <div className={d.critere && d.niveau ? "" : "sm:col-span-2"}>
            <dt className="text-xs font-medium uppercase tracking-wide text-text-faint">Domaine</dt>
            <dd className="mt-0.5 text-text">
              {d.domaineCode} · {d.domaine}
            </dd>
          </div>
        )}
        {d.contenuMinimal && (
          <div className="sm:col-span-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-text-faint">
              {d.rubrique === "PROTOCOLE_SERVICE" ? "Protocoles et procédures écrits" : "Contenu minimal précisé par le manuel"}
            </dt>
            <dd className="mt-0.5 leading-6 text-text">{d.contenuMinimal}</dd>
          </div>
        )}
      </dl>

      {/* Clé = dernière mise à jour : React réinitialise le formulaire après l'action ;
          il est reconstruit sur les valeurs enregistrées (sinon le statut revient à l'initial). */}
      <form key={suivi?.updatedAt ?? "nouveau"} action={actionSuivi} className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-text">
          Statut
          <select name="statut" defaultValue={suivi?.statut ?? "A_REDIGER"} className={champ}>
            {statutsPossibles.map((s) => (
              <option key={s.valeur} value={s.valeur}>
                {s.libelle}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-text">
          Date du document
          <input type="date" name="dateDocument" defaultValue={suivi?.dateDocument?.slice(0, 10) ?? ""} className={champ} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-text">
          Signataire
          <input type="text" name="signataire" maxLength={191} defaultValue={suivi?.signataire ?? ""} placeholder="Nom et fonction" className={champ} />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <BoutonEnvoi libelle="Enregistrer le suivi" enCours="Enregistrement…" />
          {etatSuivi.erreur && <p className="text-sm text-danger">{etatSuivi.erreur}</p>}
          {suivi?.misAJourPar && (
            <p className="text-xs text-text-faint">
              Mis à jour le {formaterDate(suivi.updatedAt)} par {suivi.misAJourPar.prenom} {suivi.misAJourPar.nom}
            </p>
          )}
        </div>
      </form>

      <section className="mt-6 border-t border-border pt-5" aria-labelledby={`fichier-${d.id}`}>
        <h3 id={`fichier-${d.id}`} className="text-sm font-semibold text-text">
          Fichier du document
        </h3>
        {suivi?.fichierUrl && suivi.fichierNom ? (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-border px-4 py-3">
            <IconFileText width={18} height={18} className="shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate text-sm text-text">
              {suivi.fichierNom}
              {suivi.fichierTaille ? <span className="text-text-faint"> · {formaterTaille(suivi.fichierTaille)}</span> : null}
            </span>
            <a
              href={suivi.fichierUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <IconDownload width={15} height={15} /> Ouvrir
            </a>
            <button type="button" onClick={retirer} disabled={retraitEnCours} className="text-sm font-medium text-danger hover:underline disabled:opacity-50">
              {retraitEnCours ? "Retrait…" : "Retirer"}
            </button>
          </div>
        ) : (
          <p className="mt-1 text-sm text-text-muted">Aucun fichier joint.</p>
        )}
        {erreurRetrait && <p className="mt-2 text-sm text-danger">{erreurRetrait}</p>}
        <form action={actionFichier} className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="file"
            name="fichier"
            required
            accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
            className="min-w-0 flex-1 text-sm text-text-muted file:mr-3 file:rounded-[var(--radius-md)] file:border-0 file:bg-primary-soft file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-primary"
          />
          <BoutonEnvoi libelle={suivi?.fichierNom ? "Remplacer" : "Envoyer"} enCours="Envoi…" />
        </form>
        <p className="mt-2 text-xs text-text-faint">PDF, Word (.doc, .docx), JPEG ou PNG · 4 Mo au maximum.</p>
        {etatFichier.erreur && <p className="mt-2 text-sm text-danger">{etatFichier.erreur}</p>}
      </section>
    </Modal>
  );
}
