// Medición opcional. Sin identificadores no se muestra el aviso ni se carga nada.
export const GA4 = import.meta.env.PUBLIC_GA4_ID || '';
export const ADS = import.meta.env.PUBLIC_GOOGLE_ADS_ID || '';
export const PIXEL = import.meta.env.PUBLIC_META_PIXEL_ID || '';
export const MIDE = !!(GA4 || ADS || PIXEL);
