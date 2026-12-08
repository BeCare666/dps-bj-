// Tarifs des formations : prix par personne selon la taille du groupe et le
// niveau du critère (demande client du 08/12/2026).
//   Essentiel            : 5 000 (1 à 4), 3 000 (5 à 9), 2 000 FCFA (10 et plus)
//   Fondamental et avancé : 10 000 (1 à 4), 7 000 (5 à 9), 5 000 FCFA (10 et plus)
// Ce sont les valeurs par défaut, modifiables formation par formation dans l'admin.

// Les noms des champs datent des premières tranches (1 à 5, 6 à 10, plus de 10) ;
// ils sont conservés (colonnes en base, contrat API). Les bornes en vigueur sont
// celles de TRANCHES_TARIF_FORMATION.
export interface TarifsFormation {
  prixPersonne1a5: number;
  prixPersonne6a10: number;
  prixPersonne11Plus: number;
}

const TARIFS_ESSENTIEL: TarifsFormation = { prixPersonne1a5: 5000, prixPersonne6a10: 3000, prixPersonne11Plus: 2000 };
const TARIFS_FONDAMENTAL_AVANCE: TarifsFormation = { prixPersonne1a5: 10000, prixPersonne6a10: 7000, prixPersonne11Plus: 5000 };

// Formation sans niveau (hors catalogue officiel) : tarif essentiel, comme avant.
export function tarifsParDefaut(niveau?: string | null): TarifsFormation {
  return niveau === "FONDAMENTAL" || niveau === "AVANCE" ? TARIFS_FONDAMENTAL_AVANCE : TARIFS_ESSENTIEL;
}

// Plafond de saisie d'une réservation (contrôle de cohérence du formulaire).
export const PLACES_RESERVATION_MAX = 500;

export const TRANCHES_TARIF_FORMATION = [
  { cle: "prixPersonne1a5", libelle: "De 1 à 4 personnes", min: 1, max: 4 },
  { cle: "prixPersonne6a10", libelle: "De 5 à 9 personnes", min: 5, max: 9 },
  { cle: "prixPersonne11Plus", libelle: "10 personnes et plus", min: 10, max: null },
] as const satisfies readonly { cle: keyof TarifsFormation; libelle: string; min: number; max: number | null }[];

export function trancheTarif(nombrePlaces: number) {
  return TRANCHES_TARIF_FORMATION.find((t) => t.max === null || nombrePlaces <= t.max)!;
}

export function prixParPersonne(tarifs: TarifsFormation, nombrePlaces: number): number {
  return tarifs[trancheTarif(nombrePlaces).cle];
}

export function montantReservation(tarifs: TarifsFormation, nombrePlaces: number): number {
  return prixParPersonne(tarifs, nombrePlaces) * nombrePlaces;
}
