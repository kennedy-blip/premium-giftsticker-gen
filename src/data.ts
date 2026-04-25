export interface StickerItem {
  id: string;
  emoji: string;
  name: string;
  category: string;
  tags: string[];
  color: string;
  bgGradient: string;
}

export interface GiftIdea {
  id: string;
  emoji: string;
  title: string;
  description: string;
  occasion: string;
  priceRange: string;
  gradient: string;
}

export interface TrendingTopic {
  id: string;
  emoji: string;
  topic: string;
  platform: string;
  count: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

export const STICKER_CATEGORIES = [
  { id: 'all', name: 'All', emoji: '✨' },
  { id: 'emotions', name: 'Emotions', emoji: '😊' },
  { id: 'love', name: 'Love', emoji: '❤️' },
  { id: 'celebration', name: 'Celebration', emoji: '🎉' },
  { id: 'animals', name: 'Animals', emoji: '🐱' },
  { id: 'food', name: 'Food', emoji: '🍕' },
  { id: 'nature', name: 'Nature', emoji: '🌿' },
  { id: 'gaming', name: 'Gaming', emoji: '🎮' },
  { id: 'music', name: 'Music', emoji: '🎵' },
  { id: 'sports', name: 'Sports', emoji: '⚽' },
  { id: 'travel', name: 'Travel', emoji: '✈️' },
  { id: 'memes', name: 'Memes', emoji: '😂' },
];

export const POPULAR_STICKERS: StickerItem[] = [
  { id: '1', emoji: '😍', name: 'Heart Eyes', category: 'emotions', tags: ['love','happy','cute'], color: '#ec4899', bgGradient: 'from-pink-500/20 to-rose-500/20' },
  { id: '2', emoji: '🔥', name: 'Fire', category: 'emotions', tags: ['hot','trending','cool'], color: '#f97316', bgGradient: 'from-orange-500/20 to-red-500/20' },
  { id: '3', emoji: '💀', name: 'Skull', category: 'memes', tags: ['dead','laughing','meme'], color: '#94a3b8', bgGradient: 'from-slate-500/20 to-gray-500/20' },
  { id: '4', emoji: '🥺', name: 'Pleading', category: 'emotions', tags: ['sad','cute','please'], color: '#a78bfa', bgGradient: 'from-violet-500/20 to-purple-500/20' },
  { id: '5', emoji: '✨', name: 'Sparkles', category: 'celebration', tags: ['magic','shine','pretty'], color: '#fbbf24', bgGradient: 'from-amber-500/20 to-yellow-500/20' },
  { id: '6', emoji: '🎂', name: 'Birthday', category: 'celebration', tags: ['birthday','cake','party'], color: '#f472b6', bgGradient: 'from-pink-400/20 to-rose-400/20' },
  { id: '7', emoji: '🐶', name: 'Dog Face', category: 'animals', tags: ['dog','puppy','pet'], color: '#d97706', bgGradient: 'from-amber-600/20 to-yellow-600/20' },
  { id: '8', emoji: '🐱', name: 'Cat Face', category: 'animals', tags: ['cat','kitty','pet'], color: '#fb923c', bgGradient: 'from-orange-400/20 to-amber-400/20' },
  { id: '9', emoji: '🍕', name: 'Pizza', category: 'food', tags: ['food','yummy','pizza'], color: '#ef4444', bgGradient: 'from-red-500/20 to-orange-500/20' },
  { id: '10', emoji: '🌈', name: 'Rainbow', category: 'nature', tags: ['rainbow','colorful','happy'], color: '#06b6d4', bgGradient: 'from-cyan-500/20 to-blue-500/20' },
  { id: '11', emoji: '💪', name: 'Strong', category: 'sports', tags: ['muscle','strong','power'], color: '#f59e0b', bgGradient: 'from-amber-500/20 to-orange-500/20' },
  { id: '12', emoji: '🎮', name: 'Gaming', category: 'gaming', tags: ['game','play','controller'], color: '#8b5cf6', bgGradient: 'from-violet-500/20 to-indigo-500/20' },
  { id: '13', emoji: '🎵', name: 'Music', category: 'music', tags: ['music','song','note'], color: '#10b981', bgGradient: 'from-emerald-500/20 to-teal-500/20' },
  { id: '14', emoji: '❤️', name: 'Red Heart', category: 'love', tags: ['love','heart','red'], color: '#ef4444', bgGradient: 'from-red-500/20 to-pink-500/20' },
  { id: '15', emoji: '💜', name: 'Purple Heart', category: 'love', tags: ['love','heart','purple'], color: '#a855f7', bgGradient: 'from-purple-500/20 to-violet-500/20' },
  { id: '16', emoji: '😂', name: 'Tears of Joy', category: 'memes', tags: ['laugh','funny','lol'], color: '#fbbf24', bgGradient: 'from-yellow-400/20 to-amber-400/20' },
  { id: '17', emoji: '🦋', name: 'Butterfly', category: 'nature', tags: ['butterfly','pretty','nature'], color: '#3b82f6', bgGradient: 'from-blue-500/20 to-indigo-500/20' },
  { id: '18', emoji: '🌸', name: 'Cherry Blossom', category: 'nature', tags: ['flower','pink','spring'], color: '#f9a8d4', bgGradient: 'from-pink-300/20 to-rose-300/20' },
  { id: '19', emoji: '⚡', name: 'Lightning', category: 'emotions', tags: ['fast','power','electric'], color: '#fbbf24', bgGradient: 'from-yellow-400/20 to-amber-500/20' },
  { id: '20', emoji: '🎁', name: 'Gift Box', category: 'celebration', tags: ['gift','present','surprise'], color: '#ef4444', bgGradient: 'from-red-500/20 to-pink-500/20' },
  { id: '21', emoji: '🍔', name: 'Burger', category: 'food', tags: ['food','burger','fast food'], color: '#d97706', bgGradient: 'from-amber-600/20 to-orange-600/20' },
  { id: '22', emoji: '🏀', name: 'Basketball', category: 'sports', tags: ['sport','ball','basketball'], color: '#f97316', bgGradient: 'from-orange-500/20 to-amber-500/20' },
  { id: '23', emoji: '✈️', name: 'Airplane', category: 'travel', tags: ['travel','fly','plane'], color: '#3b82f6', bgGradient: 'from-blue-500/20 to-sky-500/20' },
  { id: '24', emoji: '🌍', name: 'Earth', category: 'travel', tags: ['world','earth','globe'], color: '#22c55e', bgGradient: 'from-green-500/20 to-emerald-500/20' },
  { id: '25', emoji: '🐼', name: 'Panda', category: 'animals', tags: ['panda','cute','bear'], color: '#64748b', bgGradient: 'from-slate-500/20 to-gray-400/20' },
  { id: '26', emoji: '🦊', name: 'Fox', category: 'animals', tags: ['fox','clever','cute'], color: '#f97316', bgGradient: 'from-orange-500/20 to-red-400/20' },
  { id: '27', emoji: '🎸', name: 'Guitar', category: 'music', tags: ['guitar','rock','music'], color: '#b45309', bgGradient: 'from-amber-700/20 to-orange-700/20' },
  { id: '28', emoji: '🍦', name: 'Ice Cream', category: 'food', tags: ['ice cream','sweet','dessert'], color: '#f9a8d4', bgGradient: 'from-pink-300/20 to-rose-200/20' },
  { id: '29', emoji: '🎯', name: 'Bullseye', category: 'gaming', tags: ['target','goal','aim'], color: '#ef4444', bgGradient: 'from-red-500/20 to-rose-500/20' },
  { id: '30', emoji: '💎', name: 'Diamond', category: 'celebration', tags: ['diamond','luxury','gem'], color: '#06b6d4', bgGradient: 'from-cyan-500/20 to-blue-400/20' },
  { id: '31', emoji: '🌙', name: 'Crescent Moon', category: 'nature', tags: ['moon','night','sleep'], color: '#fbbf24', bgGradient: 'from-yellow-400/20 to-amber-300/20' },
  { id: '32', emoji: '🍀', name: 'Four Leaf Clover', category: 'nature', tags: ['luck','irish','clover'], color: '#22c55e', bgGradient: 'from-green-500/20 to-emerald-400/20' },
];

export const GIFT_IDEAS: GiftIdea[] = [
  { id: 'g1', emoji: '🎁', title: 'Custom Photo Book', description: 'Personalized photo album with memorable moments', occasion: 'Birthday', priceRange: '$25-50', gradient: 'from-pink-500 to-rose-500' },
  { id: 'g2', emoji: '🧸', title: 'Plush Toy Bundle', description: 'Adorable stuffed animal collection', occasion: 'Kids', priceRange: '$15-35', gradient: 'from-amber-400 to-orange-500' },
  { id: 'g3', emoji: '🎧', title: 'Wireless Earbuds', description: 'Premium sound quality with noise cancellation', occasion: 'Tech Lover', priceRange: '$30-80', gradient: 'from-violet-500 to-purple-600' },
  { id: 'g4', emoji: '🌺', title: 'Flower Bouquet', description: 'Fresh seasonal flowers beautifully arranged', occasion: 'Anniversary', priceRange: '$30-60', gradient: 'from-rose-400 to-pink-500' },
  { id: 'g5', emoji: '📚', title: 'Book Collection', description: 'Curated collection of bestselling novels', occasion: 'Book Lover', priceRange: '$20-45', gradient: 'from-emerald-500 to-teal-500' },
  { id: 'g6', emoji: '🎨', title: 'Art Supply Kit', description: 'Professional grade art materials set', occasion: 'Creative', priceRange: '$25-55', gradient: 'from-blue-500 to-indigo-500' },
  { id: 'g7', emoji: '☕', title: 'Coffee Lover Set', description: 'Premium coffee beans with ceramic mug', occasion: 'Coffee Lover', priceRange: '$20-40', gradient: 'from-amber-600 to-yellow-700' },
  { id: 'g8', emoji: '🧖', title: 'Spa Gift Set', description: 'Relaxation kit with bath bombs & candles', occasion: 'Self Care', priceRange: '$25-50', gradient: 'from-teal-400 to-cyan-500' },
  { id: 'g9', emoji: '🎮', title: 'Gaming Gift Card', description: 'Digital gift card for their favorite platform', occasion: 'Gamer', priceRange: '$10-100', gradient: 'from-indigo-500 to-violet-600' },
  { id: 'g10', emoji: '🍫', title: 'Chocolate Box', description: 'Luxury assorted chocolates from artisan makers', occasion: 'Valentine', priceRange: '$15-45', gradient: 'from-amber-700 to-orange-800' },
  { id: 'g11', emoji: '🧴', title: 'Skincare Set', description: 'Premium skincare routine essentials', occasion: 'Beauty', priceRange: '$30-70', gradient: 'from-pink-400 to-fuchsia-500' },
  { id: 'g12', emoji: '🎵', title: 'Vinyl Record', description: 'Classic album on high-quality vinyl', occasion: 'Music Lover', priceRange: '$20-40', gradient: 'from-gray-600 to-slate-700' },
];

export const TRENDING_TOPICS: TrendingTopic[] = [
  { id: 't1', emoji: '🤖', topic: 'AI Generated Stickers', platform: 'TikTok', count: '2.4M', trend: 'up', color: '#ef4444' },
  { id: 't2', emoji: '💕', topic: 'Cute Couple Stickers', platform: 'Instagram', count: '1.8M', trend: 'up', color: '#ec4899' },
  { id: 't3', emoji: '🐸', topic: 'Frog Meme Pack', platform: 'Twitter/X', count: '890K', trend: 'up', color: '#22c55e' },
  { id: 't4', emoji: '✨', topic: 'Aesthetic Stickers', platform: 'Pinterest', count: '3.1M', trend: 'up', color: '#fbbf24' },
  { id: 't5', emoji: '🎮', topic: 'Gaming Emotes', platform: 'Twitch', count: '1.2M', trend: 'stable', color: '#8b5cf6' },
  { id: 't6', emoji: '🌸', topic: 'Kawaii Sticker Set', platform: 'LINE', count: '4.5M', trend: 'up', color: '#f9a8d4' },
  { id: 't7', emoji: '😭', topic: 'Crying Cat Memes', platform: 'Reddit', count: '670K', trend: 'up', color: '#fb923c' },
  { id: 't8', emoji: '🎓', topic: 'Graduation Gifts 2026', platform: 'Google', count: '5.2M', trend: 'up', color: '#3b82f6' },
  { id: 't9', emoji: '🏖️', topic: 'Summer Vibes Pack', platform: 'Snapchat', count: '980K', trend: 'stable', color: '#06b6d4' },
  { id: 't10', emoji: '🐶', topic: 'Dog Sticker Pack', platform: 'WhatsApp', count: '2.1M', trend: 'up', color: '#d97706' },
  { id: 't11', emoji: '💀', topic: 'Skeleton Dance Meme', platform: 'TikTok', count: '1.5M', trend: 'up', color: '#94a3b8' },
  { id: 't12', emoji: '🎁', topic: 'DIY Gift Ideas', platform: 'YouTube', count: '3.8M', trend: 'up', color: '#ef4444' },
];

export const AI_STICKER_STYLES = [
  { id: 'kawaii', name: 'Kawaii', emoji: '🌸', desc: 'Cute Japanese style' },
  { id: 'cartoon', name: 'Cartoon', emoji: '🎨', desc: 'Fun animated look' },
  { id: 'pixel', name: 'Pixel Art', emoji: '👾', desc: 'Retro pixel style' },
  { id: 'watercolor', name: 'Watercolor', emoji: '🎨', desc: 'Soft paint effect' },
  { id: '3d', name: '3D Render', emoji: '🧊', desc: 'Modern 3D look' },
  { id: 'flat', name: 'Flat Design', emoji: '📐', desc: 'Clean minimal style' },
  { id: 'doodle', name: 'Doodle', emoji: '✏️', desc: 'Hand-drawn sketch' },
  { id: 'neon', name: 'Neon Glow', emoji: '💡', desc: 'Vibrant neon lights' },
];

export const QUICK_PROMPTS = [
  'Cute cat with sunglasses',
  'Happy birthday celebration',
  'Love heart with wings',
  'Cool fire skull',
  'Kawaii panda eating ramen',
  'Galaxy unicorn',
  'Retro gaming controller',
  'Magical sparkle star',
  'Chibi astronaut',
  'Tropical sunset vibes',
  'Cute ghost with coffee',
  'Rainbow cloud smiling',
];
