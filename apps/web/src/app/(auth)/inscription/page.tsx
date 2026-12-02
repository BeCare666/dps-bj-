import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterOrganisationForm } from "@/components/auth/register-organisation-form";

export const metadata: Metadata = {
  title: "Inscription",
};

// Une seule inscription : celle de l'établissement de santé (EH ou ESPC) et de
// son responsable. L'option « compte individuel » a été retirée.
// `?type=EH|ESPC` pré-choisit la catégorie ARS ; sinon une fenêtre la demande.
export default async function InscriptionPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const categorieInitiale = type === "EH" || type === "ESPC" ? type : null;
  return (
    <AuthCard
      title="Inscription"
      description="Choisissez la catégorie ARS de votre établissement, puis renseignez ses informations et celles de son responsable."
      footer={
        <>
          Déjà un compte ?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <RegisterOrganisationForm categorieInitiale={categorieInitiale} />
    </AuthCard>
  );
}
