// Référentiel des documents techniques EH et ESPC (ROADMAP_FORMATIONS_VERIFICATION.md
// §16). Contenu converti des documents Word fournis par le client (dossier
// formations/) par convertir_docx.py, sans réécriture du texte.
//
// Import idempotent : un document est identifié par type d'établissement +
// rubrique + critère + service + intitulé. Les documents absents sont créés, ceux
// déjà en base ne sont pas modifiés (le suivi des établissements y est rattaché).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  NiveauCritere,
  PrismaClient,
  RubriqueDocumentTechnique,
  TypeEtablissement,
} from "../../src/generated/prisma/client.js";

export interface DocumentArs {
  rubrique: RubriqueDocumentTechnique;
  critere: string | null;
  niveau: NiveauCritere | null;
  domaineCode: string | null;
  domaine: string | null;
  service: string | null;
  titre: string;
  contenuMinimal: string | null;
  ordre: number;
}

const dossier = dirname(fileURLToPath(import.meta.url));
export const FICHIERS_DOCUMENTS_ARS: { fichier: string; type: TypeEtablissement }[] = [
  { fichier: "eh.json", type: "EH" },
  { fichier: "espc.json", type: "ESPC" },
];

export function lireDocumentsArs(fichier: string): DocumentArs[] {
  return JSON.parse(readFileSync(join(dossier, fichier), "utf8")) as DocumentArs[];
}

const cle = (d: { rubrique: string; critere: string | null; service: string | null; titre: string }) =>
  `${d.rubrique}|${d.critere ?? ""}|${d.service ?? ""}|${d.titre}`;

export async function importerDocumentsArs(prisma: PrismaClient) {
  for (const { fichier, type } of FICHIERS_DOCUMENTS_ARS) {
    const documents = lireDocumentsArs(fichier);
    const existants = await prisma.documentTechnique.findMany({
      where: { typeEtablissement: type },
      select: { rubrique: true, critere: true, service: true, titre: true },
    });
    const cles = new Set(existants.map(cle));
    const aCreer = documents.filter((d) => !cles.has(cle(d)));
    if (aCreer.length > 0) {
      await prisma.documentTechnique.createMany({
        data: aCreer.map((d) => ({ typeEtablissement: type, ...d })),
      });
    }
    console.log(`Documents techniques ${type} : ${aCreer.length} créé(s), ${documents.length - aCreer.length} déjà présent(s).`);
  }
}
