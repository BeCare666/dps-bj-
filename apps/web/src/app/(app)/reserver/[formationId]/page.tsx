import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetchJson, ApiError, silencieux } from "@/lib/api-server";
import { Reveal } from "@/components/motion/reveal";
import { ReserverForm } from "@/components/reservations/reserver-form";
import type { Formation, Organisation } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LIBELLES_TYPE } from "@/lib/catalogue-formations";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Réserver une formation",
  robots: { index: false, follow: false },
};

export default async function ReserverPage({ params }: { params: Promise<{ formationId: string }> }) {
  const { formationId } = await params;

  let formation: Formation;
  try {
    formation = await apiFetchJson<Formation>(`/formations/${formationId}`);
  } catch (erreur) {
    if (erreur instanceof ApiError && erreur.status === 404) notFound();
    throw erreur;
  }

  // Une formation EH est réservée aux EH, une formation ESPC aux ESPC (l'API
  // refuse aussi la réservation). Un compte Individuel n'a pas de catégorie.
  const organisation = await silencieux(apiFetchJson<Organisation | null>("/organisations/me"), null);
  const horsCategorie =
    organisation !== null && formation.typeEtablissement !== null && formation.typeEtablissement !== organisation.type;

  return (
    <PageContainer largeur="formulaire">
      <Reveal>
        <PageHeader
          filAriane={[{ label: "Formations", href: "/formations" }, { label: formation.titre }]}
          surtitre="Réservation"
          titre={formation.titre}
          description="Indiquez le nombre de personnes à former. Le paiement se fait à l'étape suivante."
        />
      </Reveal>
      <Reveal delay={0.05}>
        {horsCategorie && organisation ? (
          <div className="grid gap-4">
            <Alert variant="warning" titre="Formation d'une autre catégorie ARS">
              Cette formation est destinée aux {LIBELLES_TYPE[formation.typeEtablissement!].replace(/^É/, "é")}.
              Votre établissement est classé {organisation.type} : seules les formations de sa catégorie peuvent être réservées.
            </Alert>
            <Button href={`/formations?type=${organisation.type}`} className="w-full">
              Voir les formations {organisation.type}
            </Button>
          </div>
        ) : (
          <ReserverForm formation={formation} />
        )}
      </Reveal>
    </PageContainer>
  );
}
