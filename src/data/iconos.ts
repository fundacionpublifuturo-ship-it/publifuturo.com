import { Globe, ShoppingBag, Blocks, ReceiptText, ChartColumn, Workflow, BadgeCheck, Clapperboard, Smartphone, Target, Sparkles, Megaphone, GraduationCap, ShoppingCart, Banknote, Package, BellRing, BookOpen, TrendingUp, Handshake, Sprout, Volume2, MessageCircle, ArrowLeftRight, MapPin, Clock, Mail } from '@lucide/astro';

export const ICONOS = {
  web: Globe, tienda: ShoppingBag, modulos: Blocks, factura: ReceiptText, grafica: ChartColumn, automatizar: Workflow, pagos: BadgeCheck,
  video: Clapperboard, redes: Smartphone, campanas: Target, ia: Sparkles, masivas: Megaphone, cursos: GraduationCap,
  carrito: ShoppingCart, caja: Banknote, inventario: Package, cobros: BellRing, libro: BookOpen, crece: TrendingUp, alianza: Handshake, brote: Sprout,
  sonido: Volume2, mensaje: MessageCircle, transferencia: ArrowLeftRight, lugar: MapPin, hora: Clock, correo: Mail,
};
export type NombreIcono = keyof typeof ICONOS;
