import "reflect-metadata";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { BadRequestException, ForbiddenException, NotFoundException } from "@nestjs/common";
import { DocumentsTechniquesService } from "./documents-techniques.service.js";
import type { JwtAccessPayload } from "../auth/types/jwt-payload.type.js";

// Référentiel (prisma/documents-ars/), converti des documents Word du dossier
// formations/ (ROADMAP_FORMATIONS_VERIFICATION.md §16).
const dossier = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "prisma", "documents-ars");
type Doc = { rubrique: string; critere: string | null; niveau: string | null; service: string | null; titre: string; ordre: number };
const lire = (f: string) => JSON.parse(readFileSync(join(dossier, f), "utf8")) as Doc[];

describe("référentiel des documents techniques", () => {
  it("EH : 111 procédures, 27 lignes directrices et outils, 14 services", () => {
    const eh = lire("eh.json");
    expect(eh.filter((d) => d.rubrique === "PROCEDURE")).toHaveLength(111);
    expect(eh.filter((d) => d.rubrique === "LIGNE_DIRECTRICE")).toHaveLength(27);
    expect(eh.filter((d) => d.rubrique === "PROTOCOLE_SERVICE")).toHaveLength(14);
  });

  it("ESPC : procédures des tableaux essentiels (30), fondamentaux (66 lignes), avancés (15 lignes)", () => {
    const procedures = lire("espc.json").filter((d) => d.rubrique === "PROCEDURE");
    expect(procedures.filter((d) => d.niveau === "ESSENTIEL")).toHaveLength(30);
    expect(procedures.filter((d) => d.niveau === "FONDAMENTAL")).toHaveLength(66);
    expect(procedures.filter((d) => d.niveau === "AVANCE")).toHaveLength(15);
  });

  it("le niveau suit le 3e chiffre du code critère ; ordre continu ; intitulés renseignés", () => {
    for (const fichier of ["eh.json", "espc.json"]) {
      const docs = lire(fichier);
      docs.forEach((d, i) => {
        expect(d.ordre).toBe(i + 1);
        expect(d.titre.length).toBeGreaterThan(2);
        const m = d.critere?.match(/[A-E]\.\d+\.(\d)\.\d+/);
        if (m) expect(d.niveau).toBe({ "1": "ESSENTIEL", "2": "FONDAMENTAL", "3": "AVANCE" }[m[1]]);
        if (d.rubrique === "PROTOCOLE_SERVICE") expect(d.service).toBeTruthy();
      });
    }
  });
});

const responsable = (organisationId: string | null): JwtAccessPayload => ({
  sub: "u1",
  typeCompte: organisationId ? "ORGANISATION" : "INDIVIDUEL",
  organisationId,
  serviceId: null,
  roles: ["RESPONSABLE_COMPTE"],
}) as JwtAccessPayload;

function service(typeOrganisation: "EH" | "ESPC", typeDocument: "EH" | "ESPC", rubrique = "PROCEDURE") {
  const prisma = {
    organisation: { findUnique: vi.fn().mockResolvedValue({ id: "org1", type: typeOrganisation }) },
    documentTechnique: { findUnique: vi.fn().mockResolvedValue({ typeEtablissement: typeDocument, rubrique }) },
    documentEtablissement: { upsert: vi.fn().mockResolvedValue({ statut: "VALIDE" }) },
  };
  return { prisma, service: new DocumentsTechniquesService(prisma as never, {} as never) };
}

describe("DocumentsTechniquesService", () => {
  it("un compte sans établissement n'a pas de bibliothèque", async () => {
    const { service: s } = service("EH", "EH");
    await expect(s.bibliotheque(responsable(null))).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("un établissement ne suit pas un document de l'autre catégorie ARS", async () => {
    const { service: s, prisma } = service("EH", "ESPC");
    await expect(s.mettreAJourSuivi("d1", { statut: "VALIDE" } as never, responsable("org1"))).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.documentEtablissement.upsert).not.toHaveBeenCalled();
  });

  it("enregistre statut, date et signataire de l'établissement", async () => {
    const { service: s, prisma } = service("ESPC", "ESPC");
    await s.mettreAJourSuivi("d1", { statut: "VALIDE", dateDocument: "2026-11-30", signataire: "  Dr A. " } as never, responsable("org1"));
    const appel = prisma.documentEtablissement.upsert.mock.calls[0][0];
    expect(appel.where).toEqual({ organisationId_documentTechniqueId: { organisationId: "org1", documentTechniqueId: "d1" } });
    expect(appel.update).toMatchObject({ statut: "VALIDE", signataire: "Dr A.", misAJourParId: "u1" });
    expect(appel.update.dateDocument).toEqual(new Date("2026-11-30"));
  });

  it("« non applicable » réservé aux protocoles d'un service", async () => {
    const procedure = service("EH", "EH", "PROCEDURE");
    await expect(
      procedure.service.mettreAJourSuivi("d1", { statut: "NON_APPLICABLE" } as never, responsable("org1")),
    ).rejects.toBeInstanceOf(BadRequestException);
    const protocole = service("EH", "EH", "PROTOCOLE_SERVICE");
    await protocole.service.mettreAJourSuivi("d2", { statut: "NON_APPLICABLE" } as never, responsable("org1"));
    expect(protocole.prisma.documentEtablissement.upsert).toHaveBeenCalledOnce();
  });

  it("référentiel public (§17.2) : aucune donnée de suivi d'établissement", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const s = new DocumentsTechniquesService({ documentTechnique: { findMany } } as never, {} as never);
    await s.referentiel();
    const { select } = findMany.mock.calls[0][0];
    expect(select).not.toHaveProperty("suivis");
    expect(select).toMatchObject({ typeEtablissement: true, rubrique: true, titre: true, contenuMinimal: true });
  });
});
