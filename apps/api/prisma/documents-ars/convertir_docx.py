# Conversion de la liste des documents techniques exigés par les manuels ARS
# (dossier formations/ fourni par le client) vers les JSON lus par importer.ts.
#
#   python -I apps/api/prisma/documents-ars/convertir_docx.py
#
# Sources (ROADMAP_FORMATIONS_VERIFICATION.md §16) :
#   - EH   : « Formations et procédures ARS_EH.docx »
#            §2 procédures, politiques et lignes directrices (tableaux 5 à 9),
#            §3 lignes directrices (10), protocoles et outils (11), protocoles écrits
#            par service (12).
#   - ESPC : « Formations, procédures, protocoles et lignes directrices – Manuel ESPC.docx »
#            §2 procédures, politiques et plans (tableaux 2 à 4 : essentiels,
#            fondamentaux, avancés), §3 lignes directrices et outils (5), contenus des
#            listes de documents (6), protocoles écrits par fiche de contrôle (7).
# Le texte est repris tel quel, une entrée par ligne de tableau. Le niveau se lit
# au 3e chiffre du premier code critère (règle énoncée par les deux documents).
import json
import re
import sys
from pathlib import Path

from docx import Document

sys.stdout.reconfigure(encoding="utf-8")
RACINE = Path(__file__).resolve().parents[4]
DOSSIER = RACINE / "formations"
SORTIE = Path(__file__).resolve().parent

NIVEAU_CHIFFRE = {"1": "ESSENTIEL", "2": "FONDAMENTAL", "3": "AVANCE"}
NIVEAU_LETTRE = {"E": "ESSENTIEL", "F": "FONDAMENTAL", "A": "AVANCE"}
# Libellés des domaines : intertitres « Domaine X — … » du document EH ; pour
# l'ESPC, ceux de la grille officielle (mêmes libellés que prisma/formations-ars).
DOMAINES = {
    "EH": {
        "A": "Direction et gestion",
        "B": "Implication des patients et du public",
        "C": "Pratiques cliniques sécurisées",
        "D": "Environnement sécurisé",
        "E": "Apprentissage continu",
    },
    "ESPC": {
        "A": "Leadership et gestion",
        "B": "Implication des patients et de la communauté",
        "C": "Pratiques cliniques sécurisées fondées sur des bases factuelles",
        "D": "Environnement sécurisé",
        "E": "Apprentissage continu",
    },
}
CODE = re.compile(r"\b([A-E])\.\d+\.(\d)\.\d+\b")


def texte(cellule) -> str:
    lignes = [l.strip() for l in cellule.text.split("\n")]
    return " ".join(l for l in lignes if l)


def niveau(critere: str, lettre: str | None = None) -> str | None:
    m = CODE.search(critere)
    if m:
        return NIVEAU_CHIFFRE[m.group(2)]
    return NIVEAU_LETTRE.get(lettre or "")


def domaine(type_: str, critere: str) -> tuple[str | None, str | None]:
    m = re.match(r"([A-E])\.", critere)
    if not m:
        return None, None
    return m.group(1), DOMAINES[type_][m.group(1)]


def entree(type_, rubrique, critere, titre, contenu=None, service=None, lettre=None):
    code, libelle = domaine(type_, critere) if critere else (None, None)
    return {
        "rubrique": rubrique,
        "critere": critere or None,
        "niveau": niveau(critere, lettre) if critere else None,
        "domaineCode": code,
        "domaine": libelle,
        "service": service,
        "titre": titre,
        "contenuMinimal": contenu or None,
    }


def verifier_entete(tableau, attendu: list[str], nom: str):
    entete = [texte(c) for c in tableau.rows[0].cells]
    if entete != attendu:
        raise SystemExit(f"{nom} : en-tête inattendu {entete}, attendu {attendu}")


def eh() -> list[dict]:
    d = Document(DOSSIER / "Formations et procédures ARS_EH.docx")
    t = d.tables
    docs = []
    for i in range(5, 10):
        verifier_entete(t[i], ["Critère", "Niveau", "Document attendu"], f"EH tableau {i}")
        for r in t[i].rows[1:]:
            c = r.cells
            docs.append(entree("EH", "PROCEDURE", texte(c[0]), texte(c[2]), lettre=texte(c[1])))
    verifier_entete(t[10], ["Critère", "Niveau", "Ligne directrice", "Contenu minimal précisé par le manuel"], "EH tableau 10")
    verifier_entete(t[11], ["Critère", "Niveau", "Protocole ou outil", "Contenu minimal"], "EH tableau 11")
    for i in (10, 11):
        for r in t[i].rows[1:]:
            c = r.cells
            critere = texte(c[0])
            # « Tableau 17 » : document cité sans critère propre (référence au manuel).
            if not CODE.search(critere) and not re.match(r"[A-E]\.\d", critere):
                docs.append(entree("EH", "LIGNE_DIRECTRICE", None, texte(c[2]), f"{texte(c[3])} ({critere})"))
            else:
                docs.append(entree("EH", "LIGNE_DIRECTRICE", critere, texte(c[2]), texte(c[3]), lettre=texte(c[1])))
    verifier_entete(t[12], ["Service", "Protocoles et procédures écrits"], "EH tableau 12")
    for r in t[12].rows[1:]:
        c = r.cells
        docs.append(entree("EH", "PROTOCOLE_SERVICE", None, texte(c[0]), texte(c[1]), service=texte(c[0])))
    return docs


def espc() -> list[dict]:
    d = Document(DOSSIER / "Formations, procédures, protocoles et lignes directrices – Manuel ESPC.docx")
    t = d.tables
    docs = []
    for i in range(2, 5):
        verifier_entete(t[i], ["Critère", "Domaine", "Documents attendus"], f"ESPC tableau {i}")
        for r in t[i].rows[1:]:
            c = r.cells
            docs.append(entree("ESPC", "PROCEDURE", texte(c[0]), texte(c[2])))
    verifier_entete(t[5], ["Critère", "Niveau", "Ligne directrice ou outil", "Contenu minimal précisé par le manuel"], "ESPC tableau 5")
    for r in t[5].rows[1:]:
        c = r.cells
        docs.append(entree("ESPC", "LIGNE_DIRECTRICE", texte(c[0]), texte(c[2]), texte(c[3]), lettre=texte(c[1])))
    verifier_entete(t[6], ["Document", "Ce qu'il doit couvrir"], "ESPC tableau 6")
    for r in t[6].rows[1:]:
        c = r.cells
        docs.append(entree("ESPC", "LIGNE_DIRECTRICE", None, texte(c[0]), texte(c[1])))
    verifier_entete(t[7], ["Fiche", "Protocoles et procédures écrits"], "ESPC tableau 7")
    for r in t[7].rows[1:]:
        c = r.cells
        docs.append(entree("ESPC", "PROTOCOLE_SERVICE", None, texte(c[0]), texte(c[1]), service=texte(c[0])))
    return docs


for nom, docs in (("eh.json", eh()), ("espc.json", espc())):
    for ordre, doc in enumerate(docs, start=1):
        doc["ordre"] = ordre
    (SORTIE / nom).write_text(json.dumps(docs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    par_rubrique = {}
    for doc in docs:
        par_rubrique[doc["rubrique"]] = par_rubrique.get(doc["rubrique"], 0) + 1
    print(nom, len(docs), par_rubrique)
