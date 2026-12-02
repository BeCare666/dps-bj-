import Image from "next/image";
import Link from "next/link";

// Logo officiel DSP (mise_a_jour/Logo DSP.png) : l'écu entouré du texte
// « Dispositif de la sécurité des patients » et du sigle DSP. public/logo-dsp-complet.png
// en est le recadrage, fond rendu transparent (le blanc de l'écu est conservé). L'écu seul
// (public/logo-dsp-ecu.png) ne sert plus qu'aux petites tailles où le texte
// circulaire serait illisible : favicon et icônes (app/icon.png, app/favicon.ico,
// app/apple-icon.png) et puces décoratives.
export function LogoSymbole({ className = "" }: { className?: string }) {
  return <Image src="/logo-dsp-ecu.png" alt="" aria-hidden="true" width={246} height={310} className={`object-contain ${className}`} />;
}

export function LogoComplet({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/logo-dsp-complet.png"
      alt="DSP, Dispositif de la sécurité des patients"
      width={460}
      height={444}
      priority={priority}
      className={`w-auto object-contain ${className}`}
    />
  );
}

interface LogoProps {
  href?: string;
  className?: string;
  // "clair" : sur fond blanc (défaut). "sombre" : sur les surfaces bleu nuit
  // (footer) — le logo est alors posé sur une pastille blanche.
  variante?: "clair" | "sombre";
  // Hauteur du logo (classe Tailwind), selon la place disponible.
  taille?: string;
}

// Primitive partagée par les shells (vitrine, établissement, admin) et le
// layout d'authentification.
export function Logo({ href = "/", className = "", variante = "clair", taille = "h-14" }: LogoProps) {
  const sombre = variante === "sombre";

  return (
    <Link
      href={href}
      aria-label="DSP, Dispositif de la sécurité des patients, accueil"
      className={`group inline-flex items-center ${sombre ? "rounded-2xl bg-white p-2.5 shadow-[var(--shadow-soft)]" : ""} ${className}`}
    >
      <LogoComplet
        priority
        className={`${taille} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`}
      />
    </Link>
  );
}
