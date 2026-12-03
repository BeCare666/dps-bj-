import { BadRequestException, Injectable } from "@nestjs/common";
import { v2 as cloudinary } from "cloudinary";

export interface ResultatUploadCloudinary {
  url: string;
  cloudinaryId: string;
}

// Le SDK rejette avec un objet { message, name, http_code } (pas une Error typée).
function erreurCloudinary(erreur: unknown): { http_code?: number } | null {
  return typeof erreur === "object" && erreur !== null && "http_code" in erreur ? (erreur as { http_code?: number }) : null;
}

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  // 8.13 — pièces jointes EI par défaut. Un dossier par usage pour retrouver et
  // nettoyer facilement les uploads (formations, évaluations externes...).
  async uploadBuffer(
    buffer: Buffer,
    mimeType: string,
    nomFichier: string,
    dossier = "dps-bj/evenements-indesirables",
  ): Promise<ResultatUploadCloudinary> {
    const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
    try {
      const resultat = await cloudinary.uploader.upload(dataUri, {
        folder: dossier,
        resource_type: "auto",
        filename_override: nomFichier,
        use_filename: true,
        unique_filename: true,
      });
      return { url: resultat.secure_url, cloudinaryId: resultat.public_id };
    } catch (erreur) {
      // Cloudinary refuse le contenu (400, ex. « Invalid PDF file ») : le type
      // annoncé par le navigateur est accepté mais le fichier est endommagé ou
      // n'est pas ce qu'il prétend être. Les autres échecs (réseau, identifiants)
      // restent des erreurs serveur.
      if (erreurCloudinary(erreur)?.http_code === 400) {
        throw new BadRequestException(`Fichier invalide ou endommagé : « ${nomFichier} » n'a pas pu être lu. Vérifiez le fichier et réessayez.`);
      }
      throw erreur;
    }
  }

  async supprimer(cloudinaryId: string): Promise<void> {
    await cloudinary.uploader.destroy(cloudinaryId);
  }
}
