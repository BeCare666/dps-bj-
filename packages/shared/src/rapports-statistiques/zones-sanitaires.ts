import type { CodeDepartement } from "./periodes.js";

// Les 34 zones sanitaires du Bénin (ZONES_SANITAIRES.md à la racine du dépôt).
// Sigles et noms : DPPD 2023-2025 du ministère de la Santé (édité le 07/10/2022) ;
// département : regroupement publié par le ministère. Les noms sont normalisés
// (accents, espaces) ; « nom » est la valeur enregistrée dans l'établissement et
// rapprochée de l'autorité par cleRapprochement.
// Contacts des zones : non publiés, à obtenir auprès du ministère ou de l'ARS.
export interface ZoneSanitaire {
  code: string;
  nom: string;
  departement: CodeDepartement;
}

export const ZONES_SANITAIRES: readonly ZoneSanitaire[] = [
  { code: "ZS-MK", nom: "Malanville-Karimama", departement: "ALIBORI" },
  { code: "ZS-KGS", nom: "Kandi-Gogounou-Ségbana", departement: "ALIBORI" },
  { code: "ZS-BANIKOARA", nom: "Banikoara", departement: "ALIBORI" },
  { code: "ZS-TCM", nom: "Tanguiéta-Cobly-Matéri", departement: "ATACORA" },
  { code: "ZS-NBT", nom: "Natitingou-Boukoumbé-Toucountouna", departement: "ATACORA" },
  { code: "ZS-2KP", nom: "Kérou-Kouandé-Péhunco", departement: "ATACORA" },
  { code: "ZS-BS", nom: "Bembèrèkè-Sinendé", departement: "BORGOU" },
  { code: "ZS-NKP", nom: "Nikki-Kalalé-Pèrèrè", departement: "BORGOU" },
  { code: "ZS-NP", nom: "N'Dali-Parakou", departement: "BORGOU" },
  { code: "ZS-T", nom: "Tchaourou", departement: "BORGOU" },
  { code: "ZS-BAS", nom: "Bassila", departement: "DONGA" },
  { code: "ZS-DCO", nom: "Djougou-Copargo-Ouaké", departement: "DONGA" },
  { code: "ZS-AAD", nom: "Abomey-Agbangnizoun-Djidja", departement: "ZOU" },
  { code: "ZS-ZBZK", nom: "Zogbodomey-Bohicon-Za-Kpota", departement: "ZOU" },
  { code: "ZS-CZO", nom: "Covè-Zagnanado-Ouinhi", departement: "ZOU" },
  { code: "ZS-DG", nom: "Dassa-Zoumè-Glazoué", departement: "COLLINES" },
  { code: "ZS-SB", nom: "Savalou-Bantè", departement: "COLLINES" },
  { code: "ZS-SAO", nom: "Savè-Ouèssè", departement: "COLLINES" },
  { code: "ZS-LA", nom: "Lokossa-Athiémé", departement: "MONO" },
  { code: "ZS-CBGPH", nom: "Comè-Bopa-Grand-Popo-Houéyogbé", departement: "MONO" },
  { code: "ZS-ADD", nom: "Aplahoué-Djakotomey-Dogbo", departement: "COUFFO" },
  { code: "ZS-KTL", nom: "Klouékanmè-Toviklin-Lalo", departement: "COUFFO" },
  { code: "ZS-ABD", nom: "Adjohoun-Bonou-Dangbo", departement: "OUEME" },
  { code: "ZS-AMAA", nom: "Akpro-Missérété-Avrankou-Adjarra", departement: "OUEME" },
  { code: "ZS-PNAS", nom: "Porto-Novo-Aguégués-Sèmè-Podji", departement: "OUEME" },
  { code: "ZS-PAOK", nom: "Pobè-Adja-Ouèrè-Kétou", departement: "PLATEAU" },
  { code: "ZS-SI", nom: "Sakété-Ifangni", departement: "PLATEAU" },
  { code: "ZS-ATZ", nom: "Allada-Toffo-Zè", departement: "ATLANTIQUE" },
  { code: "ZS-AS", nom: "Abomey-Calavi-Sô-Ava", departement: "ATLANTIQUE" },
  { code: "ZS-OKT", nom: "Ouidah-Kpomassè-Tori-Bossito", departement: "ATLANTIQUE" },
  { code: "ZS-COT14", nom: "Cotonou 1-Cotonou 4", departement: "LITTORAL" },
  { code: "ZS-COT23", nom: "Cotonou 2-Cotonou 3", departement: "LITTORAL" },
  { code: "ZS-COT5", nom: "Cotonou 5", departement: "LITTORAL" },
  { code: "ZS-COT6", nom: "Cotonou 6", departement: "LITTORAL" },
];

export function zonesDuDepartement(departement: string | null | undefined): ZoneSanitaire[] {
  return ZONES_SANITAIRES.filter((z) => z.departement === departement);
}

// Vrai si `nom` est une zone officielle du département donné.
export function estZoneDuDepartement(nom: string | null | undefined, departement: string | null | undefined): boolean {
  return Boolean(nom && ZONES_SANITAIRES.some((z) => z.nom === nom && z.departement === departement));
}
