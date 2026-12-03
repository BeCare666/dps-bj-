"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "./api-server";
import { messageErreurApi } from "./api-error";

// Bibliothèque des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md §16).
export interface EtatAction {
  erreur?: string;
  succes?: boolean;
}

// Limite des Server Actions (next.config : bodySizeLimit 4 Mo) et des requêtes
// Vercel : un fichier plus lourd n'atteindrait pas l'API.
const TAILLE_MAX_OCTETS = 4 * 1024 * 1024;

async function terminer(res: Response, repli: string): Promise<EtatAction> {
  if (!res.ok) {
    const corps = await res.json().catch(() => undefined);
    return { erreur: messageErreurApi(corps, repli) };
  }
  revalidatePath("/documents-techniques");
  return { succes: true };
}

export async function mettreAJourSuiviAction(documentId: string, _etat: EtatAction, formData: FormData): Promise<EtatAction> {
  const res = await apiFetch(`/documents-techniques/${documentId}`, {
    method: "PUT",
    body: JSON.stringify({
      statut: String(formData.get("statut") ?? ""),
      dateDocument: String(formData.get("dateDocument") ?? "") || null,
      signataire: String(formData.get("signataire") ?? "").trim() || null,
    }),
  });
  return terminer(res, "Impossible d'enregistrer le suivi du document.");
}

export async function deposerFichierAction(documentId: string, _etat: EtatAction, formData: FormData): Promise<EtatAction> {
  const fichier = formData.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { erreur: "Choisissez un fichier avant d'envoyer." };
  }
  if (fichier.size > TAILLE_MAX_OCTETS) {
    return { erreur: "Fichier trop lourd : 4 Mo au maximum." };
  }
  const corps = new FormData();
  corps.set("fichier", fichier);
  const res = await apiFetch(`/documents-techniques/${documentId}/fichier`, { method: "POST", body: corps });
  return terminer(res, "Impossible d'envoyer le fichier.");
}

export async function retirerFichierAction(documentId: string): Promise<EtatAction> {
  const res = await apiFetch(`/documents-techniques/${documentId}/fichier`, { method: "DELETE" });
  return terminer(res, "Impossible de retirer le fichier.");
}
