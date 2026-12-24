import { Globe, ShoppingBag, Blocks, ReceiptText, ChartColumn, Workflow, BadgeCheck, Clapperboard, Smartphone, Target, Sparkles, Megaphone, GraduationCap, ShoppingCart, Banknote, Package, BellRing, BookOpen, TrendingUp, Handshake, Sprout, Volume2, MessageCircle, ArrowLeftRight, MapPin, Clock, Mail, Captions, Scissors, Image, RefreshCw, Zap, Video, CalendarDays, Lightbulb, Wrench, Phone, ListChecks, Building2, Users, Truck, ShieldCheck, Cloud, Palette } from '@lucide/astro';

export const ICONOS = {
  web: Globe, tienda: ShoppingBag, modulos: Blocks, factura: ReceiptText, grafica: ChartColumn, automatizar: Workflow, pagos: BadgeCheck,
  video: Clapperboard, redes: Smartphone, campanas: Target, ia: Sparkles, masivas: Megaphone, cursos: GraduationCap,
  carrito: ShoppingCart, caja: Banknote, inventario: Package, cobros: BellRing, libro: BookOpen, crece: TrendingUp, alianza: Handshake, brote: Sprout,
  sonido: Volume2, mensaje: MessageCircle, transferencia: ArrowLeftRight, lugar: MapPin, hora: Clock, correo: Mail,
  subtitulos: Captions, cortes: Scissors, imagen: Image, revision: RefreshCw, rayo: Zap, camara: Video, calendario: CalendarDays, idea: Lightbulb, montaje: Wrench,
  llamada: Phone, lista: ListChecks, empresa: Building2, personas: Users, compras: Truck, seguro: ShieldCheck, nube: Cloud, paleta: Palette,
};
export type NombreIcono = keyof typeof ICONOS;
