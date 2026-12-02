// Interrupteur des modules métier soumis à abonnement (Score NEWS et
// Événements indésirables).
//
// Décision du client (02/12/2026) : les deux modules sont retirés de la
// plateforme pour le moment, sans être supprimés. Le code, les données en base
// et les tests restent en place ; ce réglage seul les masque partout :
// - web : menus, pages (404), tableaux de bord, alertes, vitrine, sitemap ;
// - API : routes des modules et des abonnements (404), rappels de fin d'essai.
//
// Pour les remettre : passer la valeur du module à `true`, reconstruire
// `@dps/shared`, puis l'API et le web. Voir MODULES_DESACTIVES.md (racine).
export type ModuleMetierPlateforme = "NEWS" | "EI";

export const MODULES_METIER_ACTIFS: Readonly<Record<ModuleMetierPlateforme, boolean>> = {
  NEWS: false,
  EI: false,
};

export function moduleMetierActif(module: ModuleMetierPlateforme): boolean {
  return MODULES_METIER_ACTIFS[module];
}

// Les abonnements ne portent que sur NEWS et EI : ils n'ont de sens que si au
// moins un des deux modules est actif.
export function abonnementsActifs(): boolean {
  return moduleMetierActif("NEWS") || moduleMetierActif("EI");
}
