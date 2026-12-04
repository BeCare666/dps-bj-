import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CloudinaryService } from "../cloudinary/cloudinary.service.js";
import type { TypeEtablissement } from "../generated/prisma/enums.js";
import type { JwtAccessPayload } from "../auth/types/jwt-payload.type.js";
import type { MettreAJourSuiviDto } from "./dto/mettre-a-jour-suivi.dto.js";

const SELECTION_SUIVI = {
  statut: true,
  dateDocument: true,
  signataire: true,
  fichierUrl: true,
  fichierNom: true,
  fichierTypeMime: true,
  fichierTaille: true,
  updatedAt: true,
  misAJourPar: { select: { nom: true, prenom: true } },
} as const;

type FichierRecu = { buffer: Buffer; mimetype: string; originalname: string; size: number };

// §16 — bibliothèque des documents techniques d'un établissement : le
// référentiel ARS de sa catégorie (EH ou ESPC) et son suivi document par document.
@Injectable()
export class DocumentsTechniquesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async bibliotheque(user: JwtAccessPayload) {
    const organisation = await this.organisation(user);
    const documents = await this.prisma.documentTechnique.findMany({
      where: { typeEtablissement: organisation.type },
      orderBy: { ordre: "asc" },
      select: {
        id: true,
        rubrique: true,
        critere: true,
        niveau: true,
        domaineCode: true,
        domaine: true,
        service: true,
        titre: true,
        contenuMinimal: true,
        ordre: true,
        suivis: { where: { organisationId: organisation.id }, select: SELECTION_SUIVI },
      },
    });
    return {
      categorie: organisation.type,
      documents: documents.map(({ suivis, ...document }) => ({ ...document, suivi: suivis[0] ?? null })),
    };
  }

  // §17.2 — référentiel public : les documents des deux catégories, sans suivi.
  referentiel() {
    return this.prisma.documentTechnique.findMany({
      orderBy: [{ typeEtablissement: "asc" }, { ordre: "asc" }],
      select: {
        id: true,
        typeEtablissement: true,
        rubrique: true,
        critere: true,
        niveau: true,
        domaineCode: true,
        domaine: true,
        service: true,
        titre: true,
        contenuMinimal: true,
        ordre: true,
      },
    });
  }

  async mettreAJourSuivi(documentId: string, dto: MettreAJourSuiviDto, user: JwtAccessPayload) {
    const organisation = await this.organisation(user);
    const document = await this.verifierDocument(documentId, organisation.type);
    // « Non applicable » : protocoles d'un service que l'établissement n'offre pas
    // (fiches de contrôle du Livre 3) ; les autres documents sont toujours exigés.
    if (dto.statut === "NON_APPLICABLE" && document.rubrique !== "PROTOCOLE_SERVICE") {
      throw new BadRequestException("Seuls les protocoles d'un service peuvent être déclarés non applicables");
    }
    const donnees = {
      statut: dto.statut,
      dateDocument: dto.dateDocument ? new Date(dto.dateDocument) : null,
      signataire: dto.signataire?.trim() || null,
      misAJourParId: user.sub,
    };
    return this.prisma.documentEtablissement.upsert({
      where: this.cle(organisation.id, documentId),
      create: { organisationId: organisation.id, documentTechniqueId: documentId, ...donnees },
      update: donnees,
      select: SELECTION_SUIVI,
    });
  }

  // Un seul fichier par document : un nouveau dépôt remplace le précédent.
  async deposerFichier(documentId: string, fichier: FichierRecu, user: JwtAccessPayload) {
    const organisation = await this.organisation(user);
    await this.verifierDocument(documentId, organisation.type);
    const precedent = await this.prisma.documentEtablissement.findUnique({
      where: this.cle(organisation.id, documentId),
      select: { fichierCloudinaryId: true },
    });
    const { url, cloudinaryId } = await this.cloudinary.uploadBuffer(
      fichier.buffer,
      fichier.mimetype,
      fichier.originalname,
      `dps-bj/documents-techniques/${organisation.id}`,
    );
    const donnees = {
      fichierUrl: url,
      fichierCloudinaryId: cloudinaryId,
      fichierNom: fichier.originalname,
      fichierTypeMime: fichier.mimetype,
      fichierTaille: fichier.size,
      misAJourParId: user.sub,
    };
    const suivi = await this.prisma.documentEtablissement.upsert({
      where: this.cle(organisation.id, documentId),
      create: { organisationId: organisation.id, documentTechniqueId: documentId, ...donnees },
      update: donnees,
      select: SELECTION_SUIVI,
    });
    if (precedent?.fichierCloudinaryId) await this.supprimerCloudinary(precedent.fichierCloudinaryId);
    return suivi;
  }

  async retirerFichier(documentId: string, user: JwtAccessPayload) {
    const organisation = await this.organisation(user);
    await this.verifierDocument(documentId, organisation.type);
    const suivi = await this.prisma.documentEtablissement.findUnique({
      where: this.cle(organisation.id, documentId),
      select: { fichierCloudinaryId: true },
    });
    if (!suivi?.fichierCloudinaryId) throw new NotFoundException("Aucun fichier pour ce document");
    const resultat = await this.prisma.documentEtablissement.update({
      where: this.cle(organisation.id, documentId),
      data: {
        fichierUrl: null,
        fichierCloudinaryId: null,
        fichierNom: null,
        fichierTypeMime: null,
        fichierTaille: null,
        misAJourParId: user.sub,
      },
      select: SELECTION_SUIVI,
    });
    await this.supprimerCloudinary(suivi.fichierCloudinaryId);
    return resultat;
  }

  private cle(organisationId: string, documentTechniqueId: string) {
    return { organisationId_documentTechniqueId: { organisationId, documentTechniqueId } };
  }

  private async organisation(user: JwtAccessPayload) {
    const organisation = user.organisationId
      ? await this.prisma.organisation.findUnique({ where: { id: user.organisationId }, select: { id: true, type: true } })
      : null;
    if (!organisation) throw new ForbiddenException("Réservé aux comptes organisation");
    return organisation;
  }

  // Un établissement ne suit que les documents de sa catégorie ARS.
  private async verifierDocument(documentId: string, type: TypeEtablissement) {
    const document = await this.prisma.documentTechnique.findUnique({
      where: { id: documentId },
      select: { typeEtablissement: true, rubrique: true },
    });
    if (!document || document.typeEtablissement !== type) throw new NotFoundException("Document introuvable");
    return document;
  }

  // Le suivi en base fait foi : un échec de suppression chez Cloudinary ne bloque pas.
  private async supprimerCloudinary(cloudinaryId: string) {
    try {
      await this.cloudinary.supprimer(cloudinaryId);
    } catch {
      // fichier orphelin côté Cloudinary, sans effet sur la bibliothèque
    }
  }
}
