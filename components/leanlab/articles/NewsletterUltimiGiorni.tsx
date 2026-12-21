import Image from "next/image";
import Link from "next/link";

import { ASSETS } from "@/lib/assets";
import type { LeanLabArticleCta } from "@/types/content";

interface NewsletterUltimiGiorniProps {
  cta?: LeanLabArticleCta;
}

/**
 * Newsletter «Ultimi giorni di apertura» — grafica ufficiale, senza modifiche.
 * L'intera grafica apre The Future Cookie.
 */
export function NewsletterUltimiGiorni({ cta }: NewsletterUltimiGiorniProps) {
  const image = (
    <Image
      src={ASSETS.leanlab.newsletterUltimiGiorni}
      alt="Vita in LeanMe Christmas Edition. Ultimi giorni di apertura: la nostra bacheca è sempre aggiornata. One more thing: abbiamo un ultimo regalo per voi. Unlock date 01.01.2027. Dal 23 dicembre al 6 gennaio Christmas Mode in attivazione, laboratorio chiuso. Riavvio del sistema: 7 gennaio 2027."
      width={682}
      height={1024}
      className="h-auto w-full"
      sizes="(max-width: 768px) 100vw, 720px"
      priority
    />
  );

  return (
    <figure className="mx-auto max-w-[720px]">
      {cta ? (
        <Link
          href={cta.href}
          className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leanme-fuchsia"
          aria-label={cta.label}
        >
          {image}
        </Link>
      ) : (
        image
      )}
    </figure>
  );
}
