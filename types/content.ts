export type NavIcon = "suite";

export interface NavItem {
  label: string;
  href: string;
  icon?: NavIcon;
  children?: NavItem[];
}

export interface SocialLink {
  label: string;
  href: string;
  platform: string;
}

export interface SiteConfig {
  name: string;
  company: string;
  claim: string;
  claimSecondary: string;
  url: string;
  locale: string;
  language: string;
  navigation: NavItem[];
  footer: {
    tagline: string;
    copyright: string;
    social: SocialLink[];
    legalLinks: NavItem[];
  };
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    keywords: string[];
  };
}

export interface CTA {
  label: string;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
}

export interface ImageAsset {
  src: string;
  alt: string;
  replaceHint: string;
  width?: number;
  height?: number;
  /** contain mostra tutta la grafica nella card. cover è il ritaglio delle altre anteprime. */
  fit?: "cover" | "contain";
}

export interface SectionBase {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PercorsoVignette {
  id: string;
  image: ImageAsset;
  width?: number;
  height?: number;
  displayScale?: number;
}

export interface PercorsoServiceContact {
  title: string;
  text: string;
  email: string;
  buttonLabel: string;
}

export interface PercorsoServiceArea {
  label: string;
  title: string;
  subtitle: string;
  paragraphs?: string[];
  contact?: PercorsoServiceContact;
}

/** Due aree di servizio sulla stessa pagina percorso, con pari gerarchia. */
export interface PercorsoServiceAreas {
  bridge: string;
  management: PercorsoServiceArea;
  technology: PercorsoServiceArea;
}

export interface Percorso {
  slug: string;
  title: string;
  shortDescription: string;
  description: string | string[];
  icon: string;
  image: ImageAsset;
  services?: string[];
  serviceAreas?: PercorsoServiceAreas;
  vignettes?: PercorsoVignette[];
  vignetteArrowBetween?: boolean;
  leanLabTag?: string;
  faq?: FaqItem[];
  inPocheParole?: string[];
}

export interface LeanAgentProfile {
  title: string;
  tagline: string[];
  quote: string;
  about: string[];
  identity: {
    role: string;
    inspiration: string;
    guidingPrinciple: string;
    mission: string;
    motto: string;
  };
  competencies: string[];
  triggers: string[];
  collaborators: string[];
  externalConnections?: Array<{ slug: string; name: string }>;
  superpower: string;
  teamValue: string;
  tools: string[];
}

export interface LeanAgent {
  slug: string;
  name: string;
  role: string;
  specialty: string;
  action?: string;
  actionColor?: string;
  description: string;
  image: ImageAsset;
  cardImage: ImageAsset;
  profile?: LeanAgentProfile;
}

export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  description: string;
  image: ImageAsset;
}

export interface Specialist {
  slug: string;
  name: string;
  area: string;
  description: string;
}

export interface StaffData {
  intro: SectionBase;
  people: TeamMember[];
  leanAgents: LeanAgent[];
  network: {
    title: string;
    areas?: string;
    description: string;
    image?: ImageAsset;
    specialists: Specialist[];
  };
}

export interface LeanLabCategory {
  slug: string;
  title: string;
  description: string;
}

export type LeanLabArticleBodyTemplate =
  | "newsletter-episodio-00"
  | "newsletter-episodio-01"
  | "newsletter-episodio-02"
  | "newsletter-episodio-03"
  | "newsletter-episodio-04"
  | "newsletter-episodio-05"
  | "newsletter-episodio-06"
  | "newsletter-episodio-07"
  | "newsletter-christmas-mode"
  | "newsletter-ultimi-giorni"
  | "newsletter-ricerca-episodio-01"
  | "newsletter-ricerca-episodio-02"
  | "progetti-san-lazzaro"
  | "progetti-parole-che-curano"
  | "progetti-olografia-eventi-phygital"
  | "progetti-synlab-salute-comunicazione"
  | "digital-twin-gemelli-digitali"
  | "ai-act-regole-intelligenza-artificiale"
  | "ai-valore-competenze-professionali";

export interface LeanLabArticleCta {
  /** URL azione (quiz, form, risorsa esterna). */
  href: string;
  /** Etichetta visibile su articolo e anteprime. */
  label: string;
}

export interface LeanLabArticleAudio {
  /** File audio servito dal sito, es. la registrazione di una puntata. */
  src: string;
  /** Didascalia del player, letta anche come alternativa se l'audio non parte. */
  label: string;
}

export interface LeanLabArticleBlock {
  id: string;
  heading: string;
  paragraphs: string[];
  /** Clip dell'episodio, se il blocco è una puntata. */
  audio?: LeanLabArticleAudio;
  /** Link alla pagina dell'episodio, sotto il testo. */
  link?: LeanLabArticleLink;
}

export interface LeanLabArticleLink {
  href: string;
  label: string;
}

export interface LeanLabArticle {
  slug: string;
  category: string;
  title: string;
  /** Testo card/SEO; array = più paragrafi nel box riepilogo. */
  excerpt: string | string[];
  /** Meta description dedicata, quando il box riepilogo non è il testo SEO. */
  metaDescription?: string;
  /** Title SEO dedicato, quando diverso dal titolo editoriale in pagina. */
  metaTitle?: string;
  date: string;
  readTime: string;
  image: ImageAsset;
  /** Anteprima quadrata delle card, quando la grafica di pagina è un banner largo. */
  cardImage?: ImageAsset;
  /** Seconda grafica nel corpo, per esempio la copertina di un libro. */
  secondaryImage?: ImageAsset;
  author: string;
  tags?: string[];
  /** Template corpo articolo (es. newsletter con layout dedicato). */
  bodyTemplate?: LeanLabArticleBodyTemplate;
  /** Nasconde immagine hero standard quando il corpo include grafica completa. */
  hideDefaultImage?: boolean;
  /** Se false, l'URL diretto funziona ma l'articolo non compare in liste, sitemap e catalogo. */
  listed?: boolean;
  /**
   * Istante ISO, con fuso, da cui l'articolo entra in liste, sitemap e indice.
   * Prima di quell'ora la pagina resta raggiungibile dall'URL diretto.
   */
  publishAt?: string;
  /** CTA opzionale (es. quiz newsletter) — articolo + anteprime LeanLab. */
  cta?: LeanLabArticleCta;
  /** Link al video sbloccato (campagne newsletter chiuse). */
  videoCta?: LeanLabArticleCta;
  /** Puntate Lean Academy da mostrare tra i contenuti attinenti. */
  relatedAcademySlugs?: string[];
  /** Registrazione audio della pagina (intervista, puntata). */
  audio?: LeanLabArticleAudio;
  /** Corpo editoriale in blocchi, quando non c'è un template dedicato. */
  blocks?: LeanLabArticleBlock[];
  /** Approfondimenti interni o esterni, dopo il corpo. */
  relatedLinks?: LeanLabArticleLink[];
  /** Riassunto GEO in fondo alla pagina articolo. */
  inPocheParole?: string[];
  /** Domande frequenti, dopo la grafica e prima di In poche parole. */
  faq?: FaqItem[];
}

export interface LeanLabPageData {
  pageIntro: {
    subtitle: string;
    descriptions: string[];
  };
  intro: {
    sections: Array<{
      title: string;
      content: string[];
    }>;
  };
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  url?: string;
  image?: ImageAsset;
}

export interface AcademyResource {
  slug: string;
  title: string;
  type: string;
  description: string;
  image: ImageAsset;
  href: string;
  /** Visibile nell'area pubblica. Le risorse senza flag restano in catalogo, non online. */
  published?: boolean;
  tag?: string;
  /** Serie pubblica, es. l'intervista radio in più episodi. */
  series?: string;
  /** Titolo dentro il box della serie, senza ripetere il nome della serie. */
  episodeTitle?: string;
  video?: {
    src: string;
    poster: string;
  };
  /** Registrazione audio, per le puntate podcast. */
  audio?: {
    src: string;
    label: string;
  };
  /** Testo della puntata, alternativa alla registrazione. */
  paragraphs?: string[];
  /** Articolo LeanLab collegato, se la puntata nasce da una newsletter. */
  articleHref?: string;
  /** Riassunto in fondo alla pagina. */
  inPocheParole?: string[];
  /** Domande frequenti, prima del riassunto. */
  faq?: FaqItem[];
}

export interface AcademyData {
  intro: SectionBase;
  /** Stato pagina pubblica: Teresa e /lean-academy lo leggono dallo stesso campo. */
  pageStatus: "coming_soon" | "live";
  publicArea: {
    title: string;
    description: string;
    series?: {
      id: string;
      title: string;
      description: string;
      image?: ImageAsset;
      /** Etichetta del tag, se è diversa dal titolo della serie. */
      categoryLabel?: string;
    }[];
    resources: AcademyResource[];
  };
  reservedArea: {
    title: string;
    description: string;
    features: string[];
  };
}

export interface ContactData {
  intro: SectionBase;
  introBlocks: string[];
  legalAddress: {
    label: string;
    lines: string[];
  };
  operationalAddress: {
    label: string;
    lines: string[];
  };
  phone: {
    label: string;
    value: string;
    href: string;
  };
  email: {
    label: string;
    value: string;
    href: string;
  };
  eventEmail?: {
    label: string;
    value: string;
    href: string;
  };
  openingHours?: {
    label: string;
    lines: string[];
  };
  social: SocialLink[];
  map: {
    embedUrl: string;
    label: string;
  };
  foundation: {
    title: string;
    description: string;
    sectionTitle?: string;
    donateLabel?: string;
    donateUrl?: string;
  };
  piva?: {
    label: string;
    value: string;
  };
  pec?: {
    label: string;
    value: string;
    href: string;
  };
  sdi?: {
    label: string;
    value: string;
  };
  form: {
    title: string;
    description: string;
    submitLabel: string;
    iframeId?: string;
    iframeSrc?: string;
    embedHandlerOrigin?: string;
  };
}

export interface NewsletterData {
  intro: {
    title: string;
    subtitle: string;
  };
  introBlocks: string[];
  form: {
    iframeId: string;
    title: string;
    src: string;
    embedHandlerOrigin: string;
  };
}

export interface PrenotaConsulenzaData {
  intro: {
    title: string;
    subtitle: string;
  };
  introBlocks: string[];
  form: {
    iframeId: string;
    title: string;
    src: string;
    embedHandlerOrigin: string;
  };
}

export interface PercorsiConsultationCta {
  label: string;
  href: string;
}

export interface ChiSiamoPanel {
  id: string;
  image: string;
  alt: string;
}

export interface ChiSiamoTeamMember {
  slug: string;
  name: string;
  role?: string;
  image: string;
  cta?: { label: string; href: string };
}

export interface ChiSiamoPersonProfile {
  quote?: string;
  identity: {
    title: string;
    background: string;
    path: string;
    experience: string;
    focus: string;
  };
  pillars: string[];
  sections: Array<{
    id: string;
    title: string;
    paragraphs: string[];
  }>;
  surprise?: {
    title: string;
    paragraphs: string[];
    image?: string;
    imageAlt?: string;
  };
  accentImage?: {
    src: string;
    alt: string;
  };
}

export interface ChiSiamoPerson {
  slug: string;
  name: string;
  role: string;
  tagline: string;
  bio: string[];
  image: string;
  profile?: ChiSiamoPersonProfile;
}

export interface ChiSiamoData {
  intro: SectionBase;
  hero: {
    background: string;
    imageAlt: string;
  };
  comic: {
    row1: ChiSiamoPanel[];
    row3: ChiSiamoPanel[];
    row4: ChiSiamoPanel[];
  };
  teaser: {
    text: string;
  };
  actions: {
    staff: { label: string; href: string };
    connect: { label: string; href: string };
    /** Prima dei fumetti: il breve racconto su Amazon. */
    book?: { label: string; href: string };
  };
  comicIntro: {
    title: string;
  };
  leanThinking: {
    title: string;
    content: string[];
  };
  team: {
    members: ChiSiamoTeamMember[];
  };
  manifesto: {
    title: string;
    content: string[];
  };
  people: Record<string, ChiSiamoPerson>;
}

export interface HomepageSection {
  id: string;
  enabled: boolean;
}

export interface HomepageData {
  hero: {
    title: string;
    subtitle: string;
    claim: string;
    description: string;
    image: ImageAsset;
    primaryCta: CTA;
    secondaryCta: CTA;
  };
  humanAi: SectionBase & {
    content: string[];
    image: ImageAsset;
    cta: CTA;
  };
  percorsiTrasformazione: SectionBase & {
    items: Array<{
      title: string;
      description: string;
      icon: string;
    }>;
  };
  soluzioniSuMisura: SectionBase & {
    items: Array<{
      title: string;
      description: string;
      image: ImageAsset;
    }>;
  };
  metodoLeanMe: SectionBase & {
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  leanAgentTeam: SectionBase & {
    description: string;
  };
  leanLab: SectionBase & {
    description: string;
    cta: CTA;
  };
  caseStudies: SectionBase & {
    items: Array<{
      title: string;
      client: string;
      description: string;
      image: ImageAsset;
      href: string;
    }>;
    cta: CTA;
  };
  cta: SectionBase & {
    primaryCta: CTA;
    secondaryCta: CTA;
  };
}

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  description: string;
  image: ImageAsset;
  results: string[];
}

export interface LegalDocumentSubsection {
  title: string;
  paragraphs: string[];
}

export interface LegalDocumentLink {
  label: string;
  href: string;
}

export interface LegalDocumentSection {
  id: string;
  title: string;
  paragraphs?: string[];
  footerParagraphs?: string[];
  subsections?: LegalDocumentSubsection[];
  lines?: string[];
  items?: string[];
  email?: string;
  links?: LegalDocumentLink[];
  embedPlaceholder?: string;
}

export interface LegalDocumentData {
  hero: {
    title: string;
    subtitle?: string;
    lastUpdated: string;
  };
  notice?: string;
  sections: LegalDocumentSection[];
}

export interface CreditsMember {
  name: string;
  role: string;
  description: string;
}

export interface CreditsData {
  hero: {
    title: string;
    subtitle: string;
  };
  intro: string[];
  people: {
    title: string;
    members: CreditsMember[];
  };
  agents: {
    title: string;
    members: CreditsMember[];
  };
  technologies: {
    title: string;
    intro: string;
    items: string[];
    footer: string;
  };
}

export interface SuiteTool {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  href: string | null;
  external: boolean;
  ctaLabel: string;
  status: "live" | "coming_soon";
}

export interface SuiteData {
  intro: {
    title: string;
    subtitle: string;
    description: string[];
  };
  toolsTitle: string;
  tools: SuiteTool[];
}
