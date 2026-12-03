import type { BadgeVariant } from "@/components/ui/badge";
import type { DocumentTechnique, RubriqueDocumentTechnique, StatutDocumentTechnique, TypeEtablissement } from "./types";

// Bibliothèque des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md §16).
export const RUBRIQUES: RubriqueDocumentTechnique[] = ["PROCEDURE", "LIGNE_DIRECTRICE", "PROTOCOLE_SERVICE"];

// Intitulés des sections des documents ARS fournis (§2 et §3).
export function libelleRubrique(rubrique: RubriqueDocumentTechnique, categorie: TypeEtablissement): string {
  if (rubrique === "PROCEDURE") {
    return categorie === "EH" ? "Procédures, politiques et lignes directrices" : "Procédures, politiques et plans";
  }
  if (rubrique === "LIGNE_DIRECTRICE") return "Lignes directrices, protocoles et outils";
  return categorie === "EH" ? "Protocoles écrits par service" : "Protocoles écrits par fiche de contrôle";
}

export const STATUTS: { valeur: StatutDocumentTechnique; libelle: string; variante: BadgeVariant }[] = [
  { valeur: "A_REDIGER", libelle: "À rédiger", variante: "warning" },
  { valeur: "REDIGE", libelle: "Rédigé", variante: "info" },
  { valeur: "VALIDE", libelle: "Validé", variante: "primary" },
  { valeur: "DIFFUSE", libelle: "Diffusé", variante: "success" },
  { valeur: "NON_APPLICABLE", libelle: "Non applicable", variante: "neutral" },
];
export const STATUT = Object.fromEntries(STATUTS.map((s) => [s.valeur, s])) as Record<StatutDocumentTechnique, (typeof STATUTS)[number]>;
export const statutDe = (d: DocumentTechnique): StatutDocumentTechnique => d.suivi?.statut ?? "A_REDIGER";

