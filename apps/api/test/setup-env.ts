// Charge apps/api/.env avant l'instanciation d'AppModule dans les tests e2e —
// sans ça, PrismaService plante au démarrage (DATABASE_URL undefined), même
// erreur que celle déjà documentée pour `nest start` dans ROADMAP.md.
// Miroir de la première ligne de src/main.ts.
import "dotenv/config";

// Modules NEWS et EI retirés de la plateforme (MODULES_METIER_ACTIFS, décision
// client du 02/12/2026) mais conservés : les tests e2e les activent ici, et
// ici seulement, pour continuer à vérifier le code mis de côté. Le
// comportement « module désactivé → 404 » est vérifié sans ce forçage par
// src/abonnements/module-actif.guard.spec.ts.
import { vi } from "vitest";

vi.mock("@dps/shared", async (importOriginal) => {
  const original = await importOriginal<typeof import("@dps/shared")>();
  return {
    ...original,
    MODULES_METIER_ACTIFS: { NEWS: true, EI: true },
    moduleMetierActif: () => true,
    abonnementsActifs: () => true,
  };
});
