import "reflect-metadata";
import { describe, expect, it, vi } from "vitest";
import { BadRequestException } from "@nestjs/common";

// Fonction simple (pas vi.fn) : le suivi des promesses de vi.fn signale le rejet
// comme non géré avant que le service ne l'intercepte.
let upload: (...args: unknown[]) => Promise<unknown> = async () => ({});
vi.mock("cloudinary", () => ({
  v2: { config: vi.fn(), uploader: { upload: (...args: unknown[]) => upload(...args), destroy: vi.fn() } },
}));

const { CloudinaryService } = await import("./cloudinary.service.js");

describe("CloudinaryService.uploadBuffer", () => {
  const service = new CloudinaryService();
  const envoyer = () => service.uploadBuffer(Buffer.from("x"), "application/pdf", "procedure.pdf", "dps-bj/test");

  it("renvoie l'URL et l'identifiant du fichier envoyé", async () => {
    upload = async () => ({ secure_url: "https://res.cloudinary.com/x.pdf", public_id: "dps-bj/test/x" });
    await expect(envoyer()).resolves.toEqual({ url: "https://res.cloudinary.com/x.pdf", cloudinaryId: "dps-bj/test/x" });
  });

  it("fichier refusé par Cloudinary (400, ex. PDF endommagé) → 400 avec un message clair", async () => {
    upload = async () => { throw { message: "Invalid PDF file", name: "Error", http_code: 400 }; };
    const erreur = await envoyer().catch((e: unknown) => e);
    expect(erreur).toBeInstanceOf(BadRequestException);
    expect((erreur as BadRequestException).message).toContain("Fichier invalide ou endommagé");
    expect((erreur as BadRequestException).message).toContain("procedure.pdf");
  });

  it("autres échecs (identifiants, réseau) : l'erreur d'origine est conservée", async () => {
    const refus = { message: "Invalid api_key", name: "Error", http_code: 401 };
    upload = async () => { throw refus; };
    await expect(envoyer()).rejects.toBe(refus);
    const reseau = new Error("ECONNRESET");
    upload = async () => { throw reseau; };
    await expect(envoyer()).rejects.toBe(reseau);
  });
});
