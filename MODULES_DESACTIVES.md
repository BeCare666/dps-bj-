# Modules retirés de la plateforme : Score NEWS et Événements indésirables

Décision du client du **02/12/2026** : les modules **Score NEWS** et **Événements
indésirables (EI)** ne figurent plus sur la plateforme pour le moment. Ils ne sont
**pas supprimés** : le code, les données en base et les tests restent en place.

## Le réglage

Un seul interrupteur, dans `packages/shared/src/modules.ts` :

```ts
export const MODULES_METIER_ACTIFS = {
  NEWS: false,
  EI: false,
};
```

Les abonnements ne portent que sur NEWS et EI : ils sont masqués dès que les deux
modules sont désactivés (`abonnementsActifs()`).

## Pour réactiver

1. Passer `NEWS` et/ou `EI` à `true` dans `packages/shared/src/modules.ts`.
2. Reconstruire `@dps/shared`, puis l'API (Render) et le web (Vercel).
3. Mettre à jour la date `majDocumentsLegaux` (`apps/web/src/lib/site-config.ts`) :
   les CGU et la politique de confidentialité retrouvent leurs mentions NEWS / EI.
4. Voir « Points à examiner à la réactivation » ci-dessous.

Tous les textes d'origine sont conservés dans le code (alternatives `ACTIF ? … : …`),
ils réapparaissent automatiquement.

## Ce que le réglage masque

### API (`apps/api`)

- Routes en **404** (garde `ModulesRequis`, `src/abonnements/module-actif.guard.ts`) :
  `/patients`, `/alertes` (NEWS) ; `/evenements-indesirables`, `/types-ei`,
  `/niveaux-gravite-ei` (EI) ; `/abonnements`, `/alertes-plateforme` (NEWS + EI).
- Rappels quotidiens « fin d'essai » : plus envoyés (`RappelsService.rappelerFinsEssai`).
- Résultats et PDF d'auto-évaluation : plus d'EI liés aux critères
  (`SessionsEvaluationService.eiLiesAuxCriteres`).

### Web (`apps/web`), via `src/lib/modules-actifs.ts`

- Pages en **404** (`src/proxy.ts`) : `/news/*`, `/evenements-indesirables/*`,
  `/api/evenements-indesirables/*`, `/abonnements`, `/admin/alertes`, `/admin/types-ei`,
  `/plateforme/score-news`, `/plateforme/evenements-indesirables`.
- Espace établissement : liens du menu, cloche des alertes, tableau de bord (indicateurs,
  « À traiter », lignes de modules, lien « Gérer les abonnements »), EI liés dans les
  résultats d'auto-évaluation, textes des factures et des services, périmètre des rôles.
- Administration : liens « Alertes » et « Types d'EI », carte « Alertes ouvertes » et
  carte EI du tableau de bord, indicateurs NEWS / EI d'Analytics, onglet « Alertes & EI »,
  indicateurs et abonnements de la fiche établissement, colonne « Modules » de la liste,
  permissions NEWS / EI / Alertes de la page « Rôles & permissions ».
- Espace autorité : mention NEWS / EI dans la page « Compte ».
- Vitrine : menus et pied de page, pages « Plateforme », plan du site, métadonnées,
  accueil (chiffres, modules, section « Au chevet du patient », étapes, principes, visuel
  d'ouverture), « À propos », « Notre mission », « Comment ça marche ».
- Pages légales : CGU et politique de confidentialité (date de mise à jour : 2 décembre 2026).

## Tests

- `src/abonnements/module-actif.guard.spec.ts` vérifie le réglage livré (NEWS et EI
  désactivés → 404).
- Les tests e2e forcent les deux modules à actif (`test/setup-env.ts`) pour continuer de
  vérifier le code conservé.

## Points à examiner à la réactivation

- **Périodes d'essai** : l'essai de 90 jours est toujours créé à l'inscription et la tâche
  de minuit continue d'expirer les essais échus. Un établissement inscrit pendant le
  retrait pourrait retrouver un essai déjà expiré.
- **Données existantes** : les patients, mesures, alertes et EI déjà en base sont conservés.
- **Rôle « Personnel soignant »** : son seul accès était le Score NEWS. Il reste attribuable,
  avec la mention « Aucun module ouvert pour le moment ».
