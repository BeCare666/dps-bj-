-- Tarifs par niveau de critère (demande client du 08/12/2026) : fondamental et
-- avancé à 10 000 / 7 000 / 5 000 FCFA par personne ; essentiel inchangé.
-- Seules les formations restées aux anciens prix par défaut sont modifiées : un
-- prix personnalisé dans l'admin est conservé. Les réservations ne changent pas.
UPDATE `formations`
SET `prix_personne_1_5` = 10000, `prix_personne_6_10` = 7000, `prix_personne_11_plus` = 5000
WHERE `niveau` IN ('FONDAMENTAL', 'AVANCE')
  AND `prix_personne_1_5` = 5000 AND `prix_personne_6_10` = 3000 AND `prix_personne_11_plus` = 2000;
