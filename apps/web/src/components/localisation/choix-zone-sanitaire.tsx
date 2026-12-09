"use client";

import { useState } from "react";
import { DEPARTEMENTS, ZONES_SANITAIRES } from "@dps/shared";
import { SelectField } from "@/components/ui/field";

// Département puis zone sanitaire : la seconde liste ne propose que les zones
// officielles du département choisi (ZONES_SANITAIRES, @dps/shared).
// Une zone saisie librement avant la liste officielle reste affichée, signalée,
// tant que l'établissement n'en choisit pas une autre.
export function ChoixZoneSanitaire({
  nomDepartement,
  nomZone,
  departementInitial = "",
  zoneInitiale = "",
  requis = false,
}: {
  nomDepartement: string;
  nomZone: string;
  departementInitial?: string;
  zoneInitiale?: string;
  requis?: boolean;
}) {
  const [departement, setDepartement] = useState(departementInitial);
  const [zone, setZone] = useState(zoneInitiale);

  const zones = ZONES_SANITAIRES.filter((z) => z.departement === departement);
  const zoneHorsListe = zone !== "" && !zones.some((z) => z.nom === zone);

  return (
    <>
      <SelectField
        label="Département"
        name={nomDepartement}
        value={departement}
        required={requis}
        onChange={(e) => {
          setDepartement(e.target.value);
          setZone("");
        }}
      >
        <option value="" disabled={requis}>
          {requis ? "Sélectionner…" : "Non renseigné"}
        </option>
        {Object.entries(DEPARTEMENTS).map(([code, libelle]) => (
          <option key={code} value={code}>
            {libelle}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Zone sanitaire"
        name={nomZone}
        value={zone}
        required={requis}
        disabled={!departement}
        onChange={(e) => setZone(e.target.value)}
      >
        <option value="" disabled={requis}>
          {departement ? (requis ? "Sélectionner…" : "Non renseignée") : "Choisissez d'abord le département"}
        </option>
        {zoneHorsListe && <option value={zone}>{zone} (ancienne saisie, à remplacer)</option>}
        {zones.map((z) => (
          <option key={z.code} value={z.nom}>
            {z.nom}
          </option>
        ))}
      </SelectField>
    </>
  );
}
