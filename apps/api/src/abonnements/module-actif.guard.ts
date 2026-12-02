import { applyDecorators, Injectable, NotFoundException, SetMetadata, UseGuards, type CanActivate, type ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { moduleMetierActif, type ModuleMetierPlateforme } from "@dps/shared";

export const MODULES_REQUIS_KEY = "modulesRequis";

// Retrait temporaire des modules NEWS et EI (décision client du 02/12/2026,
// interrupteur `MODULES_METIER_ACTIFS` de @dps/shared). Une route marquée
// répond 404, comme si elle n'existait pas, tant qu'aucun des modules listés
// n'est actif. Le code derrière reste intact.
export const ModulesRequis = (...modules: ModuleMetierPlateforme[]) =>
  applyDecorators(SetMetadata(MODULES_REQUIS_KEY, modules), UseGuards(ModuleActifGuard));

@Injectable()
export class ModuleActifGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const modules = this.reflector.getAllAndOverride<ModuleMetierPlateforme[] | undefined>(MODULES_REQUIS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!modules || modules.length === 0) return true;
    if (modules.some((m) => moduleMetierActif(m))) return true;
    throw new NotFoundException();
  }
}
