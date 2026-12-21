import type {
  LeanLabArticleBodyTemplate,
  LeanLabArticleCta,
} from "@/types/content";

import { NewsletterEpisodio00 } from "./articles/NewsletterEpisodio00";
import { NewsletterEpisodio01 } from "./articles/NewsletterEpisodio01";
import { NewsletterEpisodio02 } from "./articles/NewsletterEpisodio02";
import { NewsletterEpisodio03 } from "./articles/NewsletterEpisodio03";
import { NewsletterEpisodio04 } from "./articles/NewsletterEpisodio04";
import { NewsletterEpisodio05 } from "./articles/NewsletterEpisodio05";
import { NewsletterEpisodio06 } from "./articles/NewsletterEpisodio06";
import { NewsletterEpisodio07 } from "./articles/NewsletterEpisodio07";
import { NewsletterChristmasMode } from "./articles/NewsletterChristmasMode";
import { NewsletterUltimiGiorni } from "./articles/NewsletterUltimiGiorni";
import { NewsletterRicercaEpisodio01 } from "./articles/NewsletterRicercaEpisodio01";
import { NewsletterRicercaEpisodio02 } from "./articles/NewsletterRicercaEpisodio02";
import { AiActRegoleIntelligenzaArtificiale } from "./articles/AiActRegoleIntelligenzaArtificiale";
import { AiValoreCompetenzeProfessionali } from "./articles/AiValoreCompetenzeProfessionali";
import { DigitalTwinGemelliDigitali } from "./articles/DigitalTwinGemelliDigitali";
import { ProgettiOlografiaEventiPhygital } from "./articles/ProgettiOlografiaEventiPhygital";
import { ProgettiParoleCheCurano } from "./articles/ProgettiParoleCheCurano";
import { ProgettiSanLazzaro } from "./articles/ProgettiSanLazzaro";
import { ProgettiSynlabSaluteComunicazione } from "./articles/ProgettiSynlabSaluteComunicazione";

interface LeanLabArticleBodyProps {
  template: LeanLabArticleBodyTemplate;
  cta?: LeanLabArticleCta;
  videoCta?: LeanLabArticleCta;
}

export function LeanLabArticleBody({
  template,
  cta,
  videoCta,
}: LeanLabArticleBodyProps) {
  switch (template) {
    case "newsletter-episodio-00":
      return <NewsletterEpisodio00 />;
    case "newsletter-episodio-01":
      return <NewsletterEpisodio01 cta={cta} />;
    case "newsletter-episodio-02":
      return <NewsletterEpisodio02 cta={cta} />;
    case "newsletter-episodio-03":
      return <NewsletterEpisodio03 cta={cta} />;
    case "newsletter-episodio-04":
      return <NewsletterEpisodio04 cta={cta} />;
    case "newsletter-episodio-05":
      return <NewsletterEpisodio05 cta={cta} />;
    case "newsletter-episodio-06":
      return <NewsletterEpisodio06 cta={cta} />;
    case "newsletter-episodio-07":
      return <NewsletterEpisodio07 cta={cta} />;
    case "newsletter-christmas-mode":
      return <NewsletterChristmasMode />;
    case "newsletter-ultimi-giorni":
      return <NewsletterUltimiGiorni cta={cta} />;
    case "newsletter-ricerca-episodio-01":
      return <NewsletterRicercaEpisodio01 videoCta={videoCta} />;
    case "newsletter-ricerca-episodio-02":
      return <NewsletterRicercaEpisodio02 />;
    case "progetti-san-lazzaro":
      return <ProgettiSanLazzaro />;
    case "progetti-parole-che-curano":
      return <ProgettiParoleCheCurano />;
    case "progetti-olografia-eventi-phygital":
      return <ProgettiOlografiaEventiPhygital />;
    case "progetti-synlab-salute-comunicazione":
      return <ProgettiSynlabSaluteComunicazione />;
    case "digital-twin-gemelli-digitali":
      return <DigitalTwinGemelliDigitali />;
    case "ai-act-regole-intelligenza-artificiale":
      return <AiActRegoleIntelligenzaArtificiale videoCta={videoCta} />;
    case "ai-valore-competenze-professionali":
      return <AiValoreCompetenzeProfessionali videoCta={videoCta} />;
    default:
      return null;
  }
}
