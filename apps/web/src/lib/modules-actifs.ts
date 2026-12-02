import { abonnementsActifs, moduleMetierActif } from "@dps/shared";

// Retrait temporaire des modules Score NEWS et Événements indésirables
// (décision client du 02/12/2026). Le réglage est dans @dps/shared
// (MODULES_METIER_ACTIFS) ; ce fichier en tire ce que le web doit masquer.
// Les pages restent dans le code : proxy.ts répond 404 sur ces chemins.
export const NEWS_ACTIF = moduleMetierActif("NEWS");
export const EI_ACTIF = moduleMetierActif("EI");
export const ABONNEMENTS_ACTIFS = abonnementsActifs();

export const PREFIXES_MASQUES: readonly string[] = [
  ...(NEWS_ACTIF ? [] : ["/news", "/plateforme/score-news"]),
  ...(EI_ACTIF
    ? []
    : ["/evenements-indesirables", "/api/evenements-indesirables", "/admin/types-ei", "/plateforme/evenements-indesirables"]),
  // Abonnements et centre d'alertes admin : uniquement NEWS et EI.
  ...(ABONNEMENTS_ACTIFS ? [] : ["/abonnements", "/admin/alertes"]),
];

export function cheminMasque(pathname: string): boolean {
  return PREFIXES_MASQUES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
