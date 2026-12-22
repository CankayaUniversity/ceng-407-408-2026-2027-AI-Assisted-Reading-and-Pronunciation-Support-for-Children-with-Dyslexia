export type OkuyanusRoute =
  | 'start'
  | 'daily'
  | 'activities'
  | 'aquarium'
  | 'shop'
  | 'reading'
  | 'attention'
  | 'memory'
  | 'odd-one'
  | 'syllables'
  | 'word-games'
  | 'syllable-count'
  | 'syllable-split'

export type FishKind =
  | 'clownfish'
  | 'bluetang'
  | 'puffer'
  | 'betta'
  | 'manta'
  | 'seahorse'

export interface FishItem {
  id: FishKind
  name: string
  price: number
  description: string
  greeting: string
  /** Position inside the aquarium glass (% of tank width/height). */
  tankPos: { left: number; top: number; size: number; floatDelay: number }
}

export interface FoodPackItem {
  id: string
  name: string
  amount: number
  price: number
  description: string
}

export type DecorKind = 'coral' | 'clam' | 'chest' | 'starfish'

export interface DecorItem {
  id: DecorKind
  name: string
  price: number
  description: string
}

export interface ReadingRecord {
  textTitle: string
  accuracy: number
  correct: number
  total: number
  timestamp: number
}

export interface GameState {
  streak: number
  stars: number
  food: number
  completedDays: number[]
  ownedFishIds: FishKind[]
  ownedDecorIds: DecorKind[]
  readings: ReadingRecord[]
  practicedToday: boolean
}

export const INITIAL_GAME_STATE: GameState = {
  streak: 3,
  stars: 24,
  food: 12,
  completedDays: [1],
  ownedFishIds: [],
  ownedDecorIds: [],
  readings: [],
  practicedToday: false,
}

export const SHOP_FISH: FishItem[] = [
  {
    id: 'clownfish',
    name: 'Palyaço Balığı',
    price: 10,
    description: 'Renkli ve neşeli bir dost! Akvaryumuna canlılık katar.',
    greeting: 'Blup blup! Bugün harika okuyorsun!',
    tankPos: { left: 32, top: 53, size: 86, floatDelay: 0 },
  },
  {
    id: 'bluetang',
    name: 'Mavi Cerrah',
    price: 12,
    description: 'Masmavi pullarıyla çok hızlı yüzer, her gün seni bekler.',
    greeting: 'Vızz! Yeni kelimeler öğrenmeye hazır mısın?',
    tankPos: { left: 73, top: 27, size: 92, floatDelay: 0.9 },
  },
  {
    id: 'puffer',
    name: 'Kirpi Balığı',
    price: 14,
    description: 'Sarı, pofuduk ve çok sevimli! Sevindiğinde minik baloncuklar çıkarır.',
    greeting: 'Puf puf! Çok güzel gidiyorsun!',
    tankPos: { left: 50, top: 26, size: 88, floatDelay: 1.7 },
  },
  {
    id: 'betta',
    name: 'Beta Balığı',
    price: 16,
    description: 'Pembe ipek gibi kuyruğuyla akvaryumda dans eder.',
    greeting: 'Sesli okumanı dinlemeyi çok seviyorum!',
    tankPos: { left: 57, top: 55, size: 102, floatDelay: 0.4 },
  },
  {
    id: 'manta',
    name: 'Vatoz',
    price: 18,
    description: 'Sakin sakin süzülür, gülümsemesiyle herkese moral verir.',
    greeting: 'Hoş geldin kâşif! Derin sular çok huzurlu.',
    tankPos: { left: 19, top: 27, size: 118, floatDelay: 1.2 },
  },
  {
    id: 'seahorse',
    name: 'Denizatı',
    price: 20,
    description: 'Nadir bir okyanus hazinesi! Sadece en azimli okurların dostu.',
    greeting: 'Harika! Birlikte bütün günleri tamamlayalım!',
    tankPos: { left: 79, top: 52, size: 78, floatDelay: 2.1 },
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
    id: 'coral',
    name: 'Pembe Mercan',
    price: 8,
    description: 'Akvaryumun tabanına renkli bir mercan bahçesi ekler.',
  },
  {
    id: 'clam',
    name: 'İnci İstiridye',
    price: 12,
    description: 'Parlayan incisiyle suya yumuşak bir ışık yayar.',
  },
  {
    id: 'chest',
    name: 'Hazine Sandığı',
    price: 15,
    description: 'Okuma yıldızlarının korunduğu kaptan sandığı.',
  },
  {
    id: 'starfish',
    name: 'Deniz Yıldızı',
    price: 6,
    description: 'Kumların üzerinde gülümseyen şanslı deniz yıldızı.',
  },
]
