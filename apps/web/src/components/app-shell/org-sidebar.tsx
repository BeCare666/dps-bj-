import {
  IconHome,
  IconChecklist,
  IconVitals,
  IconShieldAlert,
  IconGraduationCap,
  IconCalendar,
  IconOrganisation,
  IconUser,
  IconSettings,
  IconUsers,
  IconHospital,
  IconFileText,
  IconKey,
  IconBarChart,
} from "@/components/icons";
import type { GroupeNav, LienNav } from "@/components/shell/sidebar-nav";
import type { RoleUtilisateur } from "@dps/shared";
import { ABONNEMENTS_ACTIFS, EI_ACTIF, NEWS_ACTIF } from "@/lib/modules-actifs";

// Sidebar côté organisation. « Paramètres » pointe vers la page de sécurité du
// compte (/mes-sessions, sessions actives) : c'est aujourd'hui le seul réglage
// propre à un compte utilisateur.
const GROUPE_TABLEAU_DE_BORD: GroupeNav = {
  liens: [{ href: "/tableau-de-bord", label: "Tableau de bord", icon: IconHome, exact: true }],
};

const GROUPE_FORMATIONS: GroupeNav = {
  titre: "Formations",
  liens: [
    { href: "/formations", label: "Catalogue", icon: IconGraduationCap },
    { href: "/mes-reservations", label: "Mes réservations", icon: IconCalendar },
    { href: "/factures", label: "Factures", icon: IconFileText },
  ],
};

const GROUPE_COMPTE: GroupeNav = {
  titre: "Compte",
  liens: [
    { href: "/profil", label: "Profil", icon: IconUser },
    { href: "/mes-sessions", label: "Paramètres", icon: IconSettings },
  ],
  avecDeconnexion: true,
};

// §4.2 — la navigation ne montre que les modules ouverts aux rôles de
// l'utilisateur (confort d'affichage : l'API revérifie toujours les rôles).
// - Auto-évaluation : responsable du compte, responsable qualité ;
// - NEWS : personnel soignant, responsable qualité, responsable du compte ;
// - Événements indésirables : tout membre (déclaration ouverte à toute
//   personne habilitée, §8.1) ;
// - Mes réservations : responsable du compte, gestionnaire formation ;
// - Établissement (coordonnées, services, équipe) : responsable du compte.
export function groupesOrganisation(roles: readonly RoleUtilisateur[], categorieArs?: "EH" | "ESPC"): GroupeNav[] {
  const a = (...r: RoleUtilisateur[]) => r.some((role) => roles.includes(role));

  const liensQualite: LienNav[] = [];
  if (a("RESPONSABLE_COMPTE", "RESP_QUALITE")) {
    liensQualite.push({ href: "/auto-evaluation", label: "Auto-évaluation", icon: IconChecklist });
    // Bibliothèque des documents techniques exigés par le manuel ARS (§16).
    liensQualite.push({ href: "/documents-techniques", label: "Documents techniques", icon: IconFileText });
  }
  // NEWS et EI : masqués tant que leur module est retiré (lib/modules-actifs.ts).
  if (NEWS_ACTIF && a("RESPONSABLE_COMPTE", "RESP_QUALITE", "PERSONNEL_SOIGNANT")) {
    liensQualite.push({ href: "/news", label: "NEWS", icon: IconVitals });
  }
  if (EI_ACTIF) {
    liensQualite.push({ href: "/evenements-indesirables", label: "Événements indésirables", icon: IconShieldAlert });
  }
  const qualiteSoins: GroupeNav = { titre: "Qualité & soins", liens: liensQualite };

  // Module Formation d'un établissement : responsable du compte et gestionnaire
  // formation (§4.2) ; le catalogue public reste visible par tous.
  // Le catalogue s'ouvre sur la catégorie ARS de l'établissement (EH ou ESPC).
  const catalogue: LienNav = categorieArs
    ? { ...GROUPE_FORMATIONS.liens[0], href: `/formations?type=${categorieArs}` }
    : GROUPE_FORMATIONS.liens[0];
  const formations: GroupeNav = a("RESPONSABLE_COMPTE", "GESTIONNAIRE_FORMATION")
    ? { ...GROUPE_FORMATIONS, liens: [catalogue, ...GROUPE_FORMATIONS.liens.slice(1)] }
    : { titre: "Formations", liens: [catalogue] };

  // Sans NEWS ni EI, le groupe peut être vide (personnel soignant) : non affiché.
  const groupes: GroupeNav[] = [GROUPE_TABLEAU_DE_BORD, ...(liensQualite.length > 0 ? [qualiteSoins] : []), formations];
  if (a("RESPONSABLE_COMPTE")) {
    groupes.push({
      titre: "Établissement",
      liens: [
        { href: "/organisation", label: "Mon établissement", icon: IconOrganisation, exact: true },
        { href: "/organisation/equipe", label: "Équipe", icon: IconUsers },
        { href: "/organisation/services", label: "Services", icon: IconHospital },
        ...(ABONNEMENTS_ACTIFS ? [{ href: "/abonnements", label: "Abonnements", icon: IconKey }] : []),
        // Rapports statistiques transmis aux autorités sanitaires.
        { href: "/rapports-statistiques", label: "Rapports statistiques", icon: IconBarChart },
      ],
    });
  }
  groupes.push(GROUPE_COMPTE);
  return groupes;
}

// Compte individuel : aucun module métier organisation (RM7, scopé
// organisation_id) — seuls formations/réservations s'appliquent.
export const GROUPES_INDIVIDUEL: GroupeNav[] = [GROUPE_FORMATIONS, GROUPE_COMPTE];
