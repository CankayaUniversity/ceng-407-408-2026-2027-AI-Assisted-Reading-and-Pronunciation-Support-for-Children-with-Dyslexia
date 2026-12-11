export type OkuyanusRoute =
  | 'start'
  | 'daily'
  | 'activities'
  | 'aquarium'
  | 'shop'
  | 'reading'

export interface FishItem {
  id: string
  name: string
  price: number
  description: string
  image: string
  /** Exact tile bounds in shop.jpeg (percentage of 1600x900). */
  tileRect: { left: number; top: number; width: number; height: number }
  /** Position in aquarium.jpeg for interactive tap greetings (% of 1600x900). */
  tankSpot: { left: number; top: number; width: number; height: number }
  greeting: string
}

export interface FoodPackItem {
  id: string
  name: string
  amount: number
  price: number
  description: string
}

export interface DecorItem {
  id: string
  name: string
  price: number
  description: string
  icon: string
}

export interface ReadingRecord {
  textTitle: string
  accuracy: number
  correct: number
  total: number
  timestamp: number
}

export interface GameState {
  stars: number
  food: number
  completedDays: number[]
  ownedFishIds: string[]
  ownedDecorIds: string[]
  readings: ReadingRecord[]
}

export const INITIAL_GAME_STATE: GameState = {
  stars: 24,
  food: 12,
  completedDays: [1],
  ownedFishIds: [],
  ownedDecorIds: [],
  readings: [],
}

export const SCREEN_IMAGES = {
  start: '/screens/start.jpeg',
  daily: '/screens/daily.jpeg',
  activities: '/screens/activities.jpeg',
  aquarium: '/screens/aquarium.jpeg',
  shop: '/screens/shop.jpeg',
} as const

export const SHOP_FISH: FishItem[] = [
  {
    id: 'clownfish',
    name: 'Palyaço Balığı',
    price: 10,
    description: 'Renkli ve neşeli bir dost! Akvaryumuna canlılık katar.',
    image: '/screens/fish/clownfish.png',
    tileRect: { left: 21.06, top: 32.0, width: 15.06, height: 21.67 },
    tankSpot: { left: 36.2, top: 45.8, width: 8.5, height: 10.0 },
    greeting: 'Blup blup! Bugün harika okuyorsun!',
  },
  {
    id: 'bluetang',
    name: 'Mavi Cerrah',
    price: 12,
    description: 'Masmavi pullarıyla çok hızlı yüzer, her gün seni bekler.',
    image: '/screens/fish/bluetang.png',
    tileRect: { left: 37.38, top: 32.22, width: 14.75, height: 21.78 },
    tankSpot: { left: 63.8, top: 31.8, width: 9.2, height: 10.6 },
    greeting: 'Vızz! Yeni kelimeler öğrenmeye hazır mısın?',
  },
  {
    id: 'puffer',
    name: 'Kirpi Balığı',
    price: 14,
    description: 'Sarı, pofuduk ve çok sevimli! Sevindiğinde minik baloncuklar çıkarır.',
    image: '/screens/fish/puffer.png',
    tileRect: { left: 53.56, top: 32.22, width: 14.69, height: 21.89 },
    tankSpot: { left: 48.0, top: 31.5, width: 8.4, height: 10.4 },
    greeting: 'Puf puf! Çok güzel gidiyorsun!',
  },
  {
    id: 'betta',
    name: 'Beta Balığı',
    price: 16,
    description: 'Pembe ipek gibi kuyruğuyla akvaryumda dans eder.',
    image: '/screens/fish/betta.png',
    tileRect: { left: 21.19, top: 55.78, width: 14.75, height: 22.11 },
    tankSpot: { left: 53.2, top: 47.0, width: 10.5, height: 13.5 },
    greeting: 'Sesli okumanı dinlemeyi çok seviyorum!',
  },
  {
    id: 'manta',
    name: 'Vatoz',
    price: 18,
    description: 'Sakin sakin süzülür, gülümsemesiyle herkese moral verir.',
    image: '/screens/fish/manta.png',
    tileRect: { left: 37.38, top: 55.78, width: 14.75, height: 22.11 },
    tankSpot: { left: 24.5, top: 31.5, width: 11.8, height: 14.8 },
    greeting: 'Hoş geldin kâşif! Derin sular çok huzurlu.',
  },
  {
    id: 'seahorse',
    name: 'Denizatı',
    price: 20,
    description: 'Nadir bir okyanus hazinesi! Sadece en azimli okurların dostu.',
    image: '/screens/fish/seahorse.png',
    tileRect: { left: 53.56, top: 55.89, width: 14.69, height: 22.0 },
    tankSpot: { left: 67.6, top: 44.5, width: 6.4, height: 15.6 },
    greeting: 'Harika! Birlikte bütün günleri tamamlayalım!',
  },
]

export const SHOP_FOOD_PACKS: FoodPackItem[] = [
  {
    id: 'food-small',
    name: 'Minik Yem Kavanozu',
    amount: 5,
    price: 4,
    description: 'Akvaryumdaki arkadaşların için +5 lezzetli yem.',
  },
  {
    id: 'food-medium',
    name: 'Okyanus Yem Paketi',
    amount: 12,
    price: 8,
    description: 'Tüm balıkları doyuracak +12 besleyici yem.',
  },
  {
    id: 'food-large',
    name: 'Büyük Kaptan Kutusu',
    amount: 25,
    price: 15,
    description: 'Uzun maceralar için +25 ekstra balık yemi.',
  },
]

export const SHOP_DECORATIONS: DecorItem[] = [
  {
    id: 'coral-pink',
    name: 'Pembe Mercan',
    price: 8,
    description: 'Akvaryumun tabanına renkli bir mercan bahçesi ekler.',
    icon: '🪸',
  },
  {
    id: 'pearl-clam',
    name: 'İnci İstiridye',
    price: 12,
    description: 'Parlayan incisiyle suya yumuşak bir ışık yayar.',
    icon: '🐚',
  },
  {
    id: 'treasure-chest',
    name: 'Hazine Sandığı',
    price: 15,
    description: 'Okuma yıldızlarının korunduğu kaptan sandığı.',
    icon: '🧰',
  },
  {
    id: 'starfish',
    name: 'Deniz Yıldızı',
    price: 6,
    description: 'Kumların üzerinde gülümseyen şanslı deniz yıldızı.',
    icon: '⭐',
  },
]
