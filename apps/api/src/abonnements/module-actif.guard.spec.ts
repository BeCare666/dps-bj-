import { NotFoundException, type ExecutionContext } from "@nestjs/common";
import type { Reflector } from "@nestjs/core";
import { MODULES_METIER_ACTIFS, type ModuleMetierPlateforme } from "@dps/shared";
import { ModuleActifGuard } from "./module-actif.guard.js";

function buildContext(): ExecutionContext {
  return { getHandler: () => vi.fn(), getClass: () => vi.fn() } as unknown as ExecutionContext;
}

function buildGuard(modules: ModuleMetierPlateforme[] | undefined): ModuleActifGuard {
  return new ModuleActifGuard({ getAllAndOverride: vi.fn().mockReturnValue(modules) } as unknown as Reflector);
}

// Vérifie le réglage réel (sans le forçage des tests e2e) : décision client du
// 02/12/2026, NEWS et EI retirés de la plateforme.
describe("ModuleActifGuard", () => {
  it("le réglage livré désactive NEWS et EI", () => {
    expect(MODULES_METIER_ACTIFS).toEqual({ NEWS: false, EI: false });
  });

  it("laisse passer une route sans @ModulesRequis()", () => {
    expect(buildGuard(undefined).canActivate(buildContext())).toBe(true);
  });

  it.each([[["NEWS"]], [["EI"]], [["NEWS", "EI"]]] as ModuleMetierPlateforme[][][])(
    "répond 404 pour une route %j tant que ses modules sont désactivés",
    (modules) => {
      expect(() => buildGuard(modules).canActivate(buildContext())).toThrow(NotFoundException);
    },
  );
});
