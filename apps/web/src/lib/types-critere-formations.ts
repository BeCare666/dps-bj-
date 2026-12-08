import type { NiveauCritere, TypeEtablissement } from "@/lib/types";

// Types de critère du catalogue officiel (ROADMAP_FORMATIONS_VERIFICATION.md §17.4).
// Texte repris tel quel des documents du client (dossier formations/) :
//   EH   : « Programmes de formation EH.docx », introductions des §1 à 3.
//   ESPC : « … – Manuel ESPC.docx », §1 (formations du personnel).
// Les volumes sont ceux des documents (« volume proposé »), pas une somme recalculée.

export interface TypeCritere {
  niveau: NiveauCritere;
  titre: string;
  formations: number;
  heures: string | null;
  // Phrase du document sur la place de ce type dans la programmation.
  priorite: string;
}

export const TYPES_CRITERE: Record<TypeEtablissement, TypeCritere[]> = {
  EH: [
    {
      niveau: "ESSENTIEL",
      titre: "Critères essentiels",
      formations: 17,
      heures: "81 h",
      priorite:
        "Ce sont les formations à programmer en premier : les 25 critères essentiels doivent tous être respectés pour atteindre le premier niveau de l'échelle A.R.S.",
    },
    {
      niveau: "FONDAMENTAL",
      titre: "Critères fondamentaux",
      formations: 60,
      heures: "291,5 h",
      priorite:
        "Ces formations couvrent les normes de base ; elles se planifient sur 12 à 24 mois, en commençant par celles du socle commun.",
    },
    {
      niveau: "AVANCE",
      titre: "Critères avancés",
      formations: 8,
      heures: "62 h",
      priorite:
        "À engager une fois les critères essentiels et la majorité des fondamentaux respectés : ils permettent d'atteindre les niveaux 3 à 5 de l'échelle. Aucun critère avancé du domaine A ne demande de formation.",
    },
  ],
  ESPC: [
    { niveau: "ESSENTIEL", titre: "Critères essentiels", formations: 7, heures: "50 h", priorite: "Critères essentiels – 7 formations, 50 h." },
    { niveau: "FONDAMENTAL", titre: "Critères fondamentaux", formations: 12, heures: "57 h", priorite: "Critères fondamentaux – 12 formations, 57 h." },
    { niveau: "AVANCE", titre: "Critères avancés", formations: 0, heures: null, priorite: "Aucun critère avancé n'en exige." },
  ],
};
