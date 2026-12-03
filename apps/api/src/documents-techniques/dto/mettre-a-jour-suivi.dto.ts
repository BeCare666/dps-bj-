import { IsDateString, IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { StatutDocumentTechnique } from "../../generated/prisma/enums.js";

// §16.3 — suivi d'un document : les ARS demandent un document daté, signé par une
// personne ayant autorité et diffusé de façon contrôlée.
export class MettreAJourSuiviDto {
  @IsEnum(StatutDocumentTechnique)
  statut!: StatutDocumentTechnique;

  // Date du document (AAAA-MM-JJ) ; null ou absent : effacée.
  @IsOptional()
  @IsDateString()
  dateDocument?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  signataire?: string | null;
}
