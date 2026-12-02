"use client";

import { Modal } from "@/components/ui/modal";
import { IconCheck } from "@/components/icons";
import type { TypeEtablissement } from "@/lib/types";

// Catégories ARS, libellés du glossaire du cahier des charges.
export const CATEGORIES_ARS: { type: TypeEtablissement; nom: string; exemples: string }[] = [
  { type: "EH", nom: "Établissement hospitalier", exemples: "Hôpitaux et centres hospitaliers" },
  { type: "ESPC", nom: "Établissement de soins de premiers contacts", exemples: "Centres de santé et structures de soins de premiers contacts" },
];

// Cartes de choix EH / ESPC. `details` ajoute une ligne propre au contexte
// (ex. nombre de formations du catalogue).
export function CartesCategorieArs({
  valeur,
  onChoisir,
  details,
}: {
  valeur?: TypeEtablissement | null;
  onChoisir: (type: TypeEtablissement) => void;
  details?: Partial<Record<TypeEtablissement, string>>;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CATEGORIES_ARS.map((c) => {
        const actif = valeur === c.type;
        return (
          <button
            key={c.type}
            type="button"
            aria-pressed={actif}
            onClick={() => onChoisir(c.type)}
            className={`group relative flex h-full flex-col rounded-[var(--radius-lg)] border p-4 text-left transition-[border-color,background-color,box-shadow] ${
              actif
                ? "border-primary bg-primary-soft/60 shadow-[var(--shadow-soft)]"
                : "border-border bg-surface hover:border-primary/40 hover:bg-bg-subtle"
            }`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-display text-2xl font-bold text-primary">{c.type}</span>
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                  actif ? "border-primary bg-primary text-white" : "border-border bg-surface text-transparent"
                }`}
              >
                <IconCheck width={12} height={12} strokeWidth={2.6} />
              </span>
            </span>
            <span className="mt-1 text-sm font-semibold leading-5 text-text">{c.nom}</span>
            <span className="mt-1 text-xs leading-5 text-text-muted">{c.exemples}</span>
            {details?.[c.type] && <span className="mt-3 text-xs font-medium text-primary">{details[c.type]}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Fenêtre qui demande la catégorie ARS de l'établissement (EH ou ESPC).
export function ModaleCategorieArs({
  open,
  onClose,
  onChoisir,
  valeur,
  titre = "Quelle est la catégorie ARS de votre établissement ?",
  description,
  details,
}: {
  open: boolean;
  onClose: () => void;
  onChoisir: (type: TypeEtablissement) => void;
  valeur?: TypeEtablissement | null;
  titre?: string;
  description?: string;
  details?: Partial<Record<TypeEtablissement, string>>;
}) {
  return (
    <Modal open={open} onClose={onClose} title={titre} description={description}>
      <CartesCategorieArs valeur={valeur} onChoisir={onChoisir} details={details} />
      <p className="mt-4 text-xs leading-5 text-text-faint">
        Les manuels de l&apos;ARS distinguent ces deux catégories : chacune a sa propre grille d&apos;auto-évaluation et ses
        propres formations.
      </p>
    </Modal>
  );
}
