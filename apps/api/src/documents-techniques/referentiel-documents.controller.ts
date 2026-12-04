import { Controller, Get } from "@nestjs/common";
import { DocumentsTechniquesService } from "./documents-techniques.service.js";
import { Public } from "../auth/decorators/public.decorator.js";

// §17.2 — référentiel public des documents techniques (EH et ESPC), tel que tiré
// des manuels ARS, sans aucun suivi d'établissement. Contrôleur séparé : le
// contrôleur de la bibliothèque est réservé par rôle au niveau de la classe.
@Controller("documents-techniques/referentiel")
export class ReferentielDocumentsController {
  constructor(private readonly service: DocumentsTechniquesService) {}

  @Public()
  @Get()
  referentiel() {
    return this.service.referentiel();
  }
}
