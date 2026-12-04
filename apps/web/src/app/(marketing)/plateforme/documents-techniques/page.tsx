import type { Metadata } from "next";
import { Suspense } from "react";
import { apiFetchJson } from "@/lib/api-server";
import { Button } from "@/components/ui/button";
import { EnTetePage } from "@/components/marketing/page-vitrine";
import { IconArrowRight } from "@/components/icons";
import { ReferentielDocumentsPublic } from "@/components/documents-techniques/referentiel-public";
import type { DocumentReferentiel } from "@/lib/types";

export const metadata: Metadata = {
  title: "Documents techniques",
  description:
    "Procédures, politiques, lignes directrices et protocoles exigés par les manuels ARS de sécurité des patients, pour les EH et les ESPC.",
};

// §17.2 — référentiel public des documents techniques, sans connexion. Le suivi
// par établissement reste dans l'espace connecté (/documents-techniques).
async function obtenirReferentiel(): Promise<DocumentReferentiel[]> {
  try {
    return await apiFetchJson<DocumentReferentiel[]>("/documents-techniques/referentiel");
  } catch {
    return [];
  }
}

export default async function DocumentsTechniquesPublicPage() {
  const documents = await obtenirReferentiel();

  return (
    <>
      <EnTetePage
        fil={[{ href: "/", label: "Accueil" }]}
        surTitre="Référentiel ARS"
        titre="Documents techniques"
        description="Procédures, politiques, lignes directrices et protocoles exigés par les manuels ARS de sécurité des patients. Tout document doit être fondé sur des données factuelles, daté, signé par une personne ayant autorité et diffusé de façon contrôlée."
      >
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href="/documents-techniques" variant="primary" className="px-6 py-3">
            Suivre ces documents pour mon établissement
            <IconArrowRight width={16} height={16} />
          </Button>
          <Button href="/inscription" variant="secondary" className="px-6 py-3">
            Inscrire mon établissement
          </Button>
        </div>
      </EnTetePage>

      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        {documents.length === 0 ? (
          <p className="rounded-[var(--radius-lg)] border border-dashed border-border bg-bg-subtle px-6 py-10 text-center text-sm text-text-muted">
            Le référentiel est momentanément indisponible. Revenez bientôt.
          </p>
        ) : (
          <Suspense>
            <ReferentielDocumentsPublic documents={documents} />
          </Suspense>
        )}
      </div>
    </>
  );
}
