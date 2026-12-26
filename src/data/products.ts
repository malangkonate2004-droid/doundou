export type VariantId = 'classic-v' | 'graffiti-edition';

export interface ProductVariant {
  id: VariantId;
  name: string;
  shortName: string;
  price: number;
  tagline: string;
  description: string;
  silhouette: string;
  graphicDetail: string;
  paletteLabel: string;
  swatchHex: string;
  swatchSecondaryHex?: string;
  imageSrc: string;
  imageAlt: string;
  /** True when the photo sits on a pure #FEFEFF backdrop and should multiply onto #F0F0F0 */
  useMultiplyOnStudio: boolean;
  /** Focal transform-origin & scale for the close-up detail loupe */
  detailOrigin: string;
  detailScale: string;
  detailCaption: string;
  sku: string;
  availability: string;
  soldOut: boolean;
}

export const UNIT_PRICE_FCFA = 5000;
export const STANDARD_SHIPPING_FCFA = 1500;
export const FREE_SHIPPING_MIN_QTY = 2;
export const WHATSAPP_NUMBER_DISPLAY = '+221 77 394 38 37';
export const WHATSAPP_NUMBER_DIGITS = '221773943837';
export const BRAND_LOGO_SRC = '/assets/aistudio/image_8797fecd.png';

export const PRODUCT_VARIANTS: Record<VariantId, ProductVariant> = {
  'classic-v': {
    id: 'classic-v',
    name: 'Bonnet DOUNDOUU — Classic V',
    shortName: 'Classic V',
    price: UNIT_PRICE_FCFA,
    tagline: 'Minimalisme noir à revers, emblème « V » blanc',
    description:
      'Coupe classique à revers replié en maille noire dense et douce. Signature « V » effet pinceau et lettrage DOUNDOU blancs centrés sur le revers pour une allure nette au quotidien.',
    silhouette: 'Coupe classique à revers',
    graphicDetail: 'Emblème « V » blanc centré & lettrage DOUNDOU',
    paletteLabel: 'Noir profond / Blanc',
    swatchHex: '#111113',
    swatchSecondaryHex: '#F5F5F5',
    imageSrc: '/assets/aistudio/image_6e90fea1.png',
    imageAlt:
      'Bonnet noir à revers DOUNDOUU Classic V avec logo V coup de pinceau blanc et inscription DOUNDOU centrée sur le revers',
    useMultiplyOnStudio: true,
    detailOrigin: '50% 77%',
    detailScale: 'scale-[2.35]',
    detailCaption: 'Emblème « V » effet pinceau et typographie espacée sur revers doublé',
    sku: 'DN-BN-001',
    availability: 'Sold out',
    soldOut: true,
  },
  'graffiti-edition': {
    id: 'graffiti-edition',
    name: 'Bonnet DOUNDOUU — Graffiti Edition',
    shortName: 'Graffiti Edition',
    price: UNIT_PRICE_FCFA,
    tagline: 'Coupe courte urbaine, graphique Y2K rose & violet',
    description:
      'Silhouette ajustée sans revers en maille noire souple. Graphique streetwear style Y2K aux dégradés rose magenta et violet entouré de flammes, signé DOUNDOU sur le côté droit.',
    silhouette: 'Coupe courte ajustée',
    graphicDetail: 'Graphique Y2K rose & violet avec flammes et lettrage DOUNDOU',
    paletteLabel: 'Noir profond / Rose & Violet Y2K',
    swatchHex: '#111113',
    swatchSecondaryHex: '#C026A3',
    imageSrc: '/assets/aistudio/image_fa6ccaeb.png',
    imageAlt:
      'Bonnet noir streetwear DOUNDOUU Graffiti Edition avec graphique Y2K rose et violet style flammes et inscription DOUNDOU en bas à droite',
    useMultiplyOnStudio: false,
    detailOrigin: '71% 74%',
    detailScale: 'scale-[2.3]',
    detailCaption: 'Impression chromée rose-violet style Y2K placée en asymétrie latérale',
    sku: 'DN-BN-002',
    availability: 'En stock',
    soldOut: false,
  },
};

export const VARIANT_LIST: ProductVariant[] = [
  PRODUCT_VARIANTS['classic-v'],
  PRODUCT_VARIANTS['graffiti-edition'],
];

export interface SpecRow {
  label: string;
  value: string;
}

export const TECHNICAL_SPECS: SpecRow[] = [
  { label: 'Prix unitaire', value: '5 000 FCFA' },
  { label: 'Matière', value: 'Maille acrylique haute densité, toucher doux anti-démangeaison' },
  { label: 'Taille', value: 'Unique extensible — tour de tête 54 à 61 cm' },
  { label: 'Coupes', value: 'À revers replié (Classic V) · Coupe courte ajustée (Graffiti)' },
  { label: 'Grammage', value: '95 g — maintien ferme toute la journée' },
  { label: 'Entretien', value: 'Lavage à la main à 30 °C, séchage à plat recommandé' },
  { label: 'Livraison', value: 'Expédition 24h · Gratuite dès 2 bonnets (10 000 FCFA)' },
  { label: 'Commandes WhatsApp', value: WHATSAPP_NUMBER_DISPLAY },
];
