// Medición opcional. Sin identificadores no se carga nada, aunque la persona acepte.
export const GA4 = import.meta.env.PUBLIC_GA4_ID || '';
export const ADS = import.meta.env.PUBLIC_GOOGLE_ADS_ID || '';
export const PIXEL = import.meta.env.PUBLIC_META_PIXEL_ID || '';
