# Roadmap — Espace Formations et « Vérifier votre établissement »

Source : dossier `formations/` fourni par le client (4 documents Word) et manuels ARS
(`GRILLES/`). Chaque étape terminée est cochée. Rien n'est inventé : ce qui n'est pas
dans les documents est listé dans « Points à valider ».

## 0. Analyse des documents fournis

- [x] **0.1** `Formations et procédures ARS_EH.docx` : 85 formations EH, une par critère
  exigeant un « registre du personnel formé » (17 essentielles, 60 fondamentales,
  8 avancées), puis procédures, protocoles, éducation des patients, évaluation ARS.
  L'introduction annonce 86 formations, le tableau en liste 85 (mêmes codes que le
  document « Programmes »).
- [x] **0.2** `Programmes de formation EH.docx` : pour les 85 formations, public, programme
  (objectif, contenus, méthode, évaluation) et durée. Récapitulatif 81 h + 291,5 h + 62 h.
  Socle commun (~40 h, 5 jours + session courte) et 6 parcours par métier.
- [x] **0.3** `Formations, procédures… – Manuel ESPC.docx` : 19 formations ESPC (7 essentielles,
  50 h ; 12 fondamentales, 57 h ; aucune avancée), avec cible, programme (exigence ARS,
  contenus, méthode, évaluation) et durée. C.2.1.1 porte deux formations (PCI à
  l'embauche, point focal PCI).
- [x] **0.4** `Programmes de formation ESPC.docx` : **copie du document EH** (mêmes 85
  formations, mêmes codes EH). Il n'est pas utilisé ; le catalogue ESPC vient du 0.3.
- [x] **0.5** Échelle officielle (manuels EH p. 55 et ESPC p. 48, tableau 8) :
  niveau 0 = essentiels < 100 % ; 1 = essentiels 100 % ; 2 = + fondamentaux 60 à 89 % ;
  3 = + fondamentaux ≥ 90 % ; 4 = + avancés ≥ 80 % ; 5 = tout à 100 %.
- [x] **0.6** Existant vérifié : catalogue `Formation` (titre, description, durée, 3 tarifs),
  réservations KKiaPay (formules 1 / 5 / 10 places), factures, notifications, admin
  formations et réservations. Il est étendu, pas remplacé.
- [x] **0.7** Les documents ne donnent **aucun tarif** : les formations importées sont
  publiées « tarif à définir » et ne sont réservables qu'une fois le tarif fixé dans l'admin.

## 1. Données : catalogue officiel

- [x] **1.1** Script `apps/api/prisma/formations-ars/convertir_docx.py` : lit les 2 documents
  utiles et produit `eh.json` (85) et `espc.json` (19), sans réécriture du texte.
- [x] **1.2** Import idempotent (`importer.ts`, clé type + critère + titre) : crée les
  formations absentes, ne touche jamais une formation déjà modifiée dans l'admin.
  Écrit et branché sur le seed (`npx tsx prisma/import-formations-ars.ts`). **Exécuté sur
  la base le 27/11/2026** : 85 EH + 19 ESPC créées ; relance → 0 créée (idempotent).
- [x] **1.3** Parcours EH (socle commun, 6 parcours par métier) en données statiques
  (`@dps/shared`, `PARCOURS_FORMATIONS_EH`, généré par le même script).

## 2. Base de données

- [x] **2.1** `Formation` : type (EH/ESPC), critère, niveau, domaine, public, exigence ARS,
  contenus, méthode, évaluation, libellé de durée, durée en heures décimales, image,
  tarifs facultatifs, ordre.
- [x] **2.2** `SessionFormation` (en ligne) : formation, début, fin, lien Google Meet, code,
  places, statut (planifiée, terminée, annulée).
- [x] **2.3** `ParticipantFormation` : réservation, nom, prénoms, fonction, service, email,
  téléphone, invitation envoyée le, présent (oui/non).
- [x] **2.4** `EvaluationExterne` : établissement (nom, type, ville, IFU), organisation
  liée, source (ARS / Ministère), niveau 0-5, date, pourcentages facultatifs, document
  justificatif (Cloudinary), auteur.
- [x] **2.5** Migration appliquée, `prisma migrate diff` vide.

## 3. API Formations

- [x] **3.1** Catalogue public avec tous les champs ; filtre par type d'établissement.
- [x] **3.2** Admin : modification de tous les champs, image de couverture (upload).
- [x] **3.3** Réservation impossible tant qu'un tarif n'est pas fixé.

## 4. API Sessions en ligne, participants, présence

- [x] **4.1** Admin : créer / modifier / annuler une session (lien Meet + code).
- [x] **4.2** Réservation : choix d'une session planifiée ; sans session, l'admin l'affecte
  après paiement (remplace la « date de RDV »). API : `PATCH /reservations/:id/session` ;
  l'ancien `PATCH /reservations/:id/date-rdv` est retiré (9.3).
- [x] **4.3** Participants : ajout / retrait par la clinique, dans la limite des places
  de la formule, jusqu'au début de la session.
- [x] **4.4** Paiement confirmé + session connue → chaque participant reçoit par email le
  lien Google Meet et le code ; un participant ajouté ensuite le reçoit aussitôt ; un
  changement de lien renvoie les invitations.
- [x] **4.5** Feuille de présence (admin), clôture de la session → réservations réalisées.
- [x] **4.6** Liste des participants présents pour la clinique : écran + PDF + CSV
  (registre du personnel formé).

## 5. API Vérification d'un établissement

- [x] **5.1** Calcul du niveau ARS (0-5) à partir des dernières auto-évaluations soumises
  (essentiels, fondamentaux, avancés) ; tests unitaires sur les exemples du manuel
  (EH § 2.3.5 : établissement 1 → niveau 2, établissement 2 → niveau 4).
- [x] **5.2** Recherche publique par nom : établissement, type, ville, niveau, source
  (ARS, Ministère, auto-évaluation), date ; la plus récente en premier.
- [x] **5.3** Admin DSP : ajout d'une évaluation ARS / Ministère avec son document,
  liste, suppression, liaison à une organisation (automatique par IFU à l'inscription).
- [x] **5.4** Une évaluation externe ne pré-remplit rien : pour continuer sur DSP,
  l'établissement refait l'auto-évaluation complète.

## 6. Menu du site

- [x] **6.1** Après « Services » : « Formations » et « Vérifier votre établissement »,
  sans chevauchement de texte (contrôle à 1024, 1280 et 1440 px, et mobile).

## 7. Web — Catalogue des formations

- [x] **7.1** Page catalogue : bandeau image, onglets EH / ESPC, catégories (niveau,
  domaine, parcours), recherche, filtres avancés (public, durée, réservable),
  tri, filtres conservés dans l'URL, couverture illustrée par domaine.
- [x] **7.2** Fiche formation : programme complet, public, durée, sessions à venir, tarifs.

## 8. Web — Espace clinique

- [x] **8.1** Réservation : formule + session.
- [x] **8.2** Détail de réservation : participants (ajout, retrait), lien Meet, présence,
  téléchargement de la liste.

## 9. Web — Administration

- [x] **9.1** Éditeur de formation complet (tous les champs, image).
- [x] **9.2** Sessions en ligne : planning, création, feuille de présence, clôture.
- [x] **9.3** Réservations : affectation à une session.
- [x] **9.4** Évaluations externes : ajout avec document, liste, liaison.

## 10. Web — « Vérifier votre établissement »

- [x] **10.1** Champ de recherche centré (type moteur de recherche), suggestions en direct.
- [x] **10.2** Résultat : nom, niveau sur l'échelle 0-5, source, date, détail des pourcentages.

## 11. Auto-évaluation

- [x] **11.1** Bandeau : niveau ARS / Ministère connu + obligation de refaire
  l'auto-évaluation complète sur DSP.

## 12. Tests et livraison

- [x] **12.1** Tests unitaires (niveau ARS, import) et e2e (sessions, participants,
  invitations, présence, vérification).
- [x] **12.2** Builds API et web, contrôle navigateur (desktop et mobile).

## 14. Ajustements demandés par le client (27/11/2026)

- [x] **14.1** Menu : Accueil, À propos, Vérifier votre établissement, Évaluation (remplace
  « Services » dans l'en-tête), Statistiques, Formations. Barre complète dès 1024 px :
  la place est mesurée, ce qui ne tient pas passe dans « Plus » (contrôlé à 1024, 1100,
  1180, 1280, 1440, 1920 px et mobile).
- [x] **14.2** Tarifs par personne selon la taille du groupe, par défaut 5 000 (1 à 5),
  3 000 (6 à 10), 2 000 FCFA (plus de 10), modifiables par formation ; nombre de
  personnes libre à la réservation (remplace les formules 1 / 5 / 10). Exemple :
  7 personnes × 3 000 = 21 000 FCFA.
- [x] **14.3** Migration `20261127180000_tarifs_par_personne` appliquée le 27/11/2026
  (`migrate diff` vide) ; e2e formations / réservations / paiements : 27 tests OK.
- [x] **14.4** Page de vérification : texte d'introduction du client ; chaque suggestion
  affiche nom, localité, pourcentages essentiels / fondamentaux / avancés et source
  (ARS, Ministère, l'établissement lui-même).

## 15. Ajustements demandés par le client (02/12/2026)

- [x] **15.1** Inscription : une fenêtre demande dès l'arrivée la catégorie ARS (EH ou
  ESPC) ; le choix s'affiche en cartes dans le formulaire, modifiable, et l'envoi est
  bloqué tant qu'il manque (plus de valeur « EH » par défaut). `/inscription?type=EH|ESPC`
  pré-choisit la catégorie (liens de la vitrine).
- [x] **15.2** Formations : même fenêtre à l'arrivée sur le catalogue si la catégorie
  n'est pas connue (choix mémorisé dans le navigateur) ; cartes EH / ESPC à la place des
  onglets, nombre de formations par catégorie dans le bandeau, résultats libellés « pour
  les établissements … ». Fiche formation : catégorie visée mise en avant, retour vers
  le catalogue de la bonne catégorie. Tableau de bord établissement : lien Formations
  vers le catalogue de sa catégorie.
- [x] **15.3** Correction de la page Formations cassée : la rangée « Domaine » élargissait
  la grille des filtres (éléments de grille sans `min-w-0`), d'où un débordement
  horizontal de toute la page (1271 px de contenu pour 390 px d'écran en mobile).
- [x] **15.4** Logo complet (écu + « Dispositif de la sécurité des patients » + DSP,
  `mise_a_jour/Logo DSP.png`, recadré en `public/logo-dsp-complet.png`) dans l'en-tête,
  le pied de page, les pages de connexion / inscription, les espaces et l'appel à
  l'action des pages À propos. L'écu seul reste pour le favicon et les icônes.
- [x] **15.5** Vitrine : chiffres clés réels (2 catégories, nombre de formations du
  catalogue, 3 niveaux de critères, échelle 0 à 5), module Formations à jour (sessions
  en ligne), module « Vérifier un établissement », section « Pour qui » explicite EH /
  ESPC avec « Inscrire un EH / ESPC » et « Formations EH / ESPC ».
- [x] **15.6** Contrôle de catégorie à la réservation : l'API refuse (403) qu'un
  établissement réserve une formation de l'autre catégorie ARS (EH ↔ ESPC) ; les comptes
  Individuels et les formations sans catégorie ne sont pas concernés. La page
  `/reserver/[id]` affiche alors un avertissement et un lien vers les formations de la
  catégorie de l'établissement, à la place du formulaire. Vérifié : EH→ESPC et ESPC→EH
  refusés, EH→EH et ESPC→ESPC acceptés par le contrôle.
- [x] **15.7** Barre latérale établissement : « Catalogue » ouvre `/formations?type=<catégorie
  de l'établissement>` (le surlignage du lien actif ignore le `?type=`).
- [x] **15.8** Les fenêtres (modales) passent au-dessus du bandeau cookies (z-index 60),
  qui masquait le bas du choix EH / ESPC sur mobile.

## 16. Bibliothèque des documents techniques (validée le 02/12/2026, point 1 du §13 seul)

Périmètre validé : la bibliothèque seule. Les liens avec l'auto-évaluation et les
formations, et les modèles DSP (§13, points 2 à 4) restent hors périmètre.

Sources (dossier `formations/`, texte repris sans réécriture) :
- EH — `Formations et procédures ARS_EH.docx` : §2 procédures, politiques et lignes
  directrices par critère (tableaux 5 à 9), §3 lignes directrices (tableau 10),
  protocoles et outils (tableau 11), protocoles écrits par service (tableau 12, Livre 3).
- ESPC — `… – Manuel ESPC.docx` : §2 procédures, politiques et plans par critère
  (tableaux 2 à 4 : essentiels, fondamentaux, avancés), §3 lignes directrices et outils
  (tableau 5), contenus des listes de documents (tableau 6), protocoles écrits par fiche
  de contrôle (tableau 7).

Choix repris de l'existant (pas de nouveau service) : fichiers sur Cloudinary comme les
pièces jointes EI ; accès responsable du compte et responsable qualité comme
l'auto-évaluation.

- [x] **16.1** Conversion : `prisma/documents-ars/convertir_docx.py` produit `eh.json` et
  `espc.json` (une entrée par ligne de tableau : rubrique, critère, niveau, service,
  intitulé, contenu minimal). EH : 152 documents (111 procédures, 27 lignes directrices,
  14 protocoles par service) ; ESPC : 139 (111, 22, 6 fiches de contrôle).
- [x] **16.2** Base : `DocumentTechnique` (référentiel ARS, par catégorie) et
  `DocumentEtablissement` (suivi par établissement : statut à rédiger / rédigé / validé
  / diffusé, date, signataire, fichier ; « non applicable » réservé aux protocoles d'un
  service). Migration `20261202120000_bibliotheque_documents_techniques` appliquée
  (`migrate status` à jour, `migrate diff` vide) ; import idempotent branché sur le seed
  et `npx tsx prisma/import-documents-ars.ts` : relance du 03/12/2026 → 0 créé, 152 EH +
  139 ESPC déjà présents.
- [x] **16.3** API `documents-techniques` : liste de la bibliothèque de l'établissement
  (référentiel de sa catégorie + son suivi), mise à jour du suivi, dépôt et retrait du
  fichier (PDF, Word, image ; 10 Mo). Un document de l'autre catégorie → 404 ;
  « non applicable » sur une procédure → 400 ; fichier non accepté → 400 ; sans
  connexion → 401.
- [x] **16.4** Web : page « Documents techniques » (groupe Qualité & soins) : avancement
  par statut, filtres (rubrique, niveau, statut, recherche), fiche d'un document avec
  suivi et fichier (4 Mo côté web : limite des Server Actions et de Vercel).
- [x] **16.5** Vérifications (03/12/2026) : builds API et web OK ; tests unitaires API
  211/211 (dont 7 pour la bibliothèque) ; contrôle API sur les comptes [TEST] EH et ESPC
  (24 contrôles OK, dont dépôt et retrait d'un PDF sur Cloudinary) ; parcours réel en
  Chrome à 1280 et 390 px pour EH et ESPC : liste, rubriques, recherche, fiche,
  enregistrement du suivi, dépôt / retrait de fichier, compteurs, aucun débordement ni
  erreur console. Données de test remises à zéro après contrôle.

## 17. Ajustements demandés par le client (03/12/2026)

Sources : « Programmes de formation EH.docx » §4 (récapitulatif et organisation en
sessions) et en-têtes des §1 à 3 ; « … – Manuel ESPC.docx » §1. Texte repris sans
réécriture.

- [x] **17.1** Menu : Accueil, À propos, **Conformité** (ex-« Vérifier votre
  établissement », même page), Évaluation, **Documents techniques**, Formations,
  **Statistiques** en dernier.
- [x] **17.2** « Documents techniques » sans redirection vers la connexion : page publique
  `/plateforme/documents-techniques` montrant le référentiel des manuels (EH / ESPC,
  rubriques, niveaux, recherche, contenu minimal, pagination), API publique
  `GET /documents-techniques/referentiel?type=`. Lien vers la bibliothèque de
  l'établissement (`/documents-techniques`, compte connecté) pour le suivi.
- [x] **17.3** Formations — bloc « Qui suit quelles formations ? » :
  EH : « Aucun agent ne suit les 435 heures… », chiffres par type (17 / 81 h,
  60 / 291,5 h, 8 / 62 h), socle commun (Jours 1 à 5 + session courte, 13 critères),
  6 parcours par métier en cartes (remplacent le menu déroulant).
  ESPC : 7 essentielles / 50 h, 12 fondamentales / 57 h, aucune pour les avancés,
  socle commun d'environ 21 h (thèmes du manuel) ; pas de parcours (absents du manuel).
- [x] **17.4** Formations — navigation par type de critère : étapes Essentiels →
  Fondamentaux → Avancés (plus de « Tous »), phrase de priorité du document, bouton
  « type suivant » ; un parcours ou le socle affiche ses formations groupées par type.
- [x] **17.5** Formations — pagination (12 par page, page dans l'URL).
- [x] **17.6** Vérifications (03/12/2026) : tests API 215/215, builds API et web ; parcours
  réel en Chrome : menu à 1024 (reste dans « Plus »), 1280, 1440 px et tiroir mobile ;
  documents techniques sans connexion (pas de redirection, pagination 20 par page, ESPC) ;
  formations EH (essentiels 1 à 12 puis 13 à 17 sur 17, type suivant → fondamentaux sur
  5 pages, parcours Sage-femme 7 formations groupées par type, socle 13) et ESPC
  (avancés désactivés « Aucun critère avancé n'en exige ») ; aucun débordement à 390 px,
  aucune erreur console.

## 18. Ajustements demandés par le client (04/12/2026)

- [x] **18.1** Formations : la fenêtre de choix EH / ESPC s'ouvre à chaque arrivée sans
  catégorie dans l'adresse (menu, `/formations`), le dernier choix présélectionné ; elle
  ne s'ouvrait plus une fois un choix mémorisé dans le navigateur.
- [x] **18.2** Récapitulatif avancé « Qui suit quelles formations ? » : bandeau et chiffres
  clés ; barre segmentée du volume par type de critère (rampe ordinale d'un bleu,
  validée) ; grille type × domaine calculée sur le catalogue (identique au tableau du
  §4 EH) ; frise du socle proportionnelle aux heures de chaque jour, critères par jour ;
  parcours en barres comparées (heures) avec leur détail par type. Infobulles au survol
  et au clavier. Textes et volumes : documents du client uniquement.
- [x] **18.3** Vérifications (04/12/2026) : build web ; en Chrome, fenêtre ouverte à la
  1re et à la 2e arrivée (choix ESPC présélectionné, appliqué à la fermeture), absente
  avec `?type=EH` ; grille par domaine identique au tableau §4 ; barre et frise
  proportionnelles ; infobulle au survol ; clic sur un parcours ; ESPC sans parcours ;
  aucun débordement à 390 px, aucune erreur console.

## 19. Ajustements demandés par le client (08/12/2026)

- [x] **19.1** Formations : récapitulatif « Qui suit quelles formations ? » retiré (bandeau,
  répartition, grille par domaine, socle commun). Remplace 17.3 et 18.2.
- [x] **19.2** Parcours ciblés par métier (EH) : critères de chaque parcours alignés en trois
  colonnes, essentiel, fondamental, avancé ; chaque critère ouvre sa formation.
- [x] **19.3** Tarifs par personne selon le niveau, tranches 1 à 4, 5 à 9, 10 et plus :
  essentiel 5 000 / 3 000 / 2 000 ; fondamental et avancé 10 000 / 7 000 / 5 000 FCFA.
  Remplace 14.2.
- [x] **19.3 bis** Migration `20261208100000_tarifs_par_niveau` appliquée sur `dps_bj`
  le 08/12/2026 (80 formations fondamentales et avancées).
- [x] **19.4** Menu « Évaluation » : « Auto-évaluation EH » et « Auto-évaluation ESPC ».
- [x] **19.5** Vérifié le 08/12/2026 : tests e2e tarifs et sessions (5/5) et accès par rôle (3/3),
  build web ; dans le navigateur : récapitulatif absent, six parcours en trois colonnes, prix
  des trois niveaux (migration simulée, base non modifiée), menu et pages EH/ESPC, aucun
  débordement à 390 px, aucune erreur console.

## 13. Documents techniques — proposition (à valider)

Les documents listent, par critère, les procédures, politiques, protocoles et lignes
directrices exigés (EH : ~100 documents + ~60 protocoles par service ; ESPC : ~125
lignes). Proposition, non développée tant qu'elle n'est pas validée :

- **Bibliothèque documentaire** par établissement : liste des documents attendus selon
  son type (EH/ESPC), avec statut (à rédiger, rédigé, validé, diffusé), date, signataire,
  fichier — les trois preuves exigées par l'ARS (document, registre des formés,
  rapport d'évaluation de conformité).
- **Lien avec l'auto-évaluation** : un document « validé » aide à répondre « Présent ».
- **Lien avec les formations** : le registre du personnel formé est alimenté par les
  listes de présence (étape 4.6).
- **Modèles DSP** (procédures types) vendus ou fournis, à rédiger par DSP.

## Points à valider avec le client

1. Tarifs des formations (absents des documents).
2. Programme ESPC : le fichier « Programmes de formation ESPC » est une copie du fichier
   EH ; faut-il un programme ESPC propre au-delà des 19 formations du manuel ESPC ?
3. Publication des niveaux : la vérification publique affiche le niveau
   d'auto-évaluation des établissements inscrits ; prévoir une mention dans les CGU.
4. Présence : Google Meet ne fournit pas la liste des présents sans Google Workspace ;
   la présence est cochée par DSP à la fin de la session.
