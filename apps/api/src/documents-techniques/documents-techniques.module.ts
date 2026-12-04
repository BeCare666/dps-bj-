import { Module } from "@nestjs/common";
import { DocumentsTechniquesService } from "./documents-techniques.service.js";
import { DocumentsTechniquesController } from "./documents-techniques.controller.js";
import { ReferentielDocumentsController } from "./referentiel-documents.controller.js";

// §16 — bibliothèque des documents techniques (CloudinaryModule est global).
// §17.2 — référentiel public, déclaré avant la bibliothèque (route plus précise).
@Module({
  controllers: [ReferentielDocumentsController, DocumentsTechniquesController],
  providers: [DocumentsTechniquesService],
})
export class DocumentsTechniquesModule {}
