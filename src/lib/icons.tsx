import {
  Baby, Banknote, BookOpen, BriefcaseBusiness, Bus, Car, Clapperboard, Coffee, Coins, CreditCard, Dog,
  Dumbbell, Fuel, Gamepad2, Gift, GraduationCap, HandCoins, Handshake, HeartPulse, House, Landmark,
  Laptop, Lightbulb, Music, Package, PartyPopper, PiggyBank, Pill, Plane, Receipt, Scissors, Shield,
  Shirt, ShoppingBag, Smartphone, Sparkles, Tag, Train, TrendingUp, Users, Utensils, Wallet, Wifi,
  type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  wallet: Wallet, banknote: Banknote, landmark: Landmark, 'credit-card': CreditCard, 'piggy-bank': PiggyBank,
  plane: Plane, house: House, car: Car, 'graduation-cap': GraduationCap, gift: Gift, smartphone: Smartphone,
  shield: Shield, utensils: Utensils, coffee: Coffee, 'shopping-bag': ShoppingBag, shirt: Shirt, bus: Bus,
  train: Train, fuel: Fuel, lightbulb: Lightbulb, wifi: Wifi, 'heart-pulse': HeartPulse, pill: Pill,
  dumbbell: Dumbbell, scissors: Scissors, clapperboard: Clapperboard, music: Music, gamepad: Gamepad2,
  'book-open': BookOpen, users: Users, baby: Baby, dog: Dog, 'hand-coins': HandCoins, receipt: Receipt,
  briefcase: BriefcaseBusiness, laptop: Laptop, 'trending-up': TrendingUp, coins: Coins, handshake: Handshake,
  'party-popper': PartyPopper, sparkles: Sparkles, package: Package, tag: Tag,
};

export function Icon({ name, size = 20, strokeWidth = 1.75 }: { name: string; size?: number; strokeWidth?: number }) {
  const C = MAP[name] ?? Tag;
  return <C size={size} strokeWidth={strokeWidth} aria-hidden />;
}
