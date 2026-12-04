import type { NiveauCritere, TypeEtablissement } from "@/lib/types";

// Récapitulatif du catalogue officiel (ROADMAP_FORMATIONS_VERIFICATION.md §17.3-17.4).
// Texte repris tel quel des documents du client (dossier formations/) :
//   EH   : « Programmes de formation EH.docx », introductions des §1 à 3 et §4
//          (récapitulatif et organisation en sessions).
//   ESPC : « … – Manuel ESPC.docx », §1 (formations du personnel).
// Les volumes sont ceux des documents (« volume proposé »), pas une somme recalculée.

export interface TypeCritereRecap {
  niveau: NiveauCritere;
  titre: string;
  formations: number;
  heures: string | null;
  // Phrase du document sur la place de ce type dans la programmation.
  priorite: string;
}

export interface RecapitulatifFormations {
  messagePrincipal: string;
  types: TypeCritereRecap[];
  // Socle commun : détaillé jour par jour pour les EH (@dps/shared), décrit par
  // thèmes pour les ESPC.
  socle: { titre: string; texte: string };
  // Les parcours par métier n'existent que dans le document EH.
  parcoursDisponibles: boolean;
  noteProgrammation: string | null;
}

export const RECAPITULATIF_FORMATIONS: Record<TypeEtablissement, RecapitulatifFormations> = {
  EH: {
    messagePrincipal:
      "Aucun agent ne suit les 435 heures : un socle commun d'environ 40 heures concerne tout le personnel, le reste est ciblé par métier et par service.",
    types: [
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
    socle: {
      titre: "Socle commun pour tout le personnel (environ 40 h)",
      texte: "Le socle peut être suivi en une semaine à l'embauche, ou étalé sur 5 à 6 mois pour le personnel en poste.",
    },
    parcoursDisponibles: true,
    noteProgrammation:
      "Priorité suggérée : programmer d'abord les 17 formations de niveau essentiel, car le respect des 25 critères essentiels est la condition pour atteindre le premier niveau de l'échelle A.R.S.",
  },
  ESPC: {
    messagePrincipal:
      "Ne figurent ici que les formations que le manuel exige explicitement (personnel formé, registre de formation, programme de formation, exercice ou sensibilisation du personnel). Aucun critère avancé n'en exige.",
    types: [
      { niveau: "ESSENTIEL", titre: "Critères essentiels", formations: 7, heures: "50 h", priorite: "Critères essentiels – 7 formations, 50 h." },
      { niveau: "FONDAMENTAL", titre: "Critères fondamentaux", formations: 12, heures: "57 h", priorite: "Critères fondamentaux – 12 formations, 57 h." },
      { niveau: "AVANCE", titre: "Critères avancés", formations: 0, heures: null, priorite: "Aucun critère avancé n'en exige." },
    ],
    socle: {
      titre: "Socle commun à tout le personnel (environ 21 h)",
      texte:
        "Le socle commun à tout le personnel (orientation, plan d'urgence, incendie, hygiène des mains, notification, violence, non-fumeur) représente environ 21 h, soit 3 jours en regroupant les thèmes communs.",
    },
    parcoursDisponibles: false,
    noteProgrammation: null,
  },
};
