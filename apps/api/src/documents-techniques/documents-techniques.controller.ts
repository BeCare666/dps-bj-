import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { DocumentsTechniquesService } from "./documents-techniques.service.js";
import { MettreAJourSuiviDto } from "./dto/mettre-a-jour-suivi.dto.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { CurrentUser } from "../auth/decorators/current-user.decorator.js";
import { RoleUtilisateur } from "../generated/prisma/enums.js";
import type { JwtAccessPayload } from "../auth/types/jwt-payload.type.js";

const TAILLE_MAX_FICHIER_OCTETS = 10 * 1024 * 1024; // 10 Mo, comme les pièces jointes EI
const TYPES_MIME_AUTORISES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

// §16.3 — mêmes rôles que l'auto-évaluation : responsable du compte et
// responsable qualité.
@Roles(RoleUtilisateur.RESPONSABLE_COMPTE, RoleUtilisateur.RESP_QUALITE)
@Controller("documents-techniques")
export class DocumentsTechniquesController {
  constructor(private readonly service: DocumentsTechniquesService) {}

  @Get()
  bibliotheque(@CurrentUser() user: JwtAccessPayload) {
    return this.service.bibliotheque(user);
  }

  @Put(":documentId")
  mettreAJourSuivi(
    @Param("documentId") documentId: string,
    @Body() dto: MettreAJourSuiviDto,
    @CurrentUser() user: JwtAccessPayload,
  ) {
    return this.service.mettreAJourSuivi(documentId, dto, user);
  }

  @Post(":documentId/fichier")
  @UseInterceptors(
    FileInterceptor("fichier", {
      limits: { fileSize: TAILLE_MAX_FICHIER_OCTETS },
      fileFilter: (_req, file, callback) => {
        if (!TYPES_MIME_AUTORISES.has(file.mimetype)) {
          callback(new BadRequestException("Fichier non accepté : PDF, Word (.doc, .docx), JPEG ou PNG"), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  deposerFichier(
    @Param("documentId") documentId: string,
    @UploadedFile() fichier: Express.Multer.File | undefined,
    @CurrentUser() user: JwtAccessPayload,
  ) {
    if (!fichier) throw new BadRequestException("Aucun fichier reçu");
    return this.service.deposerFichier(documentId, fichier, user);
  }

  @Delete(":documentId/fichier")
  retirerFichier(@Param("documentId") documentId: string, @CurrentUser() user: JwtAccessPayload) {
    return this.service.retirerFichier(documentId, user);
  }
}
