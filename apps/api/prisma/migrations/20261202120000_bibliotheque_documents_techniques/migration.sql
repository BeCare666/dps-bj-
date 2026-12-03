-- Bibliothèque des documents techniques (ROADMAP_FORMATIONS_VERIFICATION.md §16) :
-- référentiel des documents exigés par les manuels ARS EH / ESPC et suivi par
-- établissement (statut, date, signataire, fichier).
-- CreateTable
CREATE TABLE `documents_techniques` (
    `id` VARCHAR(191) NOT NULL,
    `type_etablissement` ENUM('EH', 'ESPC') NOT NULL,
    `rubrique` ENUM('PROCEDURE', 'LIGNE_DIRECTRICE', 'PROTOCOLE_SERVICE') NOT NULL,
    `critere` VARCHAR(191) NULL,
    `niveau` ENUM('ESSENTIEL', 'FONDAMENTAL', 'AVANCE') NULL,
    `domaine_code` VARCHAR(191) NULL,
    `domaine` VARCHAR(191) NULL,
    `service` VARCHAR(191) NULL,
    `titre` TEXT NOT NULL,
    `contenu_minimal` TEXT NULL,
    `ordre` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `documents_techniques_type_etablissement_rubrique_idx`(`type_etablissement`, `rubrique`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `documents_etablissement` (
    `id` VARCHAR(191) NOT NULL,
    `organisation_id` VARCHAR(191) NOT NULL,
    `document_technique_id` VARCHAR(191) NOT NULL,
    `statut` ENUM('A_REDIGER', 'REDIGE', 'VALIDE', 'DIFFUSE', 'NON_APPLICABLE') NOT NULL DEFAULT 'A_REDIGER',
    `date_document` DATE NULL,
    `signataire` VARCHAR(191) NULL,
    `fichier_url` TEXT NULL,
    `fichier_cloudinary_id` VARCHAR(191) NULL,
    `fichier_nom` VARCHAR(191) NULL,
    `fichier_type_mime` VARCHAR(191) NULL,
    `fichier_taille` INTEGER NULL,
    `mis_a_jour_par_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `documents_etablissement_document_technique_id_idx`(`document_technique_id`),
    INDEX `documents_etablissement_mis_a_jour_par_id_idx`(`mis_a_jour_par_id`),
    UNIQUE INDEX `documents_etablissement_organisation_id_document_technique_i_key`(`organisation_id`, `document_technique_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `documents_etablissement` ADD CONSTRAINT `documents_etablissement_organisation_id_fkey` FOREIGN KEY (`organisation_id`) REFERENCES `organisations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `documents_etablissement` ADD CONSTRAINT `documents_etablissement_document_technique_id_fkey` FOREIGN KEY (`document_technique_id`) REFERENCES `documents_techniques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `documents_etablissement` ADD CONSTRAINT `documents_etablissement_mis_a_jour_par_id_fkey` FOREIGN KEY (`mis_a_jour_par_id`) REFERENCES `utilisateurs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

