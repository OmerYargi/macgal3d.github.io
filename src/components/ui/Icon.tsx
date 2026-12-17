import {
  ArrowRight,
  BellRing,
  Box,
  Cable,
  CalendarClock,
  CalendarRange,
  CarFront,
  ChartColumn,
  Clock,
  Coffee,
  CreditCard,
  CupSoda,
  EvCharger,
  FileSpreadsheet,
  Gauge,
  GlassWater,
  HandCoins,
  Headset,
  IdCard,
  Layers,
  Mail,
  MapPin,
  MonitorSmartphone,
  Nfc,
  Phone,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Zap,
  type LucideProps,
} from "lucide-react";

/**
 * site.config.ts içinde ikonlar ad ile yazılır (ör. "CreditCard"). Yeni bir ikon kullanmak için
 * https://lucide.dev/icons adresinden adını bulup aşağıdaki listeye ekleyin.
 * (Yalnızca listelenen ikonlar pakete girer; site hafif kalır.)
 */
const ICONS = {
  ArrowRight,
  BellRing,
  Box,
  Cable,
  CalendarClock,
  CalendarRange,
  CarFront,
  ChartColumn,
  Clock,
  Coffee,
  CreditCard,
  CupSoda,
  EvCharger,
  FileSpreadsheet,
  Gauge,
  GlassWater,
  HandCoins,
  Headset,
  IdCard,
  Layers,
  Mail,
  MapPin,
  MonitorSmartphone,
  Nfc,
  Phone,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Zap,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = ICONS[name as IconName] ?? Box;
  return <Cmp aria-hidden="true" {...props} />;
}
