import { Module } from "@nestjs/common";
import { DocumentsTechniquesService } from "./documents-techniques.service.js";
import { DocumentsTechniquesController } from "./documents-techniques.controller.js";

// §16 — bibliothèque des documents techniques (CloudinaryModule est global).
@Module({
  controllers: [DocumentsTechniquesController],
  providers: [DocumentsTechniquesService],
})
export class DocumentsTechniquesModule {}
