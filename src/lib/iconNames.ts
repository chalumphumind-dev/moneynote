/** Icon keys stored in data. Kept free of React so the store/migration can use it. */
export const WALLET_ICON_KEYS = [
  'wallet', 'banknote', 'landmark', 'credit-card', 'piggy-bank', 'plane',
  'house', 'car', 'graduation-cap', 'gift', 'smartphone', 'shield',
] as const;

export const CATEGORY_ICON_KEYS = [
  'utensils', 'coffee', 'shopping-bag', 'shirt', 'car', 'bus', 'train', 'fuel',
  'house', 'lightbulb', 'wifi', 'smartphone', 'heart-pulse', 'pill', 'dumbbell', 'scissors',
  'clapperboard', 'music', 'gamepad', 'plane', 'book-open', 'graduation-cap', 'users', 'baby',
  'dog', 'gift', 'hand-coins', 'receipt', 'briefcase', 'laptop', 'trending-up', 'coins',
  'handshake', 'party-popper', 'sparkles', 'package', 'tag',
] as const;

export const ALL_ICON_KEYS = new Set<string>([...WALLET_ICON_KEYS, ...CATEGORY_ICON_KEYS]);

/** Maps icons from earlier versions (emoji) to icon keys. */
export const EMOJI_TO_ICON: Record<string, string> = {
  '🍜': 'utensils', '🚗': 'car', '🛍️': 'shopping-bag', '💡': 'lightbulb', '🏠': 'house', '💊': 'heart-pulse',
  '🎬': 'clapperboard', '📚': 'book-open', '👪': 'users', '🎁': 'gift', '💸': 'hand-coins', '📦': 'package',
  '💼': 'briefcase', '🎉': 'party-popper', '🧑‍💻': 'laptop', '📈': 'trending-up', '🤝': 'handshake', '💰': 'coins',
  '👛': 'wallet', '💵': 'banknote', '🏦': 'landmark', '💳': 'credit-card', '🐷': 'piggy-bank', '✈️': 'plane',
  '🎓': 'graduation-cap', '📱': 'smartphone', '🛡️': 'shield', '🏷️': 'tag',
  '🐶': 'dog', '🐱': 'dog', '🐾': 'dog', '☕': 'coffee', '⛽': 'fuel', '👕': 'shirt', '🎮': 'gamepad', '🎵': 'music',
  '💪': 'dumbbell', '👶': 'baby', '🚌': 'bus', '🚆': 'train', '📶': 'wifi', '🧾': 'receipt', '✂️': 'scissors',
};

export const toIconKey = (icon: string | undefined, fallback = 'tag') =>
  icon && ALL_ICON_KEYS.has(icon) ? icon : (icon && EMOJI_TO_ICON[icon]) || fallback;
