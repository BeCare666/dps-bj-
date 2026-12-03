import type { Metadata } from "next";
import { apiFetchJson, ApiError } from "@/lib/api-server";
import { Reveal } from "@/components/motion/reveal";
import { StatCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { IconCheckCircle, IconClock, IconFileText } from "@/components/icons";
import { BibliothequeDocuments } from "@/components/documents-techniques/bibliotheque-documents";
import { statutDe } from "@/lib/documents-techniques";
import type { BibliothequeDocuments as Bibliotheque, StatutDocumentTechnique } from "@/lib/types";

export const metadata: Metadata = {
  title: "Documents techniques",
  robots: { index: false, follow: false },
};

// Bibliothèque des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md §16) :
// procédures, politiques, lignes directrices et protocoles exigés par le manuel
// ARS de la catégorie de l'établissement, et leur suivi.
export default async function DocumentsTechniquesPage() {
  let bibliotheque: Bibliotheque | null = null;
  try {
    bibliotheque = await apiFetchJson<Bibliotheque>("/documents-techniques");
  } catch (erreur) {
    if (!(erreur instanceof ApiError && (erreur.status === 403 || erreur.status === 401))) throw erreur;
  }

  if (!bibliotheque) {
    return (
      <PageContainer>
        <PageHeader surtitre="Qualité & soins" titre="Documents techniques" />
        <EmptyState
          titre="Accès réservé"
          description="La bibliothèque des documents techniques est ouverte au responsable du compte et au responsable qualité de l'établissement."
        />
      </PageContainer>
    );
  }

  const { categorie, documents } = bibliotheque;
  const compte = (s: StatutDocumentTechnique) => documents.filter((d) => statutDe(d) === s).length;
  const nonApplicables = compte("NON_APPLICABLE");
  const attendus = documents.length - nonApplicables;
  const diffuses = compte("DIFFUSE");

  return (
    <PageContainer>
      <Reveal>
        <PageHeader
          surtitre="Qualité & soins"
          titre="Documents techniques"
          description={`Procédures, politiques, lignes directrices et protocoles exigés par le manuel ARS des ${
            categorie === "EH" ? "établissements hospitaliers (EH)" : "établissements de soins de premiers contacts (ESPC)"
          }. Chaque document doit être daté, signé par une personne ayant autorité et diffusé de façon contrôlée.`}
        />
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="À rédiger"
            valeur={compte("A_REDIGER").toLocaleString("fr-FR")}
            sousTexte={`sur ${attendus} documents attendus`}
            icone={IconClock}
            ton="warning"
          />
          <StatCard label="Rédigés" valeur={compte("REDIGE").toLocaleString("fr-FR")} sousTexte="en attente de validation" icone={IconFileText} ton="info" />
          <StatCard label="Validés" valeur={compte("VALIDE").toLocaleString("fr-FR")} sousTexte="à diffuser" icone={IconCheckCircle} ton="primary" />
          <StatCard
            label="Diffusés"
            valeur={diffuses.toLocaleString("fr-FR")}
            sousTexte={`${attendus > 0 ? Math.round((diffuses / attendus) * 100) : 0} % des documents attendus${
              nonApplicables > 0 ? ` · ${nonApplicables} non applicable${nonApplicables > 1 ? "s" : ""}` : ""
            }`}
            icone={IconCheckCircle}
            ton="success"
          />
        </div>
      </Reveal>

      {/* Sans Reveal : sa transformation CSS servirait de repère à la fenêtre de la
          fiche (position fixed), décalée hors de l'écran tant que l'animation n'a pas joué. */}
      <div className="mt-8">
        <BibliothequeDocuments categorie={categorie} documents={documents} />
      </div>
    </PageContainer>
  );
}
