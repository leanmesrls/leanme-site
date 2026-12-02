import Image from "next/image";

import { ASSETS } from "@/lib/assets";

/**
 * Grafica «Vita in LeanMe — Christmas Mode in arrivo», pubblicata così com'è.
 */
export function NewsletterChristmasMode() {
  return (
    <figure className="mx-auto max-w-[720px]">
      <Image
        src={ASSETS.leanlab.newsletterChristmasMode}
        alt="Vita in LeanMe. Temporarily fueled by Panettone. Chiusure natalizie: lunedì 7 dicembre test generale di disconnessione, laboratorio chiuso. Dal 23 dicembre al 6 gennaio Christmas Mode on, laboratorio chiuso. Se succede qualcosa di urgente, ci siamo. Riavvio del sistema: 8 gennaio 2027. Nuove idee. Nuovi progetti. Stesse sane follie."
        width={2508}
        height={2508}
        className="h-auto w-full"
        sizes="(max-width: 768px) 100vw, 720px"
        priority
      />
    </figure>
  );
}
