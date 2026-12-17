import {
  MEALS,
  FOODS,
  EXERCISES,
  DEFAULT_SETTINGS,
  WATER_STEPS,
  ACTIVITY_LEVELS,
  RECIPE_CATEGORIES,
  DISH_CALORIE_REFERENCE,
} from './data.js?v=3.58'
import {
  kvGet,
  kvSet,
  kvKeys,
  listRecipes,
  saveRecipe,
  removeRecipe,
  clearAll,
} from './db.js?v=3.58'
import { makeFoodSticker, buildFoodSticker } from './sticker.js?v=3.58'

const MEAL_LABELS = Object.fromEntries(MEALS.map((meal) => [meal.key, meal.label]))
const POOP_TYPES = [
  { key: 'smooth', label: '顺畅', hint: '香蕉状', color: '#8fbf96' },
  { key: 'hard', label: '偏硬', hint: '干硬 / 颗粒', color: '#e8b86d' },
  { key: 'soft', label: '偏软', hint: '糊状', color: '#c9a6d6' },
  { key: 'watery', label: '水样', hint: '拉稀', color: '#8fbdd8' },
]
const POOP_AMOUNTS = [
  { key: 'small', label: '少量' },
  { key: 'normal', label: '正常' },
  { key: 'large', label: '较多' },
  { key: 'xl', label: '很多' },
]

function poopTypeInfo(key) {
  return POOP_TYPES.find((item) => item.key === key) || POOP_TYPES[0]
}

function poopAmountInfo(key) {
  return POOP_AMOUNTS.find((item) => item.key === key) || POOP_AMOUNTS[1]
}
const TAB_KEYS = ['today', 'trends', 'recipes', 'settings']
const APP_VERSION = '3.58'

const state = {
  tab: 'today',
  summaryOpen: false,
  summaryView: 'timeline',
  summaryReturnView: 'timeline',
  summaryStart: '',
  summaryEnd: '',
  summaryDays: [],
  summarySelecting: false,
  summarySelected: [],
  summaryRangeCustom: false,
  summaryPendingStart: '',
  summaryPendingEnd: '',
  summaryCalYear: 0,
  summaryCalMonth: 0,
  summaryToken: 0,
  date: todayKey(),
  day: null,
  settings: { ...DEFAULT_SETTINGS },
  customFoods: [],
  customExercises: [],
  recentFoods: [],
  foodUsage: {},
  photoLibrary: [],
  theme: 'cream',
  hiddenFoods: [],
  recipes: [],
  recipeCategories: RECIPE_CATEGORIES.map((item) => ({ ...item })),
  recipeCategory: '全部',
  recipeSearch: '',
  randomCategory: '全部',
  wheelCategory: '全部',
  wheelRotation: 0,
  wheelSpinning: false,
  lastWeight: null,
  trendRange: 7,
  trendToken: 0,
  modalMeal: 'breakfast',
  foodQuery: '',
  foodSource: 'food',
  editingCustomFoodName: null,
  editingQtyId: null,
  editingCategoryLabel: null,
  editingPoopId: null,
  poopType: 'smooth',
  poopAmount: 'normal',
  sharePoster: '',
  shareRecipeName: '',
  pendingSharedPhoto: '',
  pendingSharedPhotoOriginal: '',
  pendingSharedPhotoSticker: '',
  pendingSharedPhotoMode: 'sticker',
  pendingSharedPhotoItem: '',
  pendingSharedPhotoGroup: [],
  photoToken: 0,
  pendingStickerMask: null,
  pendingSaveToLibrary: false,
  recipePickSearch: '',
  servingRecipeId: null,
  servingRecipeVersionId: null,
  servingFoodName: null,
  recipeCaloriesTouched: false,
  recipeCategoryTouched: false,
  recipeCaloriesEstimated: true,
  recipeDraft: null,
  recipeFormVersionId: null,
  recipeFormPhotoIndex: 0,
  recipeDetailVersionId: null,
  dayPoster: null,
  loading: true,
  heroStyle: 'kitchen',
}

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  trends: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 14 4-4 3 3 5-6"/>',
  recipes: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plate: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  flame: '<path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3 1-6 1-7.5z"/>',
  water: '<path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3z"/>',
  weight: '<rect x="3" y="5" width="18" height="15" rx="4"/><path d="M8 10a4 4 0 0 1 8 0"/><path d="M12 10l1.6-1.6"/>',
  dumbbell: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16v4z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  brush: '<path d="M4 20c2.5 0 4.2-.8 5-2.2.6-1 .2-2.2-.8-2.8-1-.6-2.2-.2-2.8.8C4.7 17.4 4 18.5 4 20z"/><path d="M9.5 15.5 18.5 6a2.1 2.1 0 0 1 3 3l-9.5 9"/>',
  poop: '<path d="M7.2 20c-2.4 0-4.3-1.6-4.3-3.6 0-1.2.7-2.2 1.8-2.8-.5-.5-.8-1.1-.8-1.8 0-1.5 1.3-2.7 3-2.7.3-1.6 1.7-2.8 3.4-2.8 1.5 0 2.8.9 3.3 2.2.2 0 .5-.1.7-.1 1.8 0 3.2 1.3 3.2 2.9 0 .5-.1.9-.4 1.3 1.4.5 2.4 1.8 2.4 3.2 0 2.2-2.1 4.1-4.7 4.1z" fill="currentColor"/><circle cx="9.4" cy="14.2" r=".9" fill="#fff"/><circle cx="13.9" cy="14.2" r=".9" fill="#fff"/><path d="M10.7 16.4c.8.8 2 .8 2.8 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="7.2" cy="16.7" r="1" fill="#f39aa8" opacity=".85"/><circle cx="16" cy="16.7" r="1" fill="#f39aa8" opacity=".85"/>',
  shuffle:
    '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 15-5-5L5 20"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  bowl: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 20h8"/><path d="M9 7c0-1 1-1.5 1-2.5M13 7c0-1 1-1.5 1-2.5"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/><path d="M18 3v2M20 4h-2"/>',
  cookie: '<path d="M20 12a8 8 0 1 1-8-8 4 4 0 0 0 3 6 4 4 0 0 0 5 2z"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="13" cy="14" r=".8" fill="currentColor"/><circle cx="10" cy="15" r=".8" fill="currentColor"/>',
  sparkle: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
  cloud: '<path d="M6 17h11a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 9.5 3.8 3.8 0 0 0 6 17z"/>',
  heart: '<path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/>',
  rotate: '<path d="M20 11a8 8 0 1 1-2.3-5.7"/><path d="M20 3v6h-6"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  meat: '<path d="M14.5 4.5c3 0 5 2 5 5 0 3.5-2.5 6-6.5 6H11l-2 2 1.5 1.5-2.5 2.5-3-3 2.5-2.5L9 18l2-2v-1c0-4 2-8.5 3.5-10.5z" fill="currentColor" opacity=".9"/><circle cx="17" cy="8.5" r="1.2" fill="#fff"/>',
  leaf: '<path d="M20 4C11 4 5 9 5 16c0 2.2 1.2 4 3.2 4C15 20 20 12 20 4z" fill="currentColor"/><path d="M8 19c3-5 7-8 11-11" stroke="#fff" stroke-width="1.6" fill="none"/>',
  rice: '<path d="M4 11h16a8 8 0 0 1-16 0z" fill="currentColor"/><path d="M7 9c1-2 3-3 5-3s4 1 5 3" stroke="#fff" fill="none"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.6"/>',
  soup: '<path d="M4 12h16a8 8 0 0 1-16 0z" fill="currentColor"/><path d="M9 8c0-1.5 1-2 1-3M14 8c0-1.5 1-2 1-3" stroke="currentColor" fill="none"/>',
  drink: '<path d="M6 7h12l-1.5 13h-9z" fill="currentColor" opacity=".85"/><path d="M9 7 15 3" stroke="currentColor"/><path d="M8 11h8" stroke="#fff"/>',
  cake: '<path d="M4 20h16v-5c0-2-2-3-4-3H8c-2 0-4 1-4 3z" fill="currentColor" opacity=".85"/><path d="M4 15h16" stroke="#fff"/><path d="M12 8v3M10 6c0-1 1-1.5 2-2 1 .5 2 1 2 2" stroke="currentColor" fill="none"/>',
  all: '<rect x="4" y="4" width="6" height="6" rx="2" fill="currentColor"/><rect x="14" y="4" width="6" height="6" rx="2" fill="currentColor"/><rect x="4" y="14" width="6" height="6" rx="2" fill="currentColor"/><rect x="14" y="14" width="6" height="6" rx="2" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  record: '<path d="M4 11h16a8 8 0 0 1-16 0z" fill="currentColor"/><path d="M7 9c1-2 3-3 5-3s4 1 5 3" stroke="#fff" fill="none"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.6"/>',
  summary: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 14 4-4 3 3 5-6"/>',
}

const INK_THEME_ICONS = {
  home: './assets/theme-ink/icon-home.png',
  trends: './assets/theme-ink/icon-trends.png',
  recipes: './assets/theme-ink/icon-recipes.png',
  settings: './assets/theme-ink/icon-settings.png',
  record: './assets/theme-ink/icon-recipes.png',
  summary: './assets/theme-ink/icon-summary.png',
  sun: './assets/theme-ink/icon-bread.png',
  bowl: './assets/theme-ink/icon-recipes.png',
  moon: './assets/theme-ink/icon-trends.png',
  cookie: './assets/theme-ink/icon-bread.png',
  rice: './assets/theme-ink/icon-bread.png',
  dumbbell: './assets/theme-ink/icon-delivery.png',
  target: './assets/theme-ink/icon-cat-tray.png',
  flame: './assets/theme-ink/icon-trends.png',
  shuffle: './assets/theme-ink/icon-settings.png',
  all: './assets/theme-ink/icon-settings.png',
  meat: './assets/theme-ink/icon-recipes.png',
  leaf: './assets/theme-ink/icon-cat-tray.png',
  soup: './assets/theme-ink/icon-trends.png',
  drink: './assets/theme-ink/icon-trends.png',
  cake: './assets/theme-ink/icon-recipes.png',
}

const YIDIAN_THEME_ICONS = {
  home: './assets/theme-yidian/icon-home.png',
  trends: './assets/theme-yidian/icon-coffee.png',
  recipes: './assets/theme-yidian/icon-recipes.png',
  settings: './assets/theme-yidian/icon-settings.png',
  record: './assets/theme-yidian/icon-cake.png',
  summary: './assets/theme-yidian/icon-summary.png',
  sun: './assets/theme-yidian/icon-bread.png',
  bowl: './assets/theme-yidian/icon-cake.png',
  moon: './assets/theme-yidian/icon-coffee.png',
  cookie: './assets/theme-yidian/icon-bread.png',
  rice: './assets/theme-yidian/icon-bread.png',
  dumbbell: './assets/theme-yidian/icon-cat.png',
  target: './assets/theme-yidian/icon-cat.png',
  flame: './assets/theme-yidian/icon-coffee.png',
  shuffle: './assets/theme-yidian/icon-cat.png',
  all: './assets/theme-yidian/icon-settings.png',
  meat: './assets/theme-yidian/icon-cake.png',
  leaf: './assets/theme-yidian/icon-bread.png',
  soup: './assets/theme-yidian/icon-coffee.png',
  drink: './assets/theme-yidian/icon-coffee.png',
  cake: './assets/theme-yidian/icon-cake.png',
}

const MINIS_THEME_ICONS = {
  home: './assets/theme-minis/icon-bear.png',
  trends: './assets/theme-minis/icon-cake.png',
  recipes: './assets/theme-minis/icon-bread.png',
  settings: './assets/theme-minis/icon-bear.png',
  record: './assets/theme-minis/icon-cake.png',
  summary: './assets/theme-minis/icon-cutlery.png',
  sun: './assets/theme-minis/icon-bread.png',
  bowl: './assets/theme-minis/icon-cake.png',
  moon: './assets/theme-minis/icon-cake.png',
  cookie: './assets/theme-minis/icon-bread.png',
  rice: './assets/theme-minis/icon-bread.png',
  dumbbell: './assets/theme-minis/icon-bear.png',
  target: './assets/theme-minis/icon-bear.png',
  flame: './assets/theme-minis/icon-cake.png',
  shuffle: './assets/theme-minis/icon-bear.png',
  all: './assets/theme-minis/icon-bear.png',
  meat: './assets/theme-minis/icon-cutlery.png',
  leaf: './assets/theme-minis/icon-bread.png',
  soup: './assets/theme-minis/icon-cake.png',
  drink: './assets/theme-minis/icon-cake.png',
  cake: './assets/theme-minis/icon-cake.png',
}

const STARPET_THEME_ICONS = {
  home: './assets/theme-starpet/icon-dog.png',
  trends: './assets/theme-starpet/icon-spoon.png',
  recipes: './assets/theme-starpet/icon-cake.png',
  settings: './assets/theme-starpet/icon-dog.png',
  record: './assets/theme-starpet/icon-cupcake.png',
  summary: './assets/theme-starpet/icon-cookie.png',
  sun: './assets/theme-starpet/icon-cupcake.png',
  bowl: './assets/theme-starpet/icon-cookie.png',
  moon: './assets/theme-starpet/icon-cake.png',
  cookie: './assets/theme-starpet/icon-cookie.png',
  rice: './assets/theme-starpet/icon-cake.png',
  dumbbell: './assets/theme-starpet/icon-dog.png',
  target: './assets/theme-starpet/icon-dog.png',
  flame: './assets/theme-starpet/icon-cake.png',
  shuffle: './assets/theme-starpet/icon-dog.png',
  all: './assets/theme-starpet/icon-dog.png',
  meat: './assets/theme-starpet/icon-cookie.png',
  leaf: './assets/theme-starpet/icon-cupcake.png',
  soup: './assets/theme-starpet/icon-cake.png',
  drink: './assets/theme-starpet/icon-cupcake.png',
  cake: './assets/theme-starpet/icon-cake.png',
}

const BREADBUNNY_THEME_ICONS = {
  home: './assets/theme-breadbunny/icon-bunny.png',
  trends: './assets/theme-breadbunny/icon-milk.png',
  recipes: './assets/theme-breadbunny/icon-bread.png',
  settings: './assets/theme-breadbunny/icon-bunny.png',
  record: './assets/theme-breadbunny/icon-bread.png',
  summary: './assets/theme-breadbunny/icon-board.png',
  sun: './assets/theme-breadbunny/icon-bread.png',
  bowl: './assets/theme-breadbunny/icon-board.png',
  moon: './assets/theme-breadbunny/icon-milk.png',
  cookie: './assets/theme-breadbunny/icon-bread.png',
  rice: './assets/theme-breadbunny/icon-bread.png',
  dumbbell: './assets/theme-breadbunny/icon-bunny.png',
  target: './assets/theme-breadbunny/icon-bunny.png',
  flame: './assets/theme-breadbunny/icon-bread.png',
  shuffle: './assets/theme-breadbunny/icon-bunny.png',
  all: './assets/theme-breadbunny/icon-bunny.png',
  meat: './assets/theme-breadbunny/icon-board.png',
  leaf: './assets/theme-breadbunny/icon-bread.png',
  soup: './assets/theme-breadbunny/icon-milk.png',
  drink: './assets/theme-breadbunny/icon-milk.png',
  cake: './assets/theme-breadbunny/icon-bread.png',
}

const GUAPU_THEME_ICONS = {
  home: './assets/theme-guapu/icon-white-dog.png',
  trends: './assets/theme-guapu/icon-machine.png',
  recipes: './assets/theme-guapu/icon-bear.png',
  settings: './assets/theme-guapu/icon-white-dog.png',
  record: './assets/theme-guapu/icon-scissors.png',
  summary: './assets/theme-guapu/icon-machine.png',
  sun: './assets/theme-guapu/icon-scissors.png',
  bowl: './assets/theme-guapu/icon-bear.png',
  moon: './assets/theme-guapu/icon-spool.png',
  cookie: './assets/theme-guapu/icon-scissors.png',
  rice: './assets/theme-guapu/icon-bear.png',
  dumbbell: './assets/theme-guapu/icon-machine.png',
  target: './assets/theme-guapu/icon-white-dog.png',
  flame: './assets/theme-guapu/icon-machine.png',
  shuffle: './assets/theme-guapu/icon-white-dog.png',
  all: './assets/theme-guapu/icon-white-dog.png',
  meat: './assets/theme-guapu/icon-bear.png',
  leaf: './assets/theme-guapu/icon-scissors.png',
  soup: './assets/theme-guapu/icon-spool.png',
  drink: './assets/theme-guapu/icon-spool.png',
  cake: './assets/theme-guapu/icon-bear.png',
}

const LIANGPI_THEME_ICONS = {
  home: './assets/theme-liangpi/icon-eating.png',
  trends: './assets/theme-liangpi/icon-lying.png',
  recipes: './assets/theme-liangpi/icon-bowl.png',
  settings: './assets/theme-liangpi/icon-logo.png',
  record: './assets/theme-liangpi/icon-eating.png',
  summary: './assets/theme-liangpi/icon-dough.png',
  sun: './assets/theme-liangpi/icon-eating.png',
  bowl: './assets/theme-liangpi/icon-bowl.png',
  moon: './assets/theme-liangpi/icon-lying.png',
  cookie: './assets/theme-liangpi/icon-pancake.png',
  rice: './assets/theme-liangpi/icon-pancake.png',
  dumbbell: './assets/theme-liangpi/icon-lying.png',
  target: './assets/theme-liangpi/icon-logo.png',
  flame: './assets/theme-liangpi/icon-bowl.png',
  shuffle: './assets/theme-liangpi/icon-eating.png',
  all: './assets/theme-liangpi/icon-logo.png',
  meat: './assets/theme-liangpi/icon-bowl.png',
  leaf: './assets/theme-liangpi/icon-dough.png',
  soup: './assets/theme-liangpi/icon-bowl.png',
  drink: './assets/theme-liangpi/icon-bowl.png',
  cake: './assets/theme-liangpi/icon-pancake.png',
}

const NIMI_THEME_ICONS = {
  home: './assets/theme-nimi/icon-house.png',
  trends: './assets/theme-nimi/icon-star.png',
  recipes: './assets/theme-nimi/icon-book.png',
  settings: './assets/theme-nimi/icon-dog.png',
  record: './assets/theme-nimi/icon-fork.png',
  summary: './assets/theme-nimi/icon-book.png',
  sun: './assets/theme-nimi/icon-strawberry.png',
  bowl: './assets/theme-nimi/icon-cup.png',
  moon: './assets/theme-nimi/icon-mask.png',
  cookie: './assets/theme-nimi/icon-cherry.png',
  rice: './assets/theme-nimi/icon-book.png',
  dumbbell: './assets/theme-nimi/icon-star.png',
  target: './assets/theme-nimi/icon-dog.png',
  flame: './assets/theme-nimi/icon-star.png',
  shuffle: './assets/theme-nimi/icon-star.png',
  all: './assets/theme-nimi/icon-dog.png',
  meat: './assets/theme-nimi/icon-fork.png',
  leaf: './assets/theme-nimi/icon-strawberry.png',
  soup: './assets/theme-nimi/icon-cup.png',
  drink: './assets/theme-nimi/icon-cup.png',
  cake: './assets/theme-nimi/icon-cherry.png',
}

const POOWELL_THEME_ICONS = {
  home: './assets/theme-poowell/icon-home.png',
  trends: './assets/theme-poowell/icon-trends.png',
  recipes: './assets/theme-poowell/icon-recipes.png',
  settings: './assets/theme-poowell/icon-home.png',
  record: './assets/theme-poowell/icon-recipes.png',
  summary: './assets/theme-poowell/icon-summary.png',
  sun: './assets/theme-poowell/icon-settings.png',
  bowl: './assets/theme-poowell/icon-recipes.png',
  moon: './assets/theme-poowell/icon-trends.png',
  cookie: './assets/theme-poowell/icon-summary.png',
  rice: './assets/theme-poowell/icon-settings.png',
  dumbbell: './assets/theme-poowell/icon-trends.png',
  target: './assets/theme-poowell/icon-home.png',
  flame: './assets/theme-poowell/icon-trends.png',
  shuffle: './assets/theme-poowell/icon-home.png',
  all: './assets/theme-poowell/icon-recipes.png',
  meat: './assets/theme-poowell/icon-recipes.png',
  leaf: './assets/theme-poowell/icon-settings.png',
  soup: './assets/theme-poowell/icon-recipes.png',
  drink: './assets/theme-poowell/icon-settings.png',
  cake: './assets/theme-poowell/icon-summary.png',
}

const OINK_THEME_ICONS = {
  home: './assets/theme-oink/icon-home.png',
  trends: './assets/theme-oink/icon-trends.png',
  recipes: './assets/theme-oink/icon-recipes.png',
  settings: './assets/theme-oink/icon-settings.png',
  record: './assets/theme-oink/icon-recipes.png',
  summary: './assets/theme-oink/icon-summary.png',
  sun: './assets/theme-oink/icon-settings.png',
  bowl: './assets/theme-oink/icon-recipes.png',
  moon: './assets/theme-oink/icon-settings.png',
  cookie: './assets/theme-oink/icon-trends.png',
  rice: './assets/theme-oink/icon-recipes.png',
  dumbbell: './assets/theme-oink/icon-home.png',
  target: './assets/theme-oink/icon-home.png',
  flame: './assets/theme-oink/icon-recipes.png',
  shuffle: './assets/theme-oink/icon-trends.png',
  all: './assets/theme-oink/icon-home.png',
  meat: './assets/theme-oink/icon-recipes.png',
  leaf: './assets/theme-oink/icon-trends.png',
  soup: './assets/theme-oink/icon-recipes.png',
  drink: './assets/theme-oink/icon-settings.png',
  cake: './assets/theme-oink/icon-recipes.png',
}

const KIBAO_THEME_ICONS = {
  home: './assets/theme-kibao/icon-home.png',
  trends: './assets/theme-kibao/icon-trends.png',
  recipes: './assets/theme-kibao/icon-recipes.png',
  settings: './assets/theme-kibao/icon-settings.png',
  record: './assets/theme-kibao/icon-recipes.png',
  summary: './assets/theme-kibao/icon-summary.png',
  sun: './assets/theme-kibao/icon-settings.png',
  bowl: './assets/theme-kibao/icon-recipes.png',
  moon: './assets/theme-kibao/icon-trends.png',
  cookie: './assets/theme-kibao/icon-summary.png',
  rice: './assets/theme-kibao/icon-recipes.png',
  dumbbell: './assets/theme-kibao/icon-trends.png',
  target: './assets/theme-kibao/icon-home.png',
  flame: './assets/theme-kibao/icon-recipes.png',
  shuffle: './assets/theme-kibao/icon-home.png',
  all: './assets/theme-kibao/icon-home.png',
  meat: './assets/theme-kibao/icon-recipes.png',
  leaf: './assets/theme-kibao/icon-settings.png',
  soup: './assets/theme-kibao/icon-recipes.png',
  drink: './assets/theme-kibao/icon-settings.png',
  cake: './assets/theme-kibao/icon-summary.png',
}

const PETEEVER_THEME_ICONS = {
  home: './assets/theme-petever/icon-home.png',
  trends: './assets/theme-petever/icon-trends.png',
  recipes: './assets/theme-petever/icon-recipes.png',
  settings: './assets/theme-petever/icon-settings.png',
  record: './assets/theme-petever/icon-recipes.png',
  summary: './assets/theme-petever/icon-summary.png',
  sun: './assets/theme-petever/icon-settings.png',
  bowl: './assets/theme-petever/icon-recipes.png',
  moon: './assets/theme-petever/icon-home.png',
  cookie: './assets/theme-petever/icon-settings.png',
  rice: './assets/theme-petever/icon-home.png',
  dumbbell: './assets/theme-petever/icon-trends.png',
  target: './assets/theme-petever/icon-home.png',
  flame: './assets/theme-petever/icon-settings.png',
  shuffle: './assets/theme-petever/icon-home.png',
  all: './assets/theme-petever/icon-home.png',
  meat: './assets/theme-petever/icon-recipes.png',
  leaf: './assets/theme-petever/icon-settings.png',
  soup: './assets/theme-petever/icon-recipes.png',
  drink: './assets/theme-petever/icon-settings.png',
  cake: './assets/theme-petever/icon-summary.png',
}

const THEME_ICON_MAPS = {
  ink: INK_THEME_ICONS,
  yidian: YIDIAN_THEME_ICONS,
  minis: MINIS_THEME_ICONS,
  starpet: STARPET_THEME_ICONS,
  breadbunny: BREADBUNNY_THEME_ICONS,
  guapu: GUAPU_THEME_ICONS,
  liangpi: LIANGPI_THEME_ICONS,
  nimi: NIMI_THEME_ICONS,
  poowell: POOWELL_THEME_ICONS,
  oink: OINK_THEME_ICONS,
  kibao: KIBAO_THEME_ICONS,
  petever: PETEEVER_THEME_ICONS,
}

const THEME_SIDE_ART = {
  ink: './assets/theme-ink/icon-cat-tray.png',
  yidian: './assets/theme-yidian/icon-cat.png',
  minis: './assets/theme-minis/icon-bear.png',
  starpet: './assets/theme-starpet/icon-dog.png',
  breadbunny: './assets/theme-breadbunny/icon-bunny.png',
  guapu: './assets/theme-guapu/icon-white-dog.png',
  liangpi: './assets/theme-liangpi/icon-bowl.png',
  nimi: './assets/theme-nimi/icon-dog.png',
  poowell: './assets/theme-poowell/icon-side.png',
  oink: './assets/theme-oink/icon-side.png',
  kibao: './assets/theme-kibao/icon-side.png',
  petever: './assets/theme-petever/icon-side.png',
}

const CATEGORY_ICON_NAMES = {
  荤菜: 'meat',
  素菜: 'leaf',
  主食: 'rice',
  汤羹: 'soup',
  饮品: 'drink',
  零食: 'cookie',
  甜点其他: 'cake',
}

function categoryIconName(label) {
  return CATEGORY_ICON_NAMES[label] || 'bowl'
}

const MEAL_ICONS = {
  breakfast: 'sun',
  lunch: 'bowl',
  dinner: 'moon',
  snack: 'cookie',
}

function icon(name, className = '') {
  const themeIcon = THEME_ICON_MAPS[state.theme]?.[name] || ''
  if (themeIcon) {
    return `<img class="theme-icon ${className}" src="${themeIcon}" alt="" aria-hidden="true" draggable="false" />`
  }
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  })
}

function uid() {
  if (crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function dateKey(date) {
  const d = date instanceof Date ? date : new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function todayKey() {
  return dateKey(new Date())
}

function parseDateKey(key) {
  const [year, month, day] = String(key).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

function shiftDate(key, delta) {
  const d = parseDateKey(key)
  d.setDate(d.getDate() + delta)
  return dateKey(d)
}

function formatDate(key) {
  const d = parseDateKey(key)
  const week = '日一二三四五六'[d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日 周${week}`
}

function shortDate(key) {
  const d = parseDateKey(key)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function isToday(key) {
  return key === todayKey()
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function round1(value) {
  return Math.round(Number(value) * 10) / 10
}

function formatQty(value) {
  const n = round1(value)
  return Number.isFinite(n) ? String(n) : '1'
}

function sum(list, getter) {
  return list.reduce((total, item) => total + (Number(getter(item)) || 0), 0)
}

function normalizeDay(raw) {
  const day = raw && typeof raw === 'object' ? raw : {}
  const legacyWeight = day.weight === 0 || day.weight ? Number(day.weight) : 0
  const morning = Number(day.weightMorning) || legacyWeight || 0
  const evening = Number(day.weightEvening) || 0
  return {
    meals: Array.isArray(day.meals) ? day.meals.map((item) => ({ ...item, qty: Number(item.qty) || 1 })) : [],
    exercises: Array.isArray(day.exercises) ? day.exercises : [],
    poops: Array.isArray(day.poops)
      ? day.poops
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            ...item,
            time: String(item.time || ''),
            type: poopTypeInfo(item.type).key,
            amount: item.amount ? poopAmountInfo(item.amount).key : '',
            note: String(item.note || '').slice(0, 40),
          }))
      : [],
    water: Number(day.water) || 0,
    weight: legacyWeight,
    weightMorning: morning,
    weightEvening: evening,
    posterLayout:
      day.posterLayout && typeof day.posterLayout === 'object' ? day.posterLayout : null,
  }
}

function dayTotals(day) {
  const consumed = Math.round(
    sum(day.meals, (item) => (Number(item.kcal) || 0) * (Number(item.qty) || 1)),
  )
  const burned = Math.round(sum(day.exercises, (item) => item.kcal))
  return { consumed, burned, net: consumed - burned }
}

function mealTotal(day, mealKey) {
  return Math.round(
    sum(
      day.meals.filter((item) => item.meal === mealKey),
      (item) => (Number(item.kcal) || 0) * (Number(item.qty) || 1),
    ),
  )
}

function kgToJin(kg) {
  if (!kg) return 0
  return Math.round(Number(kg) * 2 * 10) / 10
}

function jinToKg(jin) {
  return Math.round((Number(jin) / 2) * 100) / 100
}

function weeklyJin(deficit) {
  return Math.round(((Number(deficit) || 0) * 7) / 7700 * 2 * 10) / 10
}

function weightBasis() {
  return state.settings.weightBasis === 'evening' ? 'evening' : 'morning'
}

function weightBasisLabel() {
  return weightBasis() === 'evening' ? '晚上' : '早晨'
}

function analysisWeight(day) {
  if (!day) return 0
  const morning = Number(day.weightMorning) || 0
  const evening = Number(day.weightEvening) || 0
  return weightBasis() === 'evening' ? evening : morning
}

function latestWeightKg() {
  return (
    analysisWeight(state.day) ||
    Number(state.lastWeight?.weight) ||
    Number(state.settings.weightKg) ||
    DEFAULT_SETTINGS.weightKg
  )
}

function metabolism() {
  const weightKg = latestWeightKg()
  const height = Number(state.settings.height) || DEFAULT_SETTINGS.height
  const age = Number(state.settings.age) || DEFAULT_SETTINGS.age
  const gender = state.settings.gender === 'male' ? 'male' : 'female'
  const activity = Number(state.settings.activity) || DEFAULT_SETTINGS.activity
  const bmr = Math.round(10 * weightKg + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161))
  const tdee = Math.round(bmr * activity)
  const floor = gender === 'male' ? 1500 : 1200
  const mild = Math.max(floor, tdee - 250)
  const standard = Math.max(floor, tdee - 500)
  return {
    weightKg,
    weightJin: kgToJin(weightKg),
    height,
    age,
    gender,
    activity,
    bmr,
    tdee,
    floor,
    mild,
    standard,
    mildDeficit: Math.max(0, tdee - mild),
    standardDeficit: Math.max(0, tdee - standard),
  }
}

function currentAppName() {
  const name = String(state.settings.appName || DEFAULT_SETTINGS.appName).trim()
  return name || DEFAULT_SETTINGS.appName
}

function applyAppName() {
  const name = currentAppName()
  document.title = name
  const meta = document.querySelector('meta[name="apple-mobile-web-app-title"]')
  if (meta) meta.setAttribute('content', name)
}

function allFoods() {
  const map = new Map()
  const hidden = new Set(state.hiddenFoods)
  for (const food of [...state.customFoods, ...FOODS]) {
    if (hidden.has(food.name)) continue
    if (!map.has(food.name)) map.set(food.name, food)
  }
  return [...map.values()]
}

function allExercises() {
  const map = new Map()
  for (const exercise of [...state.customExercises, ...EXERCISES]) {
    if (!map.has(exercise.name)) map.set(exercise.name, exercise)
  }
  return [...map.values()]
}

function sanitizeCategories(list) {
  const source = Array.isArray(list) && list.length ? list : RECIPE_CATEGORIES
  const seen = new Set()
  const result = []
  source.forEach((item, index) => {
    const label = String(item?.label || '').trim()
    if (!label || seen.has(label)) return
    seen.add(label)
    result.push({
      label,
      kcal: Number(item?.kcal) || 250,
      color: /^#[0-9a-f]{6}$/i.test(String(item?.color || ''))
        ? item.color
        : RECIPE_CATEGORIES[index % RECIPE_CATEGORIES.length].color,
    })
  })
  return result.length ? result : RECIPE_CATEGORIES.map((item) => ({ ...item }))
}

function recipeCategoryLabels() {
  return state.recipeCategories.map((item) => item.label)
}

function categoryDefinition(label) {
  return state.recipeCategories.find((item) => item.label === label)
}

function categoryColor(label) {
  return categoryDefinition(label)?.color || '#e8d5e0'
}

function categoryDefaultKcal(category) {
  return categoryDefinition(category)?.kcal ?? 250
}

function categoryRecipeCount(label) {
  return state.recipes.filter((recipe) => recipeCategory(recipe) === label).length
}

function findDishReference(name) {
  const text = String(name || '').trim()
  if (!text) return null
  if (DISH_CALORIE_REFERENCE[text]) return DISH_CALORIE_REFERENCE[text]
  let best = null
  let bestLength = 0
  for (const [dish, reference] of Object.entries(DISH_CALORIE_REFERENCE)) {
    if (text.includes(dish) || dish.includes(text)) {
      if (dish.length > bestLength) {
        best = reference
        bestLength = dish.length
      }
    }
  }
  return best
}

function recipeCategory(recipe) {
  const labels = recipeCategoryLabels()
  if (recipe && labels.includes(recipe.category)) return recipe.category
  const reference = findDishReference(recipe?.name)
  if (reference && labels.includes(reference.category)) return reference.category
  return labels[labels.length - 1] || '甜点其他'
}

function recipeCalories(recipe) {
  const stored = Number(recipe?.calories)
  if (recipe?.calories !== null && recipe?.calories !== '' && Number.isFinite(stored) && stored >= 0) {
    return Math.round(stored)
  }
  const reference = findDishReference(recipe?.name)
  return Math.round(reference?.kcal ?? categoryDefaultKcal(recipeCategory(recipe)))
}

function recipePrice(recipe) {
  const total = (recipe?.ingredients || []).reduce(
    (sum, item) => sum + (Number(item?.price) || 0),
    0,
  )
  return Math.round(total * 100) / 100
}

function formatMoney(value) {
  const amount = Math.round((Number(value) || 0) * 100) / 100
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

function normalizeIngredients(list) {
  if (!Array.isArray(list)) return []
  return list
    .map((item) => {
      if (typeof item === 'string') return { name: item.trim(), amount: 0, unit: 'g', price: 0 }
      const rawUnit = item?.unit
      return {
        name: String(item?.name || '').trim(),
        amount: Number(item?.amount ?? item?.grams) || 0,
        unit: rawUnit === '个' ? '个' : 'g',
        price: Math.max(0, Number(item?.price) || 0),
      }
    })
    .filter((item) => item.name)
}

function createRecipeVersionId() {
  return `rv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function normalizeRecipeVersion(version, index, recipe, category) {
  const ingredients = normalizeIngredients(version?.ingredients)
  const rawCalories = version?.calories
  const hasStoredCalories =
    rawCalories !== null && rawCalories !== '' && Number.isFinite(Number(rawCalories))
  const calories = hasStoredCalories
    ? Math.round(Number(rawCalories))
    : recipeCalories({ ...recipe, category, ingredients })
  const images = []
  if (Array.isArray(version?.images)) {
    images.push(...version.images.filter((src) => typeof src === 'string' && src))
  }
  if (typeof version?.image === 'string' && version.image) images.push(version.image)
  const difficulty = String(version?.difficulty || '').trim()
  return {
    id: String(version?.id || createRecipeVersionId()),
    label: String(version?.label || '').trim() || `做法 ${index + 1}`,
    calories,
    caloriesEstimated: hasStoredCalories ? Boolean(version.caloriesEstimated) : true,
    time: Math.max(0, Math.min(1440, Math.round(Number(version?.time) || 0))),
    difficulty: ['简单', '中等', '较难'].includes(difficulty) ? difficulty : '',
    servings: Math.max(0, Math.min(20, Math.round(Number(version?.servings) || 0))),
    ingredients,
    price: recipePrice({ ingredients }),
    note: String(version?.note || ''),
    images: [...new Set(images)],
    createdAt: Number(version?.createdAt) || Number(recipe?.createdAt) || Date.now(),
    updatedAt: Number(version?.updatedAt) || Date.now(),
  }
}

function normalizeRecipe(recipe) {
  const category = recipeCategory(recipe)
  const rawVersions = Array.isArray(recipe?.versions) ? recipe.versions : []
  const sourceVersions = rawVersions.length
    ? rawVersions
    : [
        {
          id: recipe?.primaryVersionId,
          label: recipe?.versionLabel || '做法 1',
          calories: recipe?.calories,
          caloriesEstimated: recipe?.caloriesEstimated,
          ingredients: recipe?.ingredients,
          note: recipe?.note,
          images: recipe?.image ? [recipe.image] : [],
          createdAt: recipe?.createdAt,
          updatedAt: recipe?.updatedAt,
        },
      ]
  const usedIds = new Set()
  const versions = sourceVersions.map((version, index) => {
    const normalized = normalizeRecipeVersion(version, index, recipe, category)
    if (usedIds.has(normalized.id)) normalized.id = createRecipeVersionId()
    usedIds.add(normalized.id)
    return normalized
  })
  if (!versions.length) {
    versions.push(normalizeRecipeVersion({}, 0, recipe, category))
  }
  const primary =
    versions.find((version) => String(version.id) === String(recipe?.primaryVersionId)) ||
    versions[versions.length - 1]
  const preferredCover = String(recipe?.coverImage || recipe?.image || '')
  if (preferredCover && !versions.some((version) => version.images.includes(preferredCover))) {
    primary.images.unshift(preferredCover)
  }
  const allImages = recipeAllImages({ versions })
  const cover = allImages.includes(preferredCover) ? preferredCover : allImages[0] || ''
  const normalized = {
    ...recipe,
    category,
    versions,
    primaryVersionId: primary.id,
    coverImage: cover,
    image: cover,
  }
  return applyRecipePrimaryFields(normalized)
}

function recipePrimaryVersion(recipe) {
  const versions = recipe?.versions || []
  if (!versions.length) return null
  return (
    versions.find((version) => String(version.id) === String(recipe?.primaryVersionId)) ||
    versions[versions.length - 1]
  )
}

function recipeVersionById(recipe, versionId) {
  return (recipe?.versions || []).find((version) => String(version.id) === String(versionId)) || null
}

function recipeAllImages(recipe) {
  return [...new Set((recipe?.versions || []).flatMap((version) => version.images || []))]
}

function applyRecipePrimaryFields(recipe) {
  const version = recipePrimaryVersion(recipe)
  if (!version) return recipe
  recipe.primaryVersionId = version.id
  recipe.calories = version.calories
  recipe.caloriesEstimated = version.caloriesEstimated
  recipe.ingredients = (version.ingredients || []).map((item) => ({ ...item }))
  recipe.price = recipePrice(version)
  recipe.note = version.note || ''
  return recipe
}

async function loadDayAndWeight(date) {
  state.date = date
  state.day = normalizeDay(await kvGet(`day:${date}`))
  state.lastWeight = await findLastWeight(date)
}

async function findLastWeight(date) {
  const keys = (await kvKeys('day:')).filter((key) => key < `day:${date}`).sort().reverse()
  for (const key of keys.slice(0, 90)) {
    const day = await kvGet(key)
    const weight = analysisWeight(normalizeDay(day))
    if (weight) {
      return { date: key.slice(4), weight }
    }
  }
  return null
}

async function loadWeightSeries(maxDays = 120) {
  const end = todayKey()
  const start = shiftDate(end, -Math.max(7, maxDays))
  const keys = (await kvKeys('day:'))
    .filter((key) => key >= `day:${start}` && key <= `day:${end}`)
    .sort()
  const series = []
  for (const key of keys) {
    const weight = analysisWeight(normalizeDay(await kvGet(key)))
    if (weight) series.push({ date: key.slice(4), weight })
  }
  return series
}

function humanGoalDuration(days) {
  if (days < 10) return `${Math.max(1, Math.round(days))} 天`
  if (days < 84) return `${Math.round(days / 7)} 周`
  if (days < 365) {
    const months = days / 30.4
    return `${months < 2 ? round1(months) : Math.round(months)} 个月`
  }
  return `${round1(days / 365)} 年`
}

function computeGoalForecast(series) {
  const goalKg = Number(state.settings.weightGoal) || 0
  if (!(goalKg > 0)) return { status: 'no-goal' }
  if (!series.length) return { status: 'no-weight' }

  const latest = series[series.length - 1]
  const latestJin = kgToJin(latest.weight)
  const targetJin = kgToJin(goalKg)
  const diffJin = round1(latestJin - targetJin)
  const common = { latestJin, targetJin, diffJin, latestDate: latest.date }

  if (Math.abs(diffJin) <= 0.5) {
    return { status: 'reached', ...common }
  }

  const cutoff = shiftDate(todayKey(), -6)
  const recent = series.filter((item) => item.date >= cutoff && item.date <= todayKey())
  if (recent.length < 2) {
    return { status: 'need-more', ...common, count: recent.length }
  }
  const firstDate = parseDateKey(recent[0].date)
  const points = recent.map((item) => ({
    x: (parseDateKey(item.date).getTime() - firstDate.getTime()) / 86400000,
    y: item.weight,
  }))
  const spanDays = Math.max(0, Math.round(points[points.length - 1].x))
  if (spanDays < 2) {
    return { status: 'need-more', ...common, count: recent.length }
  }
  const meanX = sum(points, (point) => point.x) / points.length
  const meanY = sum(points, (point) => point.y) / points.length
  const denominator = sum(points, (point) => (point.x - meanX) ** 2)
  const slope = denominator
    ? sum(points, (point) => (point.x - meanX) * (point.y - meanY)) / denominator
    : 0
  const weeklyJin = round1(slope * 7 * 2)
  const trend = {
    ...common,
    weeklyJin,
    count: recent.length,
    spanDays,
  }

  const neededKg = latest.weight - goalKg
  const movingToward =
    Math.abs(weeklyJin) >= 0.08 &&
    ((neededKg > 0 && slope < 0) || (neededKg < 0 && slope > 0))
  if (Math.abs(weeklyJin) < 0.08) return { status: 'stalled', ...trend }
  if (!movingToward) return { status: 'wrong-way', ...trend }

  const days = Math.abs(neededKg / slope)
  if (!Number.isFinite(days) || days > 730) return { status: 'slow', ...trend }
  if (days < 1) return { status: 'reached', ...common }
  return {
    status: 'ok',
    ...trend,
    days,
    etaDate: shiftDate(todayKey(), Math.max(1, Math.ceil(days))),
  }
}

function goalForecastBody(series) {
  const forecast = computeGoalForecast(series)
  const status = forecast.status
  if (status === 'no-goal') {
    return `<div class="goal-forecast-empty">
      <p>还没有填写目标体重。填好之后，会根据最近的体重记录估算达成时间。</p>
      <button class="btn btn-soft btn-sm" data-action="goal-forecast-settings">去设置目标</button>
    </div>`
  }
  if (status === 'no-weight') {
    return `<div class="goal-forecast-empty">
      <p>还没有体重记录。先在首页记录几天体重，就能估算趋势。</p>
      <button class="btn btn-soft btn-sm" data-action="goal-forecast-today">去记录体重</button>
    </div>`
  }

  const head = `<div class="goal-forecast-grid">
    <div><span>现在</span><strong>${forecast.latestJin} 斤</strong></div>
    <div><span>目标</span><strong>${forecast.targetJin} 斤</strong></div>
    <div><span>${forecast.diffJin > 0 ? '还差' : '还需增'}</span><strong>${Math.abs(forecast.diffJin)} 斤</strong></div>
  </div>`

  if (status === 'reached') {
    return `${head}<p class="goal-forecast-note">已经达到目标体重啦，接下来保持住就好。</p>`
  }
  if (status === 'need-more') {
    return `${head}<p class="goal-forecast-note">目前体重记录还不够，至少需要间隔 3 天的两次记录才能估算趋势。</p>`
  }
  if (status === 'wrong-way') {
    return `${head}
      <p class="goal-forecast-note">最近趋势是 ${forecast.weeklyJin > 0 ? '+' : ''}${forecast.weeklyJin} 斤/周，方向暂时和目标相反，先调整饮食或运动吧。</p>
      <p class="goal-forecast-sub">参考：最近 ${forecast.count} 次记录 · ${forecast.spanDays} 天</p>`
  }
  if (status === 'stalled') {
    return `${head}
      <p class="goal-forecast-note">最近体重比较平稳，暂时看不出达成目标的趋势。</p>
      <p class="goal-forecast-sub">参考：最近 ${forecast.count} 次记录 · ${forecast.spanDays} 天</p>`
  }
  if (status === 'slow') {
    return `${head}
      <p class="goal-forecast-note">按最近趋势需要超过 2 年，建议先调整目标，或继续记录更多体重。</p>
      <p class="goal-forecast-sub">最近趋势 ${forecast.weeklyJin > 0 ? '+' : ''}${forecast.weeklyJin} 斤/周</p>`
  }

  return `${head}
    <div class="goal-forecast-main">
      <strong>约 ${humanGoalDuration(forecast.days)}后达成</strong>
      <span>预计 ${formatDate(forecast.etaDate)}</span>
    </div>
    <div class="goal-forecast-meta">
      <span>最近趋势 ${forecast.weeklyJin > 0 ? '+' : ''}${forecast.weeklyJin} 斤/周</span>
      <span>${forecast.count} 次记录 · ${forecast.spanDays} 天</span>
    </div>
    <p class="goal-forecast-sub">按最近体重趋势估算，体重波动大时仅供参考。</p>`
}

function goalForecastCard(series) {
  return `<div class="card goal-forecast" style="margin-top:12px">
    <div class="card-head">
      <div class="head-with-icon">
        <span class="card-icon peach">${icon('target')}</span>
        <div><h3>目标进度</h3><p class="tiny" style="margin:2px 0 0">按最近 7 天体重趋势估算</p></div>
      </div>
    </div>
    ${goalForecastBody(series)}
  </div>`
}

async function openGoalForecastSheet() {
  const series = await loadWeightSeries(120)
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">目标预测</h2><p class="sheet-sub">按最近 7 天体重趋势估算，供参考</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">${goalForecastBody(series)}</div>
  `)
}

async function saveCurrentDay() {
  await kvSet(`day:${state.date}`, state.day)
}

function toast(message) {
  const el = document.getElementById('toast')
  el.textContent = message
  el.classList.add('show')
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => el.classList.remove('show'), 1800)
}

function openSheet(html, variant = '') {
  const root = document.getElementById('modal-root')
  root.innerHTML = `<div class="modal-backdrop${variant ? ` ${variant}-backdrop` : ''}" data-action="close-modal"><div class="sheet${variant ? ` ${variant}` : ''}" role="dialog" aria-modal="true">${html}</div></div>`
  document.body.classList.add('modal-open')
  setTimeout(() => {
    const input = root.querySelector(
      'input:not([type="file"]):not([data-no-autofocus]), textarea:not([data-no-autofocus])',
    )
    if (input) input.focus({ preventScroll: true })
  }, 220)
}

function closeSheet() {
  document.getElementById('modal-root').innerHTML = ''
  document.body.classList.remove('modal-open')
  state.photoToken += 1
  state.pendingSharedPhoto = ''
  state.pendingSharedPhotoOriginal = ''
  state.pendingSharedPhotoSticker = ''
  state.pendingSharedPhotoMode = 'sticker'
  state.pendingSharedPhotoItem = ''
  state.pendingSharedPhotoGroup = []
  state.pendingStickerMask = null
  state.pendingSaveToLibrary = false
  state.recipeDraft = null
  state.recipeFormVersionId = null
  state.recipeFormPhotoIndex = 0
  state.recipeDetailVersionId = null
  state.servingRecipeVersionId = null
  state.dayPoster = null
}

function render() {
  renderTopbar()
  renderTabbar()
  const view = document.getElementById('view')
  const app = document.getElementById('app')
  const recipesMode = state.tab === 'recipes' && !state.loading
  view.classList.toggle('view-recipes', recipesMode)
  app.classList.toggle('app-recipes', recipesMode)
  if (state.loading) {
    view.innerHTML = '<div class="loading">正在加载…</div>'
    return
  }
  if (state.summaryOpen) {
    if (state.summaryView === 'day') {
      view.innerHTML = renderDaySummary()
    } else if (state.summaryView === 'calendar') {
      view.innerHTML = '<div class="loading">正在整理日历…</div>'
      showSummaryCalendar()
    } else {
      view.innerHTML = '<div class="loading">正在整理饮食记录…</div>'
      showSummaryTimeline()
    }
  } else if (state.tab === 'today') {
    view.innerHTML = renderToday()
    bindSwipeRows()
  } else if (state.tab === 'trends') {
    view.innerHTML = '<div class="loading">正在整理趋势…</div>'
    showTrends()
  } else if (state.tab === 'recipes') {
    view.innerHTML = renderRecipes()
  } else {
    view.innerHTML = renderSettings()
  }
}

let activeSwipeCloser = null

function bindSwipeRows() {
  document.querySelectorAll('.swipe-row[data-swipe]').forEach((row) => {
    if (row.dataset.swipeBound === '1') return
    row.dataset.swipeBound = '1'
    const wrap = row.closest('.swipe-wrap')
    const bg = wrap ? wrap.querySelector('.swipe-bg') : null
    const bgDefault = bg ? bg.innerHTML : ''
    let startX = 0
    let startY = 0
    let lastX = 0
    let active = false
    let decided = false
    let open = false
    let confirming = false

    const setX = (x) => {
      row.style.transition = 'transform .18s ease'
      row.style.transform = `translateX(-${Math.max(0, x)}px)`
      setTimeout(() => {
        row.style.transition = ''
      }, 200)
    }

    const close = () => {
      open = false
      confirming = false
      if (wrap) wrap.classList.remove('swipe-open', 'swipe-confirming')
      if (bg) bg.innerHTML = bgDefault
      if (activeSwipeCloser === close) activeSwipeCloser = null
      setX(0)
    }

    const openRow = () => {
      if (activeSwipeCloser && activeSwipeCloser !== close) activeSwipeCloser()
      activeSwipeCloser = close
      open = true
      confirming = false
      if (wrap) wrap.classList.add('swipe-open')
      setX(96)
    }

    const askConfirm = () => {
      if (!open || confirming || !bg) return
      confirming = true
      if (wrap) wrap.classList.add('swipe-confirming')
      bg.innerHTML = `<div class="swipe-actions">
        <button type="button" class="swipe-cancel">取消</button>
        <button type="button" class="swipe-confirm">删除</button>
      </div>`
      setX(132)
    }

    if (bg) {
      bg.addEventListener('click', (event) => {
        if (!open) return
        event.stopPropagation()
        if (event.target.closest('.swipe-cancel')) {
          close()
          return
        }
        if (event.target.closest('.swipe-confirm')) {
          const kind = row.dataset.swipe
          const id = row.dataset.id
          close()
          deleteSwipeItem(kind, id)
          return
        }
        askConfirm()
      })
    }

    row.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if (open) {
        close()
        return
      }
      startX = event.clientX
      startY = event.clientY
      lastX = startX
      active = false
      decided = false
      row.style.transition = ''
    })

    row.addEventListener('pointermove', (event) => {
      if (!startX) return
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      if (!decided) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        decided = true
        active = dx < 0 && Math.abs(dx) > Math.abs(dy)
        if (active) {
          try {
            row.setPointerCapture(event.pointerId)
          } catch {
            /* ignore */
          }
        }
      }
      if (!active) return
      lastX = event.clientX
      row.style.transform = `translateX(-${Math.min(110, Math.max(0, -dx))}px)`
      row.dataset.suppressClick = '1'
      event.preventDefault()
    })

    const finish = (event) => {
      if (!active) {
        startX = 0
        return
      }
      const dx = Math.max(0, startX - lastX)
      if (dx >= 60) {
        openRow()
      } else {
        close()
      }
      setTimeout(() => {
        row.dataset.suppressClick = '0'
      }, 300)
      try {
        row.releasePointerCapture(event.pointerId)
      } catch {
        /* ignore */
      }
    }

    row.addEventListener('pointerup', finish)
    row.addEventListener('pointercancel', finish)
    row.addEventListener(
      'click',
      (event) => {
        if (row.dataset.suppressClick === '1') {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (open) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      },
      true,
    )
  })
}

async function deleteSwipeItem(kind, id) {
  if (kind === 'food-db') {
    const name = String(id)
    state.customFoods = state.customFoods.filter((food) => food.name !== name)
    if (!state.hiddenFoods.includes(name)) state.hiddenFoods.push(name)
    state.recentFoods = state.recentFoods.filter((food) => food.name !== name)
    await kvSet('customFoods', state.customFoods)
    await kvSet('hiddenFoods', state.hiddenFoods)
    await kvSet('recentFoods', state.recentFoods)
    refreshFoodPanel({ focus: false })
    toast(`已删除「${name}」`)
    return
  }
  if (kind === 'food') {
    const item = state.day.meals.find((meal) => String(meal.id) === String(id))
    if (!item) return
    state.day.meals = state.day.meals.filter((meal) => String(meal.id) !== String(id))
    await saveCurrentDay()
    render()
    toast(`已删除「${item.name}」`)
    return
  }
  if (kind === 'exercise') {
    const item = state.day.exercises.find((exercise) => String(exercise.id) === String(id))
    if (!item) return
    state.day.exercises = state.day.exercises.filter((exercise) => String(exercise.id) !== String(id))
    await saveCurrentDay()
    render()
    toast(`已删除「${item.name}」`)
  }
}

function renderTopbar() {
  const datebar =
    state.tab === 'today' && !state.summaryOpen
      ? `<div class="datebar">
          <button class="date-btn" data-action="date-prev" aria-label="前一天">${icon('left')}</button>
          <input class="date-input" id="date-input" type="date" value="${state.date}" data-action="date-change" />
          <button class="date-btn" data-action="date-next" aria-label="后一天">${icon('right')}</button>
          <button class="today-btn" data-action="date-today">今天</button>
        </div>`
      : ''
  document.getElementById('topbar').innerHTML = datebar
}

function renderTabbar() {
  const tabs = [
    { key: 'today', label: '今日', icon: 'home' },
    { key: 'trends', label: '趋势', icon: 'trends' },
    { key: 'recipes', label: '菜谱', icon: 'recipes' },
    { key: 'settings', label: '设置', icon: 'settings' },
  ]
  document.getElementById('tabbar').innerHTML = tabs
    .map(
      (tab) =>
        `<button class="tab ${state.tab === tab.key ? 'active' : ''}" data-action="tab" data-tab="${tab.key}"><span class="tab-icon">${icon(tab.icon)}</span><span>${tab.label}</span></button>`,
    )
    .join('')
}

const HERO_STYLES = [
  { key: 'kitchen', name: '厨房小猫' },
  { key: 'picnic', name: '野餐时光' },
  { key: 'night', name: '深夜食堂' },
  { key: 'bakery', name: '面包小店' },
  { key: 'rainy', name: '雨天窗边' },
  { key: 'sakura', name: '樱花春日' },
  { key: 'beach', name: '海边夏日' },
  { key: 'cafe', name: '咖啡馆' },
  { key: 'cafeLine', name: '咖啡猫手账' },
  { key: 'yidian', name: '奶油猫猫' },
  { key: 'minis', name: '小熊咖啡' },
  { key: 'starpet', name: '星宠烘焙' },
  { key: 'breadbunny', name: '面包兔兔' },
  { key: 'guapu', name: '粉粉手作' },
  { key: 'liangpi', name: '猫本凉皮' },
  { key: 'nimi', name: '云朵小狗' },
  { key: 'poowell', name: 'Poo Well 牧场' },
  { key: 'oink', name: 'Oink 面包房' },
  { key: 'kibao', name: 'Kibao 吃个包' },
  { key: 'petever', name: 'Petever 毛熊社' },
]

const THEMES = [
  {
    key: 'cream',
    name: '奶油小猫',
    desc: '奶油粉 · 厨房小猫',
    hero: 'kitchen',
    preview: 'linear-gradient(135deg, #ffe6ec, #fff8f1)',
    themeColor: '#fbe3e7',
  },
  {
    key: 'cafe',
    name: '咖啡手账',
    desc: '牛皮纸 · 咖啡馆',
    hero: 'cafe',
    preview: 'repeating-linear-gradient(90deg, #f8f1e5 0 6px, #f5ecde 6px 7px)',
    themeColor: '#f3e6d8',
  },
  {
    key: 'ink',
    name: '咖啡猫手账',
    desc: '奶咖纸 · 手绘小猫',
    hero: 'cafeLine',
    preview: 'repeating-linear-gradient(90deg, #f8f1e4 0 6px, #f1e7d5 6px 7px)',
    themeColor: '#f3ead9',
  },
  {
    key: 'yidian',
    name: '奶油猫猫',
    desc: '奶油纸 · 蛋糕咖啡',
    hero: 'yidian',
    preview: 'linear-gradient(135deg, #f6ead8, #fffaf0)',
    themeColor: '#f3e7d6',
  },
  {
    key: 'minis',
    name: '小熊咖啡',
    desc: '咖啡纸 · 小熊茶壶',
    hero: 'minis',
    preview: 'linear-gradient(135deg, #f2e3d2, #fffaf2)',
    themeColor: '#f1e2d0',
  },
  {
    key: 'starpet',
    name: '星宠烘焙',
    desc: '奶油黄 · 小狗烘焙',
    hero: 'starpet',
    preview: 'linear-gradient(135deg, #fbeccb, #fff9e9)',
    themeColor: '#fbeccb',
  },
  {
    key: 'breadbunny',
    name: '面包兔兔',
    desc: '奶油白 · 兔仔面包',
    hero: 'breadbunny',
    preview: 'linear-gradient(135deg, #f6e8d6, #fffaf0)',
    themeColor: '#f6e8d6',
  },
  {
    key: 'guapu',
    name: '粉粉手作',
    desc: '樱花粉 · 手作小狗',
    hero: 'guapu',
    preview: 'linear-gradient(135deg, #fbe4ec, #fff7fa)',
    themeColor: '#fbe4ec',
  },
  {
    key: 'liangpi',
    name: '猫本凉皮',
    desc: '牛皮纸 · 橘猫凉皮',
    hero: 'liangpi',
    preview: 'linear-gradient(135deg, #fbe4c9, #fff8e9)',
    themeColor: '#fbe4c9',
  },
  {
    key: 'nimi',
    name: '云朵小狗',
    desc: '雾蓝粉 · 云朵小狗',
    hero: 'nimi',
    preview: 'linear-gradient(135deg, #e3f2fb, #fff7fa)',
    themeColor: '#e3f2fb',
  },
  {
    key: 'picnic',
    name: '春日野餐',
    desc: '薄荷绿 · 野餐时光',
    hero: 'picnic',
    preview: 'linear-gradient(135deg, #e4f2e3, #fffaf2)',
    themeColor: '#e4f2e3',
  },
  {
    key: 'night',
    name: '深夜食堂',
    desc: '蓝紫 · 深夜灯光',
    hero: 'night',
    preview: 'linear-gradient(135deg, #eee6f7, #fff8f4)',
    themeColor: '#eee6f7',
  },
  {
    key: 'sakura',
    name: '樱花水彩',
    desc: '樱粉 · 樱花春日',
    hero: 'sakura',
    preview: 'linear-gradient(135deg, #ffe2e8, #fff9f2)',
    themeColor: '#ffe2e8',
  },
  {
    key: 'poowell',
    name: 'Poo Well 牧场',
    desc: '草地湖畔 · 小狗散步',
    hero: 'poowell',
    preview: 'linear-gradient(135deg, #dfeccb, #fbf7e7)',
    themeColor: '#dfeccb',
  },
  {
    key: 'oink',
    name: 'Oink 面包房',
    desc: '蓝天云朵 · 小猪烘焙',
    hero: 'oink',
    preview: 'linear-gradient(135deg, #dcecf9, #fff7f5)',
    themeColor: '#dcecf9',
  },
  {
    key: 'kibao',
    name: 'Kibao 吃个包',
    desc: '牛皮纸 · 面包小男孩',
    hero: 'kibao',
    preview: 'linear-gradient(135deg, #eadbc4, #f9f0e2)',
    themeColor: '#eadbc4',
  },
  {
    key: 'petever',
    name: 'Petever 毛熊社',
    desc: '奶油粉 · 比熊双胞胎',
    hero: 'petever',
    preview: 'linear-gradient(135deg, #fbdde3, #fff6f7)',
    themeColor: '#fbdde3',
  },
]

const THEME_HERO_MAP = {
  kitchen: 'cream',
  bakery: 'cafe',
  cafe: 'cafe',
  cafeLine: 'ink',
  yidian: 'yidian',
  minis: 'minis',
  starpet: 'starpet',
  breadbunny: 'breadbunny',
  guapu: 'guapu',
  liangpi: 'liangpi',
  nimi: 'nimi',
  picnic: 'picnic',
  night: 'night',
  rainy: 'night',
  sakura: 'sakura',
  beach: 'sakura',
  poowell: 'poowell',
  oink: 'oink',
  kibao: 'kibao',
  petever: 'petever',
}

const PHOTO_HERO_STYLES = new Set([
  'cafeLine',
  'yidian',
  'minis',
  'starpet',
  'breadbunny',
  'guapu',
  'liangpi',
  'nimi',
  'poowell',
  'oink',
  'kibao',
  'petever',
])

const MASCOT = {
  cat: '<path d="M34 68h32v13c0 5-4 8-9 8H43c-5 0-9-3-9-8z" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2.5"/><path d="M66 76c8 0 11-6 6-13" stroke="#e6cdb9" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M30 40l-4-18 16 8z" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 40l4-18-16 8z" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2.5" stroke-linejoin="round"/><path d="M33 35l-2-9 8 4z" fill="#f7c5cc"/><path d="M67 35l2-9-8 4z" fill="#f7c5cc"/><circle cx="50" cy="46" r="27" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2.5"/><circle cx="41" cy="44" r="3" fill="#4a3a34"/><circle cx="59" cy="44" r="3" fill="#4a3a34"/><circle cx="40" cy="43" r="1" fill="#fff"/><circle cx="58" cy="43" r="1" fill="#fff"/><path d="M46 51c1.5 2 2.5 2 4 0 1.5 2 2.5 2 4 0" stroke="#4a3a34" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="33" cy="51" r="4.5" fill="#fbd5dc" opacity=".9"/><circle cx="67" cy="51" r="4.5" fill="#fbd5dc" opacity=".9"/><path d="M24 42h-8M24 48h-8M76 42h8M76 48h8" stroke="#e6cdb9" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="42" cy="90" rx="6" ry="3.6" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2"/><ellipse cx="58" cy="90" rx="6" ry="3.6" fill="#fffaf4" stroke="#e6cdb9" stroke-width="2"/>',
  tabby: '<path d="M34 68h32v13c0 5-4 8-9 8H43c-5 0-9-3-9-8z" fill="#f3c489" stroke="#d9a97f" stroke-width="2.5"/><path d="M42 70c3 4 13 4 16 0" stroke="#e0a94f" stroke-width="2.4" fill="none" opacity=".8"/><path d="M66 76c8 0 11-6 6-13" stroke="#d9a97f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M30 40l-4-18 16 8z" fill="#f3c489" stroke="#d9a97f" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 40l4-18-16 8z" fill="#f3c489" stroke="#d9a97f" stroke-width="2.5" stroke-linejoin="round"/><path d="M33 35l-2-9 8 4z" fill="#f7c5cc"/><path d="M67 35l2-9-8 4z" fill="#f7c5cc"/><circle cx="50" cy="46" r="27" fill="#fffaf4" stroke="#d9a97f" stroke-width="2.5"/><path d="M26 38c5-10 13-15 24-15s19 5 24 15c-6-5-14-7-24-7s-18 2-24 7z" fill="#f3c489" opacity=".65"/><path d="M44 28l-2 7M50 26v8M56 28l2 7" stroke="#d9a97f" stroke-width="2" stroke-linecap="round"/><circle cx="41" cy="45" r="3" fill="#4a3a34"/><circle cx="59" cy="45" r="3" fill="#4a3a34"/><circle cx="40" cy="44" r="1" fill="#fff"/><circle cx="58" cy="44" r="1" fill="#fff"/><path d="M46 52c1.5 2 2.5 2 4 0 1.5 2 2.5 2 4 0" stroke="#4a3a34" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="33" cy="52" r="4.5" fill="#fbd5dc" opacity=".9"/><circle cx="67" cy="52" r="4.5" fill="#fbd5dc" opacity=".9"/><path d="M24 43h-8M24 49h-8M76 43h8M76 49h8" stroke="#d9a97f" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="42" cy="90" rx="6" ry="3.6" fill="#fffaf4" stroke="#d9a97f" stroke-width="2"/><ellipse cx="58" cy="90" rx="6" ry="3.6" fill="#fffaf4" stroke="#d9a97f" stroke-width="2"/>',
  bear: '<path d="M34 68h32v13c0 5-4 8-9 8H43c-5 0-9-3-9-8z" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2.5"/><circle cx="28" cy="26" r="10" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2.5"/><circle cx="72" cy="26" r="10" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2.5"/><circle cx="28" cy="26" r="5" fill="#f3d9b1"/><circle cx="72" cy="26" r="5" fill="#f3d9b1"/><circle cx="50" cy="46" r="27" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2.5"/><ellipse cx="50" cy="56" rx="12" ry="9" fill="#f7e2c2"/><ellipse cx="50" cy="51" rx="3.4" ry="2.6" fill="#6b4a35"/><path d="M50 54v3M50 57c-1.6 0-2.6-.6-3.2-1.4M50 57c1.6 0 2.6-.6 3.2-1.4" stroke="#8c5f42" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="43" r="2.8" fill="#4a3a34"/><circle cx="60" cy="43" r="2.8" fill="#4a3a34"/><circle cx="39" cy="42" r=".9" fill="#fff"/><circle cx="59" cy="42" r=".9" fill="#fff"/><circle cx="32" cy="50" r="4.5" fill="#f7b7a6" opacity=".8"/><circle cx="68" cy="50" r="4.5" fill="#f7b7a6" opacity=".8"/><ellipse cx="42" cy="90" rx="6" ry="3.6" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2"/><ellipse cx="58" cy="90" rx="6" ry="3.6" fill="#e8c4a2" stroke="#c99e7c" stroke-width="2"/>',
  rice: '<path d="M50 16c6 0 10 3 13 8l14 36c2 5-1 9-6 9H29c-5 0-8-4-6-9l14-36c3-5 7-8 13-8z" fill="#fffdf8" stroke="#e6d3bf" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 52h24v19H38z" fill="#3f5146"/><circle cx="42" cy="44" r="2.8" fill="#4a3a34"/><circle cx="58" cy="44" r="2.8" fill="#4a3a34"/><circle cx="41" cy="43" r=".9" fill="#fff"/><circle cx="57" cy="43" r=".9" fill="#fff"/><path d="M46 49c1.4 1.6 2.6 1.6 4 0 1.4 1.6 2.6 1.6 4 0" stroke="#4a3a34" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="35" cy="49" r="4" fill="#fbd5dc" opacity=".9"/><circle cx="65" cy="49" r="4" fill="#fbd5dc" opacity=".9"/><ellipse cx="30" cy="66" rx="4" ry="6" fill="#fffdf8" stroke="#e6d3bf" stroke-width="2" transform="rotate(25 30 66)"/><ellipse cx="70" cy="66" rx="4" ry="6" fill="#fffdf8" stroke="#e6d3bf" stroke-width="2" transform="rotate(-25 70 66)"/>',
}

const MASCOT_ACC = {
  chef: '<path d="M36 20c-5-10 4-17 13-14 3-8 14-8 17 0 8-2 14 5 10 14z" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/><rect x="37" y="18" width="28" height="6" rx="3" fill="#f7c5cc"/>',
  straw:
    '<ellipse cx="50" cy="30" rx="34" ry="8" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/><path d="M30 30c0-10 9-16 20-16s20 6 20 16z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/><path d="M30 30h40" stroke="#e58c9a" stroke-width="3"/>',
  flower:
    '<g fill="#ffc9d6" stroke="#f7a8b8" stroke-width="1.2"><circle cx="34" cy="24" r="5"/><circle cx="44" cy="19" r="6"/><circle cx="56" cy="19" r="6"/><circle cx="66" cy="24" r="5"/></g><circle cx="44" cy="19" r="2" fill="#fff6ee"/>',
  scarf:
    '<path d="M32 68c6 4 30 4 36 0v10c-6 4-30 4-36 0z" fill="#9fdcc9" stroke="#7fbfa8" stroke-width="2"/><path d="M62 76l6 12-7 2-5-12z" fill="#9fdcc9" stroke="#7fbfa8" stroke-width="2"/>',
  apron:
    '<path d="M38 74h24v14H38z" fill="#f7c5cc"/><path d="M38 74c0-3 2-5 5-5h14c3 0 5 2 5 5" fill="none" stroke="#e9b9c3" stroke-width="1.6"/><circle cx="45" cy="82" r="1.6" fill="#fff" opacity=".7"/><circle cx="55" cy="82" r="1.6" fill="#fff" opacity=".7"/>',
}

function heroMascot(kind, cx, feetY, scale, accessories = []) {
  const local = MASCOT[kind] || MASCOT.cat
  const acc = accessories.map((key) => MASCOT_ACC[key] || '').join('')
  const x = cx - 50 * scale
  const y = feetY - 92 * scale
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">${local}${acc}</g>`
}

const HERO_ART = {
  kitchen: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#ffe6ec"/>
    <circle cx="26" cy="28" r="2.5" fill="#fff" opacity=".5"/>
    <circle cx="330" cy="90" r="3" fill="#fff" opacity=".4"/>
    <circle cx="210" cy="16" r="2" fill="#fff" opacity=".5"/>
    <rect x="30" y="22" width="176" height="112" rx="18" fill="#fff7f2" stroke="#f3d3da" stroke-width="3"/>
    <rect x="42" y="34" width="152" height="88" rx="12" fill="#e2f2f8"/>
    <circle cx="166" cy="62" r="15" fill="#ffe3a3"/>
    <path d="M42 100c18-16 34-8 50-2 16 6 34 4 50-6 14-8 32-6 52 2v28H42z" fill="#d3eddc"/>
    <path d="M118 34v88M42 78h152" stroke="#fff7f2" stroke-width="5"/>
    <path d="M56 46c6-6 16-6 22 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M236 0v26" stroke="#d9a97f" stroke-width="3"/>
    <path d="M222 26h28l8 14h-44z" fill="#f3c489" stroke="#e8b98f" stroke-width="2"/>
    <rect x="246" y="58" width="92" height="7" rx="3" fill="#e6bfa0"/>
    <rect x="254" y="34" width="18" height="24" rx="4" fill="#fffdf8" stroke="#e6cdb9" stroke-width="2"/>
    <rect x="256" y="32" width="14" height="5" rx="2" fill="#e58c9a"/>
    <rect x="280" y="38" width="16" height="20" rx="4" fill="#fbe3e7" stroke="#e6cdb9" stroke-width="2"/>
    <rect x="282" y="36" width="12" height="5" rx="2" fill="#9fdcc9"/>
    <rect x="304" y="36" width="18" height="22" rx="4" fill="#fffdf8" stroke="#e6cdb9" stroke-width="2"/>
    <rect x="306" y="34" width="14" height="5" rx="2" fill="#f3c489"/>
    <rect x="0" y="150" width="360" height="80" fill="#f8ddc2"/>
    <rect x="0" y="150" width="360" height="8" fill="#f0c9a6"/>
    <rect x="0" y="194" width="360" height="36" fill="#efc9a8"/>
    <path d="M0 194h360" stroke="#e2b58f" stroke-width="2"/>
    <circle cx="180" cy="212" r="3" fill="#d9a97f"/>
    <path d="M62 150h58a29 29 0 0 1-58 0z" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M70 150c0-8 6-14 21-14s21 6 21 14z" fill="#fff" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M84 121c-3-4 3-6 0-10M108 121c-3-4 3-6 0-10" stroke="#f0c4cd" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M148 150h28l-3 20h-22z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="2"/>
    <path d="M176 156c7 0 7 9 0 9" stroke="#e9b9c3" stroke-width="2.4" fill="none"/>
    <path d="M148 156h28" stroke="#fff" stroke-width="2" opacity=".5"/>
    <rect x="196" y="148" width="44" height="8" rx="4" fill="#e8b98f"/>
    <circle cx="208" cy="146" r="4" fill="#8fbf96"/>
    <circle cx="218" cy="145" r="3.4" fill="#f0a35c"/>
    <path d="M226 146l4-3" stroke="#8fbf96" stroke-width="2" stroke-linecap="round"/>
    ${heroMascot("cat", 276, 152, 0.95, ["chef", "apron"])}
    <path d="M322 150h24l-3 20h-18z" fill="#e8a58f" stroke="#d9947f" stroke-width="2"/>
    <g fill="#8fbf96">
      <ellipse cx="326" cy="140" rx="6" ry="12" transform="rotate(-25 326 140)"/>
      <ellipse cx="338" cy="136" rx="6" ry="14"/>
      <ellipse cx="348" cy="142" rx="5" ry="10" transform="rotate(20 348 142)"/>
    </g>
  </svg>`,
  picnic: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#e6f3f8"/>
    <circle cx="252" cy="32" r="18" fill="#ffe3a3"/>
    <g fill="#fff" opacity=".9">
      <ellipse cx="58" cy="44" rx="22" ry="10"/>
      <ellipse cx="76" cy="40" rx="14" ry="8"/>
      <ellipse cx="214" cy="28" rx="16" ry="8" opacity=".7"/>
    </g>
    <path d="M0 118c40-30 90-20 130-6 40 14 90 12 130-4 40-16 80-10 100 2v120H0z" fill="#cfe9d6"/>
    <path d="M0 150c50-20 90-10 130 2 50 14 100 8 140-4 40-12 70-8 90 0v82H0z" fill="#bfe1c8"/>
    <rect x="36" y="150" width="288" height="72" rx="18" fill="#fbe3e7"/>
    <g stroke="#f4c2ca" stroke-width="2" opacity=".75">
      <path d="M84 150v72M132 150v72M180 150v72M228 150v72M276 150v72"/>
      <path d="M36 174h288M36 198h288"/>
    </g>
    <rect x="36" y="150" width="288" height="72" rx="18" fill="none" stroke="#f0c3cc" stroke-width="2"/>
    <path d="M62 150h74l-6 30H68z" fill="#d9946a" stroke="#b97a52" stroke-width="2"/>
    <path d="M70 150c0-14 8-22 24-22s24 8 24 22" fill="none" stroke="#b97a52" stroke-width="3"/>
    <path d="M62 162h74" stroke="#c98a5f" stroke-width="2"/>
    <path d="M92 130l6-16 10 14z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/>
    <ellipse cx="222" cy="188" rx="42" ry="13" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M206 182l10-12 10 12z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="1.5"/>
    <path d="M224 184l10-12 10 12z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="1.5"/>
    <path d="M282 174h20l-2 16h-16z" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M302 178c5 0 5 7 0 7" fill="none" stroke="#e9d3bf" stroke-width="2"/>
    ${heroMascot("tabby", 174, 192, 0.9, ["straw"])}
    <g fill="#f7c5cc"><circle cx="52" cy="208" r="3"/><circle cx="338" cy="200" r="3"/><circle cx="304" cy="214" r="2.4"/></g>
    <g fill="#ffe08a"><circle cx="52" cy="208" r="1.1"/><circle cx="338" cy="200" r="1.1"/><circle cx="304" cy="214" r="1"/></g>
  </svg>`,
  night: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="nightLampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffe3a3" stop-opacity=".38"/>
        <stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="360" height="230" fill="#544a6b"/>
    <rect x="30" y="22" width="170" height="112" rx="18" fill="#3c3555" stroke="#6b5a7f" stroke-width="3"/>
    <rect x="42" y="34" width="146" height="88" rx="12" fill="#2f2a44"/>
    <circle cx="150" cy="62" r="14" fill="#ffe3a3"/>
    <circle cx="158" cy="56" r="13" fill="#2f2a44"/>
    <g fill="#fff">
      <circle cx="70" cy="52" r="1.5"/><circle cx="90" cy="44" r="1.2"/><circle cx="110" cy="60" r="1.6"/>
      <circle cx="80" cy="82" r="1.2"/><circle cx="126" cy="92" r="1.4"/><circle cx="164" cy="88" r="1.1"/>
    </g>
    <path d="M118 34v88M42 78h146" stroke="#3c3555" stroke-width="5"/>
    <path d="M250 0v20" stroke="#8a7590" stroke-width="3"/>
    <path d="M234 20h32l8 16h-48z" fill="#f3c489" stroke="#d9a97f" stroke-width="2"/>
    <ellipse cx="250" cy="112" rx="52" ry="46" fill="url(#nightLampGlow)"/>
    <rect x="0" y="150" width="360" height="80" fill="#6b5a72"/>
    <rect x="0" y="150" width="360" height="8" fill="#7d6a85"/>
    <rect x="0" y="196" width="360" height="34" fill="#5f4f68"/>
    <circle cx="180" cy="213" r="3" fill="#8a7590"/>
    <path d="M90 150h30l-3 24H93z" fill="#f7c5cc" stroke="#d9a9b5" stroke-width="2"/>
    <path d="M120 156c8 0 8 10 0 10" fill="none" stroke="#d9a9b5" stroke-width="2"/>
    <path d="M98 150c-2-3 2-4 0-7M110 150c-2-3 2-4 0-7" stroke="#e9d3bf" stroke-width="2" opacity=".7" fill="none" stroke-linecap="round"/>
    <ellipse cx="182" cy="178" rx="26" ry="8" fill="#8a7590" opacity=".45"/>
    <circle cx="182" cy="170" r="10" fill="#e8b86d" stroke="#c98a4b" stroke-width="2"/>
    <circle cx="179" cy="167" r="1" fill="#5b444b"/><circle cx="186" cy="170" r="1" fill="#5b444b"/><circle cx="182" cy="174" r="1" fill="#5b444b"/>
    ${heroMascot("bear", 262, 152, 0.8, ["scarf"])}
    <g fill="#ffe3a3" opacity=".85"><circle cx="330" cy="40" r="2"/><circle cx="300" cy="70" r="1.5"/><circle cx="340" cy="112" r="2"/></g>
  </svg>`,
  bakery: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#fff1f3"/>
    <g stroke="#fbe3e7" stroke-width="10" opacity=".5"><path d="M0 34h360M0 78h360M0 122h360"/></g>
    <rect x="24" y="52" width="206" height="8" rx="4" fill="#e6bfa0"/>
    <path d="M40 52c0-10 5-16 12-16s12 6 12 16z" fill="#f0c27a" stroke="#d9b07a" stroke-width="2"/>
    <path d="M78 52c0-8 4-13 10-13s10 5 10 13z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/>
    <path d="M108 44c6-8 14-8 18 0 4 6 0 8-9 8s-13-2-9-8z" fill="#e8b86d" stroke="#c98a4b" stroke-width="2"/>
    <path d="M150 52c0-7 4-11 9-11s9 4 9 11z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/>
    <rect x="24" y="96" width="206" height="8" rx="4" fill="#e6bfa0"/>
    <path d="M46 96v-12h26v12z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="2"/>
    <circle cx="59" cy="80" r="3" fill="#e5533d"/>
    <path d="M92 96v-14h24v14z" fill="#fff6ee" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M92 88h24" stroke="#f3cf9a" stroke-width="3"/>
    <path d="M140 96l10-16 10 16z" fill="#f3cf9a" stroke="#d9b07a" stroke-width="2"/>
    <path d="M300 0v18" stroke="#d9a97f" stroke-width="3"/>
    <path d="M286 18h28l7 14h-42z" fill="#f3c489" stroke="#e8b98f" stroke-width="2"/>
    <rect x="0" y="150" width="360" height="80" fill="#f8ddc2"/>
    <rect x="0" y="150" width="360" height="8" fill="#f0c9a6"/>
    <rect x="0" y="196" width="360" height="34" fill="#efc9a8"/>
    <path d="M0 196h360" stroke="#e2b58f" stroke-width="2"/>
    <rect x="36" y="112" width="132" height="38" rx="10" fill="#fffdf8" opacity=".6" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M52 150v-16h24v16z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="1.6"/>
    <path d="M92 150v-20h26v20z" fill="#fbe7c9" stroke="#d9b07a" stroke-width="1.6"/>
    ${heroMascot("rice", 268, 171, 0.9, ["chef"])}
  </svg>`,
  rainy: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#e7edf3"/>
    <rect x="26" y="18" width="196" height="122" rx="18" fill="#fff7f2" stroke="#d6e0ea" stroke-width="3"/>
    <rect x="38" y="30" width="172" height="98" rx="12" fill="#a9bfd3"/>
    <path d="M38 88c16-10 32-6 48 2 16 8 32 6 48-2 16-8 32-6 48 2v38H38z" fill="#bfd3e2"/>
    <g stroke="#e8f1f7" stroke-width="2" stroke-linecap="round" opacity=".9">
      <path d="M60 36v22M80 46v18M100 34v24M120 50v18M140 38v22M160 48v18M180 36v22M196 52v16"/>
    </g>
    <path d="M124 30v98M38 79h172" stroke="#fff7f2" stroke-width="5"/>
    <path d="M52 42c6-5 14-5 20 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
    <rect x="18" y="140" width="212" height="8" rx="4" fill="#f0e3d6"/>
    ${heroMascot("bear", 98, 140, 0.78, ["scarf"])}
    <rect x="0" y="150" width="360" height="80" fill="#f8ddc2"/>
    <rect x="0" y="150" width="360" height="8" fill="#f0c9a6"/>
    <rect x="0" y="196" width="360" height="34" fill="#efc9a8"/>
    <path d="M0 196h360" stroke="#e2b58f" stroke-width="2"/>
    <path d="M290 0v20" stroke="#d9a97f" stroke-width="3"/>
    <path d="M276 20h28l7 14h-42z" fill="#f3c489" stroke="#e8b98f" stroke-width="2"/>
    <path d="M196 150h28l-3 22h-22z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="2"/>
    <path d="M224 156c7 0 7 9 0 9" fill="none" stroke="#e9b9c3" stroke-width="2.2"/>
    <path d="M204 150c-2-3 2-4 0-7M216 150c-2-3 2-4 0-7" stroke="#f0d3c0" stroke-width="2" opacity=".8" fill="none" stroke-linecap="round"/>
    <path d="M300 150h22l-3 18h-16z" fill="#e8a58f" stroke="#d9947f" stroke-width="2"/>
    <g fill="#8fbf96">
      <ellipse cx="304" cy="140" rx="5" ry="10" transform="rotate(-20 304 140)"/>
      <ellipse cx="314" cy="136" rx="5" ry="12"/>
      <ellipse cx="323" cy="142" rx="4" ry="9" transform="rotate(20 323 142)"/>
    </g>
  </svg>`,
  sakura: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#fff0f4"/>
    <circle cx="300" cy="38" r="18" fill="#ffe3a3"/>
    <g fill="#fff" opacity=".85">
      <ellipse cx="210" cy="34" rx="16" ry="8"/>
      <ellipse cx="70" cy="100" rx="14" ry="7"/>
    </g>
    <path d="M0 168c40-24 90-16 130-4 50 14 100 10 140-2 40-12 70-6 90 2v66H0z" fill="#d3eddc"/>
    <path d="M0 190c50-12 90-8 130 0 50 10 100 6 140-2 40-8 70-4 90 0v42H0z" fill="#c3e5ce"/>
    <path d="M58 190c2-30 2-60 0-90" stroke="#a9784f" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M58 120c-14-4-24-14-28-26M58 132c16-8 26-20 28-34" stroke="#a9784f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g fill="#ffc9d6" stroke="#f7a8b8" stroke-width="1.5">
      <circle cx="40" cy="60" r="18"/><circle cx="70" cy="46" r="20"/><circle cx="96" cy="62" r="16"/>
      <circle cx="30" cy="86" r="14"/><circle cx="62" cy="80" r="18"/><circle cx="100" cy="90" r="14"/>
      <circle cx="126" cy="74" r="12"/>
    </g>
    <g fill="#fde3ea"><circle cx="56" cy="58" r="5"/><circle cx="80" cy="48" r="4"/><circle cx="64" cy="78" r="4"/></g>
    <g fill="#ffc9d6" opacity=".9">
      <ellipse cx="150" cy="60" rx="4" ry="2.5" transform="rotate(30 150 60)"/>
      <ellipse cx="180" cy="90" rx="3" ry="2"/>
      <ellipse cx="210" cy="50" rx="4" ry="2.5" transform="rotate(-20 210 50)"/>
      <ellipse cx="130" cy="110" rx="3" ry="2"/>
    </g>
    <rect x="150" y="170" width="190" height="52" rx="16" fill="#fbe3e7"/>
    <g stroke="#f4c2ca" stroke-width="2" opacity=".7">
      <path d="M198 170v52M246 170v52M294 170v52M150 190h190M150 210h190"/>
    </g>
    <rect x="150" y="170" width="190" height="52" rx="16" fill="none" stroke="#f0c3cc" stroke-width="2"/>
    <rect x="170" y="188" width="46" height="26" rx="6" fill="#e8b98f" stroke="#c98a5f" stroke-width="2"/>
    <path d="M170 200h46" stroke="#c98a5f" stroke-width="1.6"/>
    <circle cx="184" cy="195" r="5" fill="#f7c5cc"/><circle cx="196" cy="195" r="5" fill="#8fbf96"/>
    ${heroMascot("rice", 260, 192, 0.95, ["flower"])}
  </svg>`,
  beach: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#d9f0f8"/>
    <circle cx="248" cy="34" r="18" fill="#ffe3a3"/>
    <g fill="#fff" opacity=".9">
      <ellipse cx="60" cy="42" rx="20" ry="9"/><ellipse cx="78" cy="38" rx="12" ry="7"/>
      <ellipse cx="210" cy="30" rx="14" ry="7" opacity=".8"/>
    </g>
    <rect x="0" y="112" width="360" height="62" fill="#a5d8e8"/>
    <g stroke="#c6e8f2" stroke-width="2" fill="none" opacity=".9">
      <path d="M20 130c20-6 40-6 60 0M140 140c20-6 40-6 60 0M260 126c20-6 40-6 60 0"/>
    </g>
    <path d="M0 170h360v60H0z" fill="#f7e2c2"/>
    <path d="M92 170v-46" stroke="#d9a97f" stroke-width="4"/>
    <path d="M56 124c2-18 18-30 36-30s34 12 36 30z" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="2"/>
    <path d="M92 94v30M74 100l8 20M110 100l-8 20" stroke="#fff6ee" stroke-width="2" fill="none" opacity=".8"/>
    <circle cx="190" cy="196" r="14" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M190 182a14 14 0 0 1 0 28M176 196a14 14 0 0 1 28 0" stroke="#f7c5cc" stroke-width="2" fill="none"/>
    ${heroMascot("cat", 264, 190, 0.92, ["straw"])}
    <path d="M286 184a12 12 0 0 1 24 0z" fill="#e5533d" stroke="#b85a5a" stroke-width="2"/>
    <path d="M290 184a8 8 0 0 1 16 0" fill="#f7c5cc" opacity=".7"/>
    <circle cx="298" cy="179" r=".9" fill="#5b444b"/><circle cx="305" cy="180" r=".9" fill="#5b444b"/>
    <g fill="#f3c489" stroke="#d9a97f" stroke-width="1.5"><path d="M326 208l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z"/></g>
  </svg>`,
  cafe: () => `<svg class="hero-art" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="230" fill="#fdf0e6"/>
    <g stroke="#fbe6d8" stroke-width="12" opacity=".5"><path d="M0 40h360M0 90h360"/></g>
    <rect x="26" y="30" width="120" height="76" rx="10" fill="#4f3b42"/>
    <path d="M44 50h80M44 64h60M44 78h70M44 92h40" stroke="#fdf6ee" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M86 16v14" stroke="#d9a97f" stroke-width="3"/>
    <rect x="180" y="60" width="150" height="7" rx="3" fill="#e6bfa0"/>
    <g fill="#fffdf8" stroke="#e6cdb9" stroke-width="2">
      <rect x="192" y="42" width="14" height="18" rx="3"/>
      <rect x="214" y="44" width="12" height="16" rx="3"/>
      <rect x="236" y="42" width="14" height="18" rx="3"/>
    </g>
    <g fill="#f7c5cc">
      <rect x="194" y="40" width="10" height="4" rx="2"/>
      <rect x="216" y="42" width="8" height="4" rx="2"/>
      <rect x="238" y="40" width="10" height="4" rx="2"/>
    </g>
    <path d="M236 0v18" stroke="#d9a97f" stroke-width="3"/>
    <path d="M222 18h28l7 14h-42z" fill="#f3c489" stroke="#e8b98f" stroke-width="2"/>
    <rect x="0" y="150" width="360" height="80" fill="#e8c4a2"/>
    <rect x="0" y="150" width="360" height="8" fill="#d9b190"/>
    <rect x="0" y="196" width="360" height="34" fill="#d9b190"/>
    <path d="M0 196h360" stroke="#c99e7c" stroke-width="2"/>
    <rect x="56" y="118" width="64" height="32" rx="8" fill="#f7c5cc" stroke="#e9b9c3" stroke-width="2"/>
    <rect x="64" y="124" width="20" height="10" rx="3" fill="#fffdf8"/>
    <circle cx="100" cy="130" r="7" fill="#fffdf8" stroke="#e9b9c3" stroke-width="2"/>
    <path d="M88 150v-8" stroke="#c99e7c" stroke-width="3"/>
    <path d="M140 150h22l-2 16h-18z" fill="#fffdf8" stroke="#e9d3bf" stroke-width="2"/>
    <path d="M162 154c5 0 5 7 0 7" fill="none" stroke="#e9d3bf" stroke-width="2"/>
    ${heroMascot("tabby", 266, 150, 0.9, ["chef", "apron"])}
    <path d="M160 16c-6 8-6 16 0 22M170 16c6 8 6 16 0 22" stroke="#8fbf96" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M158 38h16l-2 10h-12z" fill="#e8a58f" stroke="#d9947f" stroke-width="2"/>
  </svg>`,
  cafeLine: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-ink/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  yidian: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-yidian/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  minis: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-minis/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  starpet: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-starpet/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  breadbunny: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-breadbunny/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  guapu: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-guapu/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  liangpi: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-liangpi/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  nimi: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-nimi/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  poowell: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-poowell/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  oink: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-oink/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  kibao: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-kibao/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
  petever: () =>
    `<img class="hero-art theme-photo" src="./assets/theme-petever/hero.webp" alt="" aria-hidden="true" draggable="false" />`,
}

function homeHeroArt() {
  const key = HERO_ART[state.heroStyle] ? state.heroStyle : 'kitchen'
  return HERO_ART[key]()
}

function currentHeroName() {
  const found = HERO_STYLES.find((item) => item.key === state.heroStyle)
  return found ? found.name : HERO_STYLES[0].name
}

function currentTheme() {
  return THEMES.find((item) => item.key === state.theme) || THEMES[0]
}

function applyTheme() {
  const theme = currentTheme()
  document.body.dataset.theme = theme.key
  const softIconThemes = new Set([
    'ink',
    'yidian',
    'minis',
    'starpet',
    'breadbunny',
    'guapu',
    'liangpi',
    'nimi',
    'poowell',
    'oink',
    'kibao',
    'petever',
  ])
  document.body.classList.toggle('soft-icons', softIconThemes.has(theme.key))
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme.themeColor)
}

function openThemePicker() {
  const current = state.theme
  const cards = THEMES.map(
    (theme) => `<button class="theme-pick ${theme.key === current ? 'active' : ''}" data-action="theme-select" data-theme="${theme.key}">
      <span class="theme-pick-art" style="background:${theme.preview}">${HERO_ART[theme.hero]()}</span>
      <span class="theme-pick-name">${theme.name}${theme.key === current ? ' · 当前' : ''}</span>
      <span class="theme-pick-desc">${theme.desc}</span>
    </button>`,
  ).join('')
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">更换主题</h2><p class="sheet-sub">主题会同时更换首页插图和整体背景</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="theme-pick-grid">${cards}</div>
    </div>
  `)
}

async function selectTheme(key) {
  const theme = THEMES.find((item) => item.key === key)
  if (!theme) return
  state.theme = theme.key
  state.heroStyle = theme.hero
  await kvSet('theme', theme.key)
  await kvSet('heroStyle', theme.hero)
  applyTheme()
  closeSheet()
  render()
  toast(`已换成「${theme.name}」主题`)
}

function openHeroPicker() {
  const current = state.heroStyle
  const cards = HERO_STYLES.map(
    (style) => `<button class="hero-pick ${style.key === current ? 'active' : ''}" data-action="hero-select" data-style="${style.key}">
      <span class="hero-pick-art">${HERO_ART[style.key]()}</span>
      <span class="hero-pick-name">${style.name}${style.key === current ? ' · 当前' : ''}</span>
    </button>`,
  ).join('')
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">首页插图</h2><p class="sheet-sub">点一张就换，随时可以再回来选</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="hero-pick-grid">${cards}</div>
    </div>
  `)
}


const FOOD_ART = {
  egg: '<path d="M13 34c-2-7 2-13 8-15 4-1 6 0 9-1 4-4 11-4 14 0 5 0 9 4 9 9 0 6-4 10-9 11-2 5-7 8-12 7-6-1-9-5-10-9-4 0-7-1-9-2z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="32" r="10" fill="#f7c948" stroke="#2b2320" stroke-width="2.2"/><circle cx="28.6" cy="30.6" r="1.4" fill="#2b2320"/><circle cx="35.4" cy="30.6" r="1.4" fill="#2b2320"/><path d="M30 34.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.6" cy="34" r="2" fill="#f39aa8" opacity=".75"/><circle cx="38.4" cy="34" r="2" fill="#f39aa8" opacity=".75"/>',
  rice: '<path d="M18 34c0-7 6-12 14-12s14 5 14 12z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.2"/><g stroke="#e3d2bd" stroke-width="1" fill="none" stroke-linecap="round"><path d="M24 29c1-1 2-1 3 0"/><path d="M29 26c1-1 2-1 3 0"/><path d="M35 27c1-1 2-1 3 0"/><path d="M30 31c1-1 2-1 3 0"/><path d="M37 30c1-1 2-1 3 0"/></g><path d="M13 34h38l-3 12c-.8 3.5-4 6-8 6H24c-4 0-7.2-2.5-8-6z" fill="#f3d9b1" stroke="#2b2320" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 40h34" stroke="#e58c9a" stroke-width="2" opacity=".85"/><g fill="#2b2320" opacity=".55"><circle cx="26" cy="28" r=".8"/><circle cx="32" cy="26" r=".8"/><circle cx="38" cy="28" r=".8"/></g><circle cx="28" cy="44" r="1.4" fill="#2b2320"/><circle cx="36" cy="44" r="1.4" fill="#2b2320"/><path d="M30 46.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.4" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/><circle cx="38.6" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/>',
  noodles: '<path d="M17 33c2-7 7-10 15-10s13 3 15 10" fill="#f3c968" stroke="#2b2320" stroke-width="2.2" stroke-linejoin="round"/><g stroke="#d9a24a" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M21 29c4-3 8-4 11-4s7 1 11 4"/><path d="M23 32c4-1 7-1 9-1s5 0 9 1"/><path d="M24 26c3-1 6-1 8 0s5 1 8 0"/></g><path d="M13 34h38l-3 12c-.8 3.5-4 6-8 6H24c-4 0-7.2-2.5-8-6z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 24l3 2M40 24l-3 2" stroke="#7fa877" stroke-width="2.2" stroke-linecap="round"/><circle cx="28" cy="44" r="1.4" fill="#2b2320"/><circle cx="36" cy="44" r="1.4" fill="#2b2320"/><path d="M30 46.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.4" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/><circle cx="38.6" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/>',
  meat: '<path d="M39 12c8-4 14 3 12 10-2 6-7 8-11 11l-7 7-9-9 7-7c3-4 4-9 8-12z" fill="#d98b5f" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 48l9-9" stroke="#2b2320" stroke-width="10" stroke-linecap="round"/><path d="M18 48l9-9" stroke="#fffdf6" stroke-width="6" stroke-linecap="round"/><circle cx="35" cy="23" r="1.4" fill="#2b2320"/><circle cx="41" cy="23" r="1.4" fill="#2b2320"/><path d="M36.5 27c1.2 1.1 2.8 1.1 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="32.5" cy="26.5" r="1.8" fill="#f39aa8" opacity=".7"/><circle cx="44" cy="26.5" r="1.8" fill="#f39aa8" opacity=".7"/>',
  veg: '<g fill="#7fbf5f" stroke="#2b2320" stroke-width="2.2"><circle cx="24" cy="26" r="7"/><circle cx="32" cy="21" r="8"/><circle cx="41" cy="26" r="7"/><circle cx="33" cy="30" r="7"/></g><path d="M32 34v12" stroke="#2b2320" stroke-width="9" stroke-linecap="round"/><path d="M32 34v12" stroke="#cfe6a8" stroke-width="5.5" stroke-linecap="round"/><circle cx="29" cy="27" r="1.3" fill="#2b2320"/><circle cx="35" cy="27" r="1.3" fill="#2b2320"/><path d="M30.5 30c1 1 2 1 3 0" stroke="#2b2320" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="26.5" cy="29" r="1.6" fill="#f39aa8" opacity=".7"/><circle cx="37.5" cy="29" r="1.6" fill="#f39aa8" opacity=".7"/>',
  soup: '<ellipse cx="32" cy="34" rx="18" ry="4" fill="#f2b06a" stroke="#2b2320" stroke-width="2.2"/><path d="M13 34h38l-3 12c-.8 3.5-4 6-8 6H24c-4 0-7.2-2.5-8-6z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.2" stroke-linejoin="round"/><circle cx="26" cy="32.5" r="1.8" fill="#e5533d"/><circle cx="38" cy="32" r="1.6" fill="#7fbf5f"/><circle cx="33" cy="34.5" r="1.4" fill="#f7c948"/><circle cx="28" cy="44" r="1.4" fill="#2b2320"/><circle cx="36" cy="44" r="1.4" fill="#2b2320"/><path d="M30 46.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.4" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/><circle cx="38.6" cy="46.6" r="1.9" fill="#f39aa8" opacity=".75"/>',
  drink: '<path d="M20 16h24l-3 30H23z" fill="#e5533d" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 16h30v5H17z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 15l4-9" stroke="#2b2320" stroke-width="4.4" stroke-linecap="round"/><path d="M38 15l4-9" stroke="#fffdf6" stroke-width="2" stroke-linecap="round"/><path d="M22 35h20" stroke="#fffdf6" stroke-width="6"/><circle cx="28" cy="42" r="1.4" fill="#2b2320"/><circle cx="36" cy="42" r="1.4" fill="#2b2320"/><path d="M30 44.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.4" cy="44.6" r="1.9" fill="#f39aa8" opacity=".75"/><circle cx="38.6" cy="44.6" r="1.9" fill="#f39aa8" opacity=".75"/>',
  fruit: '<path d="M32 20c-3-4-12-4-14 4-2 9 6 21 12 21 5 0 8-4 11-10 3-5 1-13-9-15z" fill="#e5533d" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 21c0-5 2-7 6-8" stroke="#8a5a3b" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M37 14c4-2 7 0 7 0s-2 4-7 3z" fill="#7fbf5f" stroke="#2b2320" stroke-width="1.6" stroke-linejoin="round"/><circle cx="28" cy="33" r="1.4" fill="#2b2320"/><circle cx="36" cy="33" r="1.4" fill="#2b2320"/><path d="M30 36c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="24.6" cy="36" r="1.9" fill="#f39aa8" opacity=".7"/><circle cx="39.4" cy="36" r="1.9" fill="#f39aa8" opacity=".7"/>',
  bread: '<path d="M14 26c0-6 5-10 11-10h14c6 0 11 4 11 10v20H14z" fill="#f0c27a" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 29h22v13H21z" fill="#fbe7c9" stroke="#2b2320" stroke-width="1.6" stroke-linejoin="round"/><circle cx="28" cy="35" r="1.4" fill="#2b2320"/><circle cx="36" cy="35" r="1.4" fill="#2b2320"/><path d="M30 37.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b2320" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="25.4" cy="37.6" r="1.9" fill="#f39aa8" opacity=".7"/><circle cx="38.6" cy="37.6" r="1.9" fill="#f39aa8" opacity=".7"/>',
  cake: '<path d="M14 44l18-26 18 26z" fill="#f6c1cb" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 38h22" stroke="#fff6ee" stroke-width="5" stroke-linecap="round"/><path d="M26 30h12" stroke="#fff6ee" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="14" r="3.2" fill="#e5533d" stroke="#2b2320" stroke-width="1.4"/><circle cx="28.5" cy="36" r="1.3" fill="#2b2320"/><circle cx="35.5" cy="36" r="1.3" fill="#2b2320"/><path d="M30.5 38.4c1 1 2 1 3 0" stroke="#2b2320" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="26" cy="38" r="1.6" fill="#f39aa8" opacity=".7"/><circle cx="38" cy="38" r="1.6" fill="#f39aa8" opacity=".7"/>',
  plate: '<path d="M32 10c4 0 6 2 8 6l9 22c1 3-1 6-4 6H19c-3 0-5-3-4-6l9-22c2-4 4-6 8-6z" fill="#fffdf6" stroke="#2b2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M25 33h14v10H25z" fill="#2f3a33" stroke="#2b2320" stroke-width="1.4"/><circle cx="28" cy="27" r="1.3" fill="#2b2320"/><circle cx="36" cy="27" r="1.3" fill="#2b2320"/><path d="M30 29.4c1 1 2 1 3 0" stroke="#2b2320" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="25" cy="29" r="1.6" fill="#f39aa8" opacity=".7"/><circle cx="39" cy="29" r="1.6" fill="#f39aa8" opacity=".7"/>',
}

const FOOD_ICON_RULES = [
  [/排骨/, 'ribs'],
  [/鸡翅/, 'wings'],
  [/鸡排|炸鸡|盐酥鸡|唐扬/, 'fried-chicken'],
  [/牛排|牛扒|惠灵顿/, 'wellington'],
  [/鱼|海鲜|虾/, 'whole-fish'],
  [/豆腐/, 'tofu'],
  [/西兰花|蔬菜|白菜|青菜|菠菜|生菜|菜心|油麦菜|芦笋|黄瓜|番茄|西红柿/, 'roasted-veg'],
  [/粉丝|煲/, 'glass-noodles'],
  [/炒面|拌面|拉面|意面|米线|米粉|面条|面/, 'fried-noodles'],
  [/汤|糖水|甜汤|羹|粥/, 'sweet-soup'],
  [/蛋挞/, 'egg-tart'],
  [/提拉米苏/, 'tiramisu'],
  [/帕夫洛娃| Pavlova/i, 'pavlova'],
  [/芝士蛋糕|奶酪蛋糕|蛋糕|慕斯|芝士|奶酪/, 'cheesecake'],
  [/三明治|吐司|面包|汉堡|贝果|法棍|欧包/, 'fruit-sandwich'],
  [/流沙|包子|烧卖|蒸饺|饺子|小笼|烧麦/, 'siu-mai'],
  [/蛋卷/, 'egg-roll'],
  [/煎饼|蛋饼|华夫|松饼|pancake/i, 'pancake'],
  [/焗饭|焗|烤皿/, 'baked-rice'],
  [/奶茶|果茶|柠檬茶|茶饮/, 'fruit-tea'],
  [/拿铁|咖啡|美式|卡布|玛奇朵/, 'latte'],
  [/豆浆|米浆|豆奶/, 'soy-milk'],
  [/牛奶|纯奶|鲜奶|奶昔/, 'soy-milk'],
  [/酸奶|水果碗|沙拉|果碗/, 'yogurt-bowl'],
  [/布丁/, 'pudding'],
  [/西米|甜品|糖水捞/, 'sago'],
  [/泡芙/, 'puff'],
  [/千层|披萨|意面/, 'lasagna'],
  [/鸡胸|鸡肉|烤肉|肉排|烤鸡|叉烧/, 'grilled-meat'],
]

const FOOD_ART_SIMPLE = {
  egg: '<path d="M12 35c0-10 9-18 20-18s20 8 20 18c0 7-9 12-20 12S12 42 12 35z" fill="#fffdf6" stroke="#c9a786" stroke-width="2.2"/><circle cx="33" cy="33" r="9" fill="#f7c948" stroke="#c9a786" stroke-width="2"/><circle cx="30" cy="30" r="2.4" fill="#fff4c8" opacity=".8"/><path d="M16 38c4 4 9 6 16 6" stroke="#ead9c4" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  rice: '<path d="M18 30c0-7 6-12 14-12s14 5 14 12z" fill="#fffdf6" stroke="#c9a786" stroke-width="2.1"/><g stroke="#e3d2bd" stroke-width="1" fill="none" stroke-linecap="round"><path d="M24 26c1-1 2-1 3 0"/><path d="M29 23c1-1 2-1 3 0"/><path d="M35 24c1-1 2-1 3 0"/><path d="M30 28c1-1 2-1 3 0"/></g><path d="M13 30h38l-3 13c-.8 3.5-4 6-8 6H24c-4 0-7.2-2.5-8-6z" fill="#f3d9b1" stroke="#c9a786" stroke-width="2.1" stroke-linejoin="round"/><path d="M15 37h34" stroke="#e58c9a" stroke-width="2" opacity=".8"/>',
  fruit: '<path d="M32 20c-3-4-12-4-14 4-2 9 6 21 12 21 5 0 8-4 11-10 3-5 1-13-9-15z" fill="#e5533d" stroke="#c9a786" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 21c0-5 2-7 6-8" stroke="#8a5a3b" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M37 14c4-2 7 0 7 0s-2 4-7 3z" fill="#7fbf5f" stroke="#c9a786" stroke-width="1.5" stroke-linejoin="round"/><path d="M25 28c-2 3-3 7-2 11" stroke="#ffd2c8" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>',
  plate: '<ellipse cx="32" cy="43" rx="23" ry="7" fill="#f3d9b1" stroke="#c9a786" stroke-width="2.1"/><path d="M18 39c0-9 6-16 14-16s14 7 14 16z" fill="#fffdf6" stroke="#c9a786" stroke-width="2.1"/><circle cx="27" cy="34" r="4" fill="#f7c948"/><circle cx="37" cy="33" r="4.5" fill="#7fbf5f"/><circle cx="33" cy="38" r="3" fill="#e5533d"/><path d="M22 41h20" stroke="#e58c9a" stroke-width="1.6" opacity=".7"/>',
}

function foodIconSrc(name) {
  const text = String(name || '')
  for (const [pattern, slug] of FOOD_ICON_RULES) {
    if (pattern.test(text)) return `./assets/food-icons/${slug}.png`
  }
  return ''
}

function foodArtType(name) {
  const text = String(name || '')
  if (/蛋/.test(text)) return 'egg'
  if (/面|粉|馄饨|饺|方便面/.test(text)) return 'noodles'
  if (/粥|汤|羹/.test(text)) return 'soup'
  if (/奶|咖啡|茶|饮|汁|可乐|汽水|拿铁|美式|摩卡|星冰乐|卡布奇诺/.test(text)) return 'drink'
  if (/蛋糕|甜|布丁|冰淇淋|雪糕|巧克力/.test(text)) return 'cake'
  if (/果|苹果|香蕉|橙|莓|葡萄|西瓜|梨|桃/.test(text)) return 'fruit'
  if (/面包|吐司|馒头|包子|花卷|饼|三明治|汉堡/.test(text)) return 'bread'
  if (/肉|鸡|牛|猪|羊|鱼|虾|排骨|培根|火腿|香肠/.test(text)) return 'meat'
  if (/菜|蔬|豆腐|菌|瓜|豆|茄|萝卜|西兰花/.test(text)) return 'veg'
  if (/饭|米/.test(text)) return 'rice'
  return 'plate'
}

function foodArtSVG(name) {
  const iconSrc = foodIconSrc(name)
  if (iconSrc) {
    return `<img class="food-art-img" src="${esc(iconSrc)}" alt="" aria-hidden="true" loading="lazy" />`
  }
  const type = foodArtType(name)
  return `<svg class="food-art-svg" viewBox="0 0 64 64" aria-hidden="true">${FOOD_ART_SIMPLE[type] || FOOD_ART[type] || FOOD_ART.plate}</svg>`
}

function summaryRecipeImage(item) {
  if (!item?.recipeId) return ''
  const recipe = state.recipes.find((entry) => String(entry.id) === String(item.recipeId))
  if (item.recipeVersionId) {
    const version = (recipe?.versions || []).find(
      (entry) => String(entry.id) === String(item.recipeVersionId),
    )
    if (version?.images?.[0]) return version.images[0]
  }
  return recipe?.image || ''
}

function summaryItemImage(item) {
  if (item.image) return item.image
  return summaryRecipeImage(item)
}

function summaryItemHasLegacyPhoto(item) {
  if (item.imageSticker) return false
  return Boolean(item.image || summaryRecipeImage(item))
}

function summaryItemCanRestore(item) {
  return Boolean(item.imageOriginal || item.imageSourceRecipe)
}

function summaryItemIsSticker(item) {
  return Boolean(item?.image && item.imageSticker)
}

function summarySticker(item) {
  const image = summaryItemImage(item)
  const cutout = summaryItemIsSticker(item)
  const kcal = Math.round((Number(item.kcal) || 0) * (Number(item.qty) || 1))
  return `<div class="summary-sticker">
    <div class="sticker-photo ${cutout ? 'cutout' : ''}" style="--tilt:${summaryTilt(item.id)}deg">
      ${
        image
          ? `<img src="${esc(image)}" alt="${esc(item.name)}" loading="lazy" />`
          : `<div class="sticker-art">${foodArtSVG(item.name)}</div>`
      }
      <button class="sticker-camera" data-action="summary-item-photo" data-id="${esc(item.id)}" aria-label="给${esc(item.name)}添加照片">${icon('camera')}</button>
    </div>
    <p class="sticker-name">${esc(item.name)}</p>
    <span class="sticker-kcal">${kcal} kcal</span>
  </div>`
}

function groupSummaryItems(items) {
  const groups = []
  const byImage = new Map()
  for (const item of items) {
    const image = summaryItemImage(item)
    if (image) {
      if (byImage.has(image)) {
        byImage.get(image).push(item)
        continue
      }
      const group = [item]
      byImage.set(image, group)
      groups.push(group)
    } else {
      groups.push([item])
    }
  }
  return groups
}

function summaryStickerGroup(items) {
  const lead = items[0]
  const image = summaryItemImage(lead)
  const cutout = summaryItemIsSticker(lead)
  const grouped = items.length > 1
  const caption = grouped
    ? `<span class="sticker-captions">${items
        .map(
          (item) => `<span class="sticker-line"><span class="sticker-line-name">${esc(item.name)}</span><span class="sticker-line-kcal">${summaryItemKcal(item)} kcal</span></span>`,
        )
        .join('')}</span>`
    : `<p class="sticker-name">${esc(lead.name)}</p><span class="sticker-kcal">${summaryItemKcal(lead)} kcal</span>`
  return `<div class="summary-sticker ${grouped ? 'grouped' : ''}">
    <div class="sticker-photo ${cutout ? 'cutout' : ''}" style="--tilt:${summaryTilt(lead.id)}deg">
      ${
        image
          ? `<img src="${esc(image)}" alt="${esc(lead.name)}" loading="lazy" />`
          : `<div class="sticker-art">${foodArtSVG(lead.name)}</div>`
      }
      <button class="sticker-camera" data-action="summary-item-photo" data-id="${esc(lead.id)}" data-group="${items.map((item) => esc(item.id)).join(',')}" aria-label="给${esc(lead.name)}添加照片">${icon('camera')}</button>
    </div>
    ${caption}
  </div>`
}

function pickSummaryItemPhoto(id, groupIds) {
  const item = state.day.meals.find((entry) => String(entry.id) === String(id))
  if (!item) return
  const group = Array.isArray(groupIds) ? groupIds.map(String) : [String(id)]
  openPhotoOptionsSheet(item, group)
}

function photoLibraryEntries() {
  return Array.isArray(state.photoLibrary) ? state.photoLibrary.filter((item) => item?.image) : []
}

async function rememberPhotoInLibrary({ name, image, imageOriginal, imageSticker }) {
  if (!image) return
  const list = photoLibraryEntries()
  const existing = list.find((item) => item.image === image)
  const entry = {
    id: existing?.id || uid(),
    name: String(name || '菜品照片').slice(0, 24),
    image,
    imageOriginal: imageOriginal || existing?.imageOriginal || image,
    imageSticker: Boolean(imageSticker),
    updatedAt: Date.now(),
  }
  const next = [entry, ...list.filter((item) => item.id !== entry.id && item.image !== image)].slice(0, 60)
  state.photoLibrary = next
  await kvSet('photoLibrary', next)
}

async function removePhotoFromLibrary(id) {
  const next = photoLibraryEntries().filter((item) => String(item.id) !== String(id))
  state.photoLibrary = next
  await kvSet('photoLibrary', next)
}

function openPhotoLibrarySheet(itemId, group) {
  const entries = photoLibraryEntries()
  const target = itemId ? String(itemId) : ''
  const groupValue = Array.isArray(group) && group.length ? group.map(String).join(',') : target
  const content = entries.length
    ? `<div class="photo-library-grid">${entries
        .map(
          (entry) => `<button class="photo-lib-item" data-action="photo-library-pick" data-library-id="${esc(entry.id)}" data-id="${esc(target)}" data-group="${esc(groupValue)}">
            <span class="photo-lib-thumb ${entry.imageSticker ? 'cutout' : 'photo'}"><img src="${esc(entry.image)}" alt="${esc(entry.name)}" loading="lazy" /></span>
            <span class="photo-lib-name">${esc(entry.name)}</span>
          </button>`,
        )
        .join('')}</div>`
    : `<div class="empty"><div class="empty-icon">${icon('image')}</div><h3>图库还是空的</h3><p>上传并保存菜品照片后，下次就能直接选</p></div>`
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">照片图库</h2><p class="sheet-sub">${entries.length} 张 · 点一张直接使用</p></div>
      <div class="sheet-head-actions">
        ${entries.length ? `<button class="mini-btn" data-action="photo-library-manage">管理</button>` : ''}
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
    </div>
    <div class="sheet-body">
      ${content}
      ${target ? `<button class="btn btn-ghost btn-block" style="margin-top:14px" data-action="photo-upload" data-id="${esc(target)}" data-group="${esc(groupValue)}">${icon('image')} 上传新照片</button>` : ''}
    </div>
  `)
}

function openPhotoLibraryManager() {
  const entries = photoLibraryEntries()
  const content = entries.length
    ? `<div class="photo-library-grid manager">${entries
        .map(
          (entry) => `<div class="photo-lib-item manage">
            <span class="photo-lib-thumb ${entry.imageSticker ? 'cutout' : 'photo'}"><img src="${esc(entry.image)}" alt="${esc(entry.name)}" loading="lazy" /></span>
            <span class="photo-lib-name">${esc(entry.name)}</span>
            <button class="photo-lib-edit" data-action="photo-library-edit" data-id="${esc(entry.id)}" aria-label="编辑${esc(entry.name)}">${icon('edit')} 编辑</button>
            <button class="photo-lib-del" data-action="photo-library-delete" data-id="${esc(entry.id)}" aria-label="删除${esc(entry.name)}">×</button>
          </div>`,
        )
        .join('')}</div>`
    : `<div class="empty"><div class="empty-icon">${icon('image')}</div><h3>图库还是空的</h3><p>上传并保存菜品照片后，就会出现在这里</p></div>`
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">管理照片图库</h2><p class="sheet-sub">${entries.length} 张 · 可以重新裁剪、涂抹或删除</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">${content}</div>
  `)
}

function openPhotoLibraryEntrySheet(id) {
  const entry = photoLibraryEntries().find((item) => String(item.id) === String(id))
  if (!entry) {
    openPhotoLibraryManager()
    return
  }
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">编辑图库照片</h2><p class="sheet-sub">${esc(entry.name)} · 修改只更新图库</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <img class="share-photo-preview ${entry.imageSticker ? 'sticker' : ''}" src="${esc(entry.image)}" alt="${esc(entry.name)}" />
      <button class="btn btn-soft btn-block" style="margin-top:14px" data-action="photo-library-entry-crop" data-id="${esc(entry.id)}">${icon('edit')} 手动裁剪 / 重新抠图</button>
      <button class="btn btn-soft btn-block" style="margin-top:8px" data-action="photo-library-entry-brush" data-id="${esc(entry.id)}">${icon('brush')} 手动涂抹修改</button>
      <button class="btn btn-danger btn-block" style="margin-top:8px" data-action="photo-library-entry-delete" data-id="${esc(entry.id)}">${icon('trash')} 删除这张图</button>
      <p class="tiny" style="margin:10px 0 0;text-align:center">修改图库不会影响已经用在记录里的照片。</p>
    </div>
  `)
}

async function startLibraryCrop(id) {
  const entry = photoLibraryEntries().find((item) => String(item.id) === String(id))
  const source = entry?.imageOriginal || entry?.image
  if (!entry || !source) return
  openCropTool(source, {
    target: 'sticker',
    onConfirm: async (cropped) => {
      openSheet(`
        <div class="sheet-head">
          <div><h2 class="sheet-title">重新抠图</h2><p class="sheet-sub">正在按裁剪后的范围识别菜品</p></div>
          <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
        </div>
        <div class="sheet-body"><div class="loading">正在识别菜品…</div></div>
      `)
      const sticker = await makeFoodSticker(cropped)
      if (sticker.ok) {
        entry.image = sticker.dataUrl
        entry.imageOriginal = cropped
        entry.imageSticker = true
      } else {
        entry.image = cropped
        entry.imageOriginal = cropped
        entry.imageSticker = false
      }
      entry.updatedAt = Date.now()
      state.photoLibrary = [entry, ...photoLibraryEntries().filter((item) => String(item.id) !== String(entry.id))]
      await kvSet('photoLibrary', state.photoLibrary)
      openPhotoLibraryEntrySheet(entry.id)
      if (!sticker.ok) toast('这次没抠成功，已保留裁剪后的图片')
    },
  })
}

async function startLibraryBrush(id) {
  const entry = photoLibraryEntries().find((item) => String(item.id) === String(id))
  const source = entry?.imageOriginal || entry?.image
  if (!entry || !source) return
  let maskData = cachedBrushMask(source)
  if (!maskData?.mask) {
    toast('正在准备涂抹…')
    const auto = await makeFoodSticker(source)
    maskData = auto.ok && auto.mask
      ? {
          mask: auto.mask,
          width: auto.maskWidth,
          height: auto.maskHeight,
          preview: auto.preview,
          source,
        }
      : await buildFallbackBrushData(source)
    if (!maskData) {
      toast('这张图片读取失败，可以先用裁剪调整')
      return
    }
    if (!auto.ok) toast('自动抠图没成功，已打开手动涂抹模式')
  }
  rememberBrushMask(source, maskData)
  openBrushTool(maskData, {
    onDone: async (edited) => {
      if (!edited.ok) {
        toast('涂抹后没有保留区域，请重新调整')
        openPhotoLibraryEntrySheet(entry.id)
        return
      }
      rememberBrushMask(source, {
        mask: edited.mask,
        width: edited.width,
        height: edited.height,
        preview: edited.preview,
        source,
      })
      entry.image = edited.dataUrl
      entry.imageOriginal = source
      entry.imageSticker = true
      entry.updatedAt = Date.now()
      state.photoLibrary = [entry, ...photoLibraryEntries().filter((item) => String(item.id) !== String(entry.id))]
      await kvSet('photoLibrary', state.photoLibrary)
      openPhotoLibraryEntrySheet(entry.id)
      toast('图库照片已更新')
    },
  })
}

function openPhotoOptionsSheet(item, group) {
  const image = summaryItemImage(item)
  const groupValue = group.join(',')
  const canAdjust = Boolean(image)
  const inLibrary = Boolean(image && photoLibraryEntries().some((entry) => entry.image === image))
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">菜品照片</h2><p class="sheet-sub">从图库选一张，或上传新照片</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      ${
        image
          ? `<img class="share-photo-preview ${summaryItemIsSticker(item) ? 'sticker' : ''}" src="${esc(image)}" alt="${esc(item.name)}" />`
          : `<div class="photo-empty">${icon('image')}<span>还没有照片</span></div>`
      }
      <button class="btn btn-soft btn-block" style="margin-top:14px" data-action="photo-library" data-id="${esc(item.id)}" data-group="${esc(groupValue)}">${icon('image')} 从图库选择</button>
      <button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="photo-upload" data-id="${esc(item.id)}" data-group="${esc(groupValue)}">${icon('camera')} 上传新照片</button>
      ${
        image && !inLibrary
          ? `<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="photo-save-library" data-id="${esc(item.id)}" data-group="${esc(groupValue)}">${icon('download')} 保存当前照片到图库</button>`
          : inLibrary
            ? '<p class="tiny" style="margin:8px 0 0;text-align:center">这张已经在图库里</p>'
            : ''
      }
      ${
        canAdjust
          ? `<button class="btn btn-soft btn-block" style="margin-top:8px" data-action="photo-adjust" data-id="${esc(item.id)}" data-group="${esc(groupValue)}">${icon('edit')} 手动裁剪 / 重新抠图</button>
             <button class="btn btn-soft btn-block" style="margin-top:8px" data-action="photo-brush" data-id="${esc(item.id)}" data-group="${esc(groupValue)}">${icon('brush')} 手动涂抹修改</button>`
          : ''
      }
      <p class="tiny" style="margin:10px 0 0;text-align:center">${canAdjust ? (item.imageOriginal ? '会保留当前照片的原始图，方便重新裁剪。' : '这张没有原始图，会用当前图片继续调整。') : '上传后可以勾选保存到照片图库。'}</p>
    </div>
  `)
}

function openPendingStickerCrop() {
  const source = state.pendingSharedPhotoOriginal
  if (!source) return
  const token = state.photoToken
  openCropTool(source, {
    target: 'sticker',
    onConfirm: async (cropped) => {
      openSheet(`
        <div class="sheet-head">
          <div><h2 class="sheet-title">重新抠图</h2><p class="sheet-sub">正在按裁剪后的范围识别菜品</p></div>
          <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
        </div>
        <div class="sheet-body"><div class="loading">正在识别菜品…</div></div>
      `)
      const sticker = await makeFoodSticker(cropped)
      if (token !== state.photoToken) return
      state.pendingSharedPhotoOriginal = cropped
      state.pendingSharedPhotoSticker = sticker.ok ? sticker.dataUrl : ''
      state.pendingSharedPhotoMode = sticker.ok ? 'sticker' : 'photo'
      state.pendingSharedPhoto = sticker.ok ? sticker.dataUrl : cropped
      state.pendingStickerMask = sticker.ok && sticker.mask
        ? { mask: sticker.mask, width: sticker.maskWidth, height: sticker.maskHeight, preview: sticker.preview, source: cropped }
        : null
      if (state.pendingStickerMask) rememberBrushMask(cropped, state.pendingStickerMask)
      openSharedPhotoSheet(state.pendingSharedPhotoItem)
      if (!sticker.ok) toast('这张还是没抠好，可以再裁剪一次或使用原图')
    },
  })
}

async function pickSummaryItemPhotoFile(id, groupIds) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.style.display = 'none'
  document.body.appendChild(input)
  input.onchange = async () => {
    const file = input.files?.[0]
    input.remove()
    if (!file) return
    const item = state.day.meals.find((entry) => String(entry.id) === String(id))
    if (!item) return
    const token = ++state.photoToken
    state.pendingStickerMask = null
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">正在做食物贴纸</h2><p class="sheet-sub">自动去掉背景，只保留菜品并加白边</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body"><div class="loading">正在识别菜品…</div></div>
    `)
    try {
      const original = await compressImage(file)
      const sticker = await makeFoodSticker(original)
      if (token !== state.photoToken) return
      state.pendingSharedPhotoOriginal = original
      state.pendingSharedPhotoSticker = sticker.ok ? sticker.dataUrl : ''
      state.pendingSharedPhotoMode = sticker.ok ? 'sticker' : 'photo'
      state.pendingSharedPhoto = sticker.ok ? sticker.dataUrl : original
      state.pendingStickerMask = sticker.ok && sticker.mask
        ? { mask: sticker.mask, width: sticker.maskWidth, height: sticker.maskHeight, preview: sticker.preview, source: original }
        : null
      if (state.pendingStickerMask) rememberBrushMask(original, state.pendingStickerMask)
      state.pendingSharedPhotoItem = String(id)
      const group = Array.isArray(groupIds) ? groupIds : []
      state.pendingSharedPhotoGroup = group.length ? group.map(String) : [String(id)]
      if (!sticker.ok) toast('这张自动抠图没成功，先用原图')
      openSharedPhotoSheet(id)
    } catch {
      closeSheet()
      toast('图片读取失败，请换一张试试')
    }
  }
  input.click()
}

function openSharedPhotoSheet(id) {
  const photo = state.pendingSharedPhoto
  if (!photo) return
  const mode = state.pendingSharedPhotoMode === 'photo' ? 'photo' : 'sticker'
  const hasSticker = Boolean(state.pendingSharedPhotoSticker)
  const preset = new Set(
    (state.pendingSharedPhotoGroup?.length ? state.pendingSharedPhotoGroup : [String(id)]).map(String),
  )
  const day = state.day || normalizeDay(null)
  const groups = MEALS.map((meal) => {
    const items = day.meals.filter((item) => item.meal === meal.key)
    if (!items.length) return ''
    const rows = items
      .map(
        (item) => `<label class="share-photo-row">
          <input type="checkbox" data-photo-item="${esc(item.id)}" ${preset.has(String(item.id)) ? 'checked' : ''} />
          <span class="share-photo-name">${esc(item.name)}</span>
          <span class="share-photo-kcal">${summaryItemKcal(item)} kcal</span>
        </label>`,
      )
      .join('')
    return `<p class="share-photo-meal">${meal.label}</p>${rows}`
  }).join('')

  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">用同一张图片</h2><p class="sheet-sub">勾选要用这张图的菜，热量仍然分开算</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <img class="share-photo-preview ${mode === 'sticker' ? 'sticker' : ''}" src="${esc(photo)}" alt="照片预览" />
      <div class="share-photo-tools">
        <div class="share-photo-mode">
          <button class="chip ${mode === 'sticker' ? 'active' : ''}" data-action="shared-photo-mode" data-mode="sticker" ${hasSticker ? '' : 'disabled'}>自动贴纸</button>
          <button class="chip ${mode === 'photo' ? 'active' : ''}" data-action="shared-photo-mode" data-mode="photo">原图</button>
        </div>
        <div class="share-photo-adjust">
          <button class="mini-btn" data-action="shared-photo-crop">${icon('edit')} 裁剪</button>
          <button class="mini-btn" data-action="shared-photo-brush">${icon('brush')} 涂抹</button>
        </div>
      </div>
      <p class="tiny share-photo-hint">${
        hasSticker
          ? '自动贴纸不满意时，可以裁剪、涂抹修改，或者切回原图。'
          : '自动抠图没成功，可以手动裁剪、涂抹后再试，或直接使用原图。'
      }</p>
      <label class="share-photo-save">
        <input type="checkbox" id="save-photo-library" ${state.pendingSaveToLibrary ? 'checked' : ''} />
        <span>同时保存到照片图库</span>
      </label>
      <div class="share-photo-list">${groups}</div>
      <button class="btn btn-primary btn-block" style="margin-top:14px" data-action="shared-photo-apply">${icon('check')} 保存</button>
      <p class="tiny" style="margin:10px 0 0;text-align:center">之后也可以单独给某道菜换图。</p>
    </div>
  `)
}

function loadPosterImageSafe(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function foodArtImageSource(name) {
  const iconSrc = foodIconSrc(name)
  if (iconSrc) return iconSrc
  const type = foodArtType(name)
  const inner = FOOD_ART_SIMPLE[type] || FOOD_ART[type] || FOOD_ART.plate
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64">${inner}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function posterFitText(ctx, text, maxWidth) {
  const value = String(text || '')
  if (ctx.measureText(value).width <= maxWidth) return value
  let cut = value
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1)
  }
  return `${cut}…`
}

function posterWrapLines(ctx, text, maxWidth, maxLines = 3) {
  const chars = Array.from(String(text || '').replace(/\s+/g, ' ').trim())
  if (!chars.length) return ['']
  const lines = []
  let index = 0
  while (index < chars.length && lines.length < maxLines) {
    let line = ''
    while (index < chars.length) {
      const next = line + chars[index]
      if (line && ctx.measureText(next).width > maxWidth) break
      line = next
      index += 1
    }
    lines.push(line)
  }
  if (index < chars.length && lines.length) {
    let last = lines[lines.length - 1]
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1)
    }
    lines[lines.length - 1] = `${last}…`
  }
  return lines
}

async function generateStickerPoster(config) {
  const heading = String(config.heading || '')
  const total = Number(config.total) || 0
  const goal = Number(config.goal) || DEFAULT_SETTINGS.kcalGoal
  const footLeft = String(config.footLeft || '')
  const footRight = String(config.footRight || '')
  const footerNote = String(config.footerNote || '')
  const W = 1080
  const pad = 78
  const colGap = 52
  const colW = Math.floor((W - pad * 2 - colGap) / 2)
  const headerH = 224
  const footerH = 64

  const cnFont = (weight, size) =>
    `${weight} ${size}px "Yuanti SC", "Hannotate SC", "幼圆", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif`
  const numFont = (weight, size) =>
    `${weight} ${size}px "Chalkboard SE", "Comic Sans MS", "Yuanti SC", "幼圆", "PingFang SC", sans-serif`

  const items = Array.isArray(config.items)
    ? config.items
    : (config.groups || []).flatMap((group) => group.items || [])
  const groups = groupSummaryItems(items)

  const imageEntries = await Promise.all(
    groups.map(async (group) => {
      const lead = group[0]
      const src = summaryItemImage(lead)
      if (src) {
        const img = await loadPosterImageSafe(src)
        if (img) return [lead.id, img, summaryItemIsSticker(lead) ? 'sticker' : 'photo']
      }
      const art = await loadPosterImageSafe(foodArtImageSource(lead.name))
      return [lead.id, art, art ? 'art' : 'none']
    }),
  )
  const imageMap = new Map(imageEntries.map(([id, img, kind]) => [id, { img, kind }]))

  const measure = document.createElement('canvas').getContext('2d')
  const contentTop = pad + headerH
  const colY = [contentTop, contentTop + 62]
  const plans = []

  groups.forEach((group, index) => {
    const lead = group[0]
    const entry = imageMap.get(lead.id)
    const kind = entry?.kind || 'none'
    const isArt = kind === 'art'
    const imageSize = isArt ? 252 : group.length > 1 ? 360 : index % 3 === 0 ? 362 : 336
    measure.font = cnFont(500, 30)
    const nameText = group.length > 1 ? group.map((item) => item.name).join('、') : lead.name
    const nameLines = posterWrapLines(measure, nameText, colW - 16, 3)
    const nameH = nameLines.length * 38
    const itemH = imageSize + nameH + 58
    const col = colY[0] <= colY[1] ? 0 : 1
    const x = pad + col * (colW + colGap)
    const y = colY[col]
    plans.push({
      group,
      lead,
      entry,
      kind,
      imageSize,
      nameLines,
      x,
      y,
      itemH,
      tilt: (((index * 37) % 7) - 3) * 0.65,
      tags: group.map((item) => summaryItemKcal(item)),
    })
    colY[col] += itemH
  })

  const H = Math.max(colY[0], colY[1]) + footerH + 10
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = Math.round(H)
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#fffaf4'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(205, 185, 175, 0.22)'
  ctx.lineWidth = 1.5
  ctx.setLineDash([4, 13])
  for (const x of [178, 540, 902]) {
    ctx.beginPath()
    ctx.moveTo(x, 40)
    ctx.lineTo(x, H - 30)
    ctx.stroke()
  }
  ctx.setLineDash([])

  ctx.strokeStyle = 'rgba(190, 170, 160, 0.38)'
  ctx.lineWidth = 3
  for (let y = contentTop + 10; y < H - 40; y += 82) {
    ctx.beginPath()
    ctx.arc(34, y, 7, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#8c737b'
  ctx.font = cnFont(400, 24)
  ctx.fillText(`${posterFitText(ctx, heading, 520)}  热量`, pad, pad + 22)

  const totalText = String(total)
  ctx.fillStyle = '#4f3b42'
  ctx.font = numFont(700, 86)
  ctx.fillText(totalText, pad, pad + 112)
  const totalW = ctx.measureText(totalText).width
  ctx.fillStyle = '#b7a1a8'
  ctx.font = cnFont(400, 30)
  ctx.fillText(`/ ${goal} kcal`, pad + totalW + 14, pad + 112)

  ctx.fillStyle = '#a9848c'
  ctx.font = cnFont(400, 19)
  ctx.textAlign = 'left'
  ctx.fillText(footLeft, pad, pad + 158)
  ctx.textAlign = 'right'
  ctx.fillText(footRight, W - pad, pad + 158)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#9c858b'
  ctx.font = cnFont(700, 30)
  ctx.fillText(posterFitText(ctx, currentAppName(), 300), W - pad, pad + 12)
  const tagW = 198
  const tagH = 43
  const tagX = W - pad - tagW
  const tagY = pad + 30
  posterRoundRect(ctx, tagX, tagY, tagW, tagH, tagH / 2)
  ctx.fillStyle = '#f7e7dc'
  ctx.fill()
  ctx.strokeStyle = '#e8d3c4'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.strokeStyle = '#b99784'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(tagX + 24, tagY + tagH / 2, 8, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#b99784'
  ctx.beginPath()
  ctx.arc(tagX + 21, tagY + tagH / 2 - 2, 1.2, 0, Math.PI * 2)
  ctx.arc(tagX + 27, tagY + tagH / 2 - 2, 1.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(tagX + 24, tagY + tagH / 2 + 1, 3.5, 0.15, Math.PI - 0.15)
  ctx.stroke()
  ctx.textAlign = 'left'
  ctx.fillStyle = '#8c6f63'
  ctx.font = cnFont(500, 18)
  ctx.fillText('我的干饭日记', tagX + 42, tagY + 28)

  ctx.strokeStyle = 'rgba(205, 185, 175, 0.28)'
  ctx.lineWidth = 1.5
  ctx.setLineDash([3, 12])
  ctx.beginPath()
  ctx.moveTo(pad, contentTop - 24)
  ctx.lineTo(W - pad, contentTop - 24)
  ctx.stroke()
  ctx.setLineDash([])

  const drawTag = (text, rightX, topY, rotation, index) => {
    ctx.save()
    ctx.font = numFont(600, 24)
    const textW = ctx.measureText(text).width
    const pillW = textW + 30
    const pillH = 44
    ctx.translate(rightX - pillW / 2, topY + pillH / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.shadowColor = 'rgba(120, 78, 90, 0.12)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 4
    posterRoundRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2)
    ctx.fillStyle = index % 2 === 0 ? '#fffdf8' : '#fdeef1'
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = '#eed9d3'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-pillW / 2 + 1, 0)
    ctx.lineTo(-pillW / 2 - 9, -5)
    ctx.lineTo(-pillW / 2 - 9, 5)
    ctx.closePath()
    ctx.fillStyle = index % 2 === 0 ? '#fffdf8' : '#fdeef1'
    ctx.fill()
    ctx.strokeStyle = '#eed9d3'
    ctx.stroke()
    ctx.fillStyle = '#6f5a5f'
    ctx.textAlign = 'center'
    ctx.font = numFont(600, 24)
    ctx.fillText(text, 0, 8)
    ctx.restore()
  }

  for (const plan of plans) {
    const { group, entry, kind, imageSize, nameLines, x, y, tilt, tags } = plan
    const centerX = x + colW / 2
    const imageY = y + 8
    const imageCenterY = imageY + imageSize / 2

    ctx.save()
    ctx.translate(centerX, imageCenterY)
    ctx.rotate((tilt * Math.PI) / 180)
    if (entry?.img) {
      if (kind === 'art') {
        ctx.shadowColor = 'rgba(120, 78, 90, 0.13)'
        ctx.shadowBlur = 16
        ctx.shadowOffsetY = 10
        ctx.drawImage(entry.img, -imageSize / 2, -imageSize / 2, imageSize, imageSize)
      } else if (kind === 'sticker') {
        const scale = Math.min(imageSize / entry.img.width, imageSize / entry.img.height)
        const dw = entry.img.width * scale
        const dh = entry.img.height * scale
        ctx.shadowColor = 'rgba(120, 78, 90, 0.18)'
        ctx.shadowBlur = 18
        ctx.shadowOffsetY = 11
        ctx.drawImage(entry.img, -dw / 2, -dh / 2, dw, dh)
      } else {
        const photoSize = imageSize
        ctx.shadowColor = 'rgba(120, 78, 90, 0.16)'
        ctx.shadowBlur = 18
        ctx.shadowOffsetY = 10
        posterRoundRect(ctx, -photoSize / 2, -photoSize / 2, photoSize, photoSize, 34)
        ctx.fillStyle = '#fff'
        ctx.fill()
        ctx.shadowColor = 'transparent'
        ctx.save()
        posterRoundRect(ctx, -photoSize / 2 + 6, -photoSize / 2 + 6, photoSize - 12, photoSize - 12, 28)
        ctx.clip()
        const scale = Math.max((photoSize - 12) / entry.img.width, (photoSize - 12) / entry.img.height)
        const dw = entry.img.width * scale
        const dh = entry.img.height * scale
        ctx.drawImage(entry.img, -dw / 2, -dh / 2, dw, dh)
        ctx.restore()
      }
    }
    ctx.restore()

    const tagRight = x + colW - 18
    tags.forEach((kcal, tagIndex) => {
      drawTag(`${kcal} kcal`, tagRight, imageY + 26 + tagIndex * 38, tilt * 0.65 + (tagIndex % 2 ? 1.2 : -1.2), tagIndex)
    })

    ctx.textAlign = 'center'
    ctx.fillStyle = '#5b4a4f'
    ctx.font = cnFont(500, 30)
    const nameTop = imageY + imageSize + 30
    nameLines.forEach((line, lineIndex) => {
      ctx.fillText(line, centerX, nameTop + lineIndex * 38)
    })
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#b7a1a8'
  ctx.font = cnFont(400, 20)
  ctx.fillText(footerNote, W / 2, H - 32)

  return canvas.toDataURL('image/jpeg', 0.92)
}

function dayPosterGroups(day) {
  return MEALS.map((meal) => {
    const items = day.meals.filter((item) => item.meal === meal.key)
    return {
      label: meal.label,
      right: `合计 ${mealTotal(day, meal.key)} kcal`,
      items,
    }
  }).filter((group) => group.items.length)
}

async function generateDayPoster() {
  const day = state.day || normalizeDay(null)
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const totals = dayTotals(day)
  const over = totals.consumed > goal
  return generateStickerPoster({
    heading: `${parseDateKey(state.date).getFullYear()}年${formatDate(state.date)}`,
    total: totals.consumed,
    goal,
    footLeft: `运动消耗 ${totals.burned} kcal`,
    footRight: `${over ? '超出' : '剩余'} ${Math.abs(goal - totals.consumed)} kcal`,
    groups: dayPosterGroups(day),
    footerNote: `${currentAppName()} · ${formatDate(state.date)} 今日饮食`,
  })
}

async function generateSelectionPoster(groups, rangeLabel, selectedCount, dayCount = 1, rangeDays = dayCount) {
  const dailyGoal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const periodGoal = dailyGoal * Math.max(1, Math.round(Number(rangeDays) || 1))
  const total = groups.reduce((sumValue, group) => {
    return (
      sumValue +
      group.items.reduce(
        (groupSum, item) => groupSum + (Number(item.kcal) || 0) * (Number(item.qty) || 1),
        0,
      )
    )
  }, 0)
  const roundedTotal = Math.round(total)
  const over = roundedTotal > periodGoal
  return generateStickerPoster({
    heading: rangeLabel,
    total: roundedTotal,
    goal: periodGoal,
    footLeft: `已选 ${selectedCount} 项${dayCount > 1 ? ` · ${dayCount} 天有记录` : ''}`,
    footRight: `${over ? '超出' : '剩余'} ${Math.abs(periodGoal - roundedTotal)} kcal`,
    groups: groups.map((group) => ({ ...group, right: `合计 ${group.total} kcal` })),
    footerNote: `${currentAppName()} · ${rangeLabel} 饮食记录`,
  })
}

async function generateWeeklyPoster(report) {
  const W = 1080
  const pad = 72
  const days = report.weekDays || []
  const rowH = 112
  const contentTop = 660
  const footerH = 110
  const H = contentTop + days.length * rowH + footerH
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const cnFont = (weight, size) =>
    `${weight} ${size}px "Yuanti SC", "Hannotate SC", "幼圆", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif`
  const numFont = (weight, size) =>
    `${weight} ${size}px "Chalkboard SE", "Comic Sans MS", "Yuanti SC", "幼圆", "PingFang SC", sans-serif`

  ctx.fillStyle = '#fffaf4'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#f3c98b'
  ctx.lineWidth = 8
  posterRoundRect(ctx, 24, 24, W - 48, H - 48, 36)
  ctx.stroke()

  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#c08b3e'
  ctx.font = cnFont(700, 26)
  ctx.fillText(`${report.periodLabel} · ${report.rangeLabel}`, pad, 94)

  ctx.fillStyle = '#4f3b42'
  ctx.font = cnFont(800, 58)
  ctx.fillText('本周饮食周报', pad, 166)

  ctx.fillStyle = '#8c737b'
  ctx.font = cnFont(400, 25)
  ctx.fillText(
    `记录了 ${report.recordedDays} 天 · 一共 ${report.count} 项食物`,
    pad,
    208,
  )

  const cardY = 242
  const cardH = 154
  posterRoundRect(ctx, pad, cardY, W - pad * 2, cardH, 26)
  ctx.fillStyle = '#fffdf8'
  ctx.fill()
  ctx.strokeStyle = '#f0dcc2'
  ctx.lineWidth = 2
  ctx.stroke()

  const stats = [
    ['合计热量', `${report.total}`, 'kcal'],
    ['日均摄入', `${report.avg}`, `/ ${report.goal} kcal`],
    ['记录天数', `${report.recordedDays}`, '天'],
    [
      '运动',
      `${report.exerciseDays || 0}`,
      report.exerciseDays
        ? `${report.exerciseMinutes || 0} 分钟 · -${report.exerciseKcal || 0} kcal`
        : '没有运动',
    ],
  ]
  const statW = (W - pad * 2) / stats.length
  stats.forEach(([label, value, note], index) => {
    const x = pad + statW * index
    if (index) {
      ctx.strokeStyle = '#f4e5d5'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 8])
      ctx.beginPath()
      ctx.moveTo(x, cardY + 26)
      ctx.lineTo(x, cardY + cardH - 26)
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.textAlign = 'center'
    ctx.fillStyle = '#a9848c'
    ctx.font = cnFont(500, 21)
    ctx.fillText(label, x + statW / 2, cardY + 38)
    ctx.fillStyle = '#4f3b42'
    ctx.font = numFont(700, 42)
    ctx.fillText(value, x + statW / 2, cardY + 88)
    ctx.fillStyle = '#b7a1a8'
    ctx.font = cnFont(400, 18)
    ctx.fillText(note, x + statW / 2, cardY + 120)
  })

  ctx.textAlign = 'left'
  ctx.font = cnFont(400, 25)
  ctx.fillStyle = '#8c737b'
  let summaryY = cardY + cardH + 48
  const summaryLines = []
  if (report.maxDay) {
    summaryLines.push(
      `最“罪恶”的一天：${summaryLongDate(report.maxDay.date)} · ${report.maxDay.total} kcal`,
    )
  }
  if (report.maxItem) {
    summaryLines.push(
      `热量最高：${report.maxItem.name} · ${summaryItemKcal(report.maxItem)} kcal`,
    )
  }
  if (report.exerciseDays) {
    summaryLines.push(
      `运动：${report.exerciseDays} 天 · ${report.exerciseMinutes} 分钟 · 消耗 ${report.exerciseKcal} kcal`,
    )
  }
  if (report.firstWeight) {
    summaryLines.push(`体重：${report.weightRangeLabel} · ${report.weightNote}`)
  }
  summaryLines.forEach((line) => {
    ctx.fillText(posterFitText(ctx, line, W - pad * 2), pad, summaryY)
    summaryY += 34
  })

  ctx.fillStyle = '#4f3b42'
  ctx.font = cnFont(700, 32)
  ctx.fillText('每日记录', pad, contentTop - 26)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#b7a1a8'
  ctx.font = cnFont(400, 21)
  ctx.fillText(report.rangeLabel, W - pad, contentTop - 26)

  ctx.strokeStyle = '#f0dcc2'
  ctx.lineWidth = 2
  ctx.setLineDash([4, 9])
  ctx.beginPath()
  ctx.moveTo(pad, contentTop - 6)
  ctx.lineTo(W - pad, contentTop - 6)
  ctx.stroke()
  ctx.setLineDash([])

  days.forEach((entry, index) => {
    const y = contentTop + index * rowH
    const weekday = '日一二三四五六'[parseDateKey(entry.date).getDay()]
    const empty = !entry.has
    ctx.globalAlpha = empty ? 0.42 : 1
    ctx.textAlign = 'left'
    ctx.fillStyle = '#4f3b42'
    ctx.font = cnFont(700, 27)
    ctx.fillText(`${shortDate(entry.date)} 周${weekday}`, pad, y + 30)

    ctx.textAlign = 'right'
    ctx.fillStyle = entry.total > report.goal ? '#c96a7a' : '#8c737b'
    ctx.font = cnFont(600, 24)
    ctx.fillText(empty ? '没有记录' : `${entry.total} kcal`, W - pad, y + 30)

    const meals = MEALS.map((meal) => {
      const mealItems = entry.day.meals.filter((item) => item.meal === meal.key)
      if (!mealItems.length) return ''
      const names = mealItems
        .slice(0, 3)
        .map((item) => item.name)
        .join('、')
      return `${meal.label} ${names}${mealItems.length > 3 ? '…' : ''}`
    })
      .filter(Boolean)
      .join('  ·  ')

    ctx.textAlign = 'left'
    ctx.fillStyle = '#8c737b'
    ctx.font = cnFont(400, 19)
    ctx.fillText(
      empty ? '这一天没有饮食记录' : posterFitText(ctx, meals, W - pad * 2),
      pad,
      y + 64,
    )

    const exercises = entry.day.exercises || []
    if (exercises.length) {
      const minutes = exercises.reduce(
        (sumValue, exercise) => sumValue + (Number(exercise.minutes) || 0),
        0,
      )
      const burned = exercises.reduce(
        (sumValue, exercise) => sumValue + (Number(exercise.kcal) || 0),
        0,
      )
      const text = `运动：${exercises.map((exercise) => exercise.name).join('、')} · ${minutes} 分钟${burned ? ` · -${burned} kcal` : ''}`
      ctx.fillStyle = '#a9784f'
      ctx.font = cnFont(600, 18)
      ctx.fillText(posterFitText(ctx, text, W - pad * 2), pad, y + 91)
    }

    ctx.globalAlpha = 1
    if (index < days.length - 1) {
      ctx.strokeStyle = '#f4e5d5'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 9])
      ctx.beginPath()
      ctx.moveTo(pad, y + rowH - 8)
      ctx.lineTo(W - pad, y + rowH - 8)
      ctx.stroke()
      ctx.setLineDash([])
    }
  })

  ctx.textAlign = 'center'
  ctx.fillStyle = '#b7a1a8'
  ctx.font = cnFont(400, 19)
  ctx.fillText(
    `${currentAppName()} · ${report.rangeLabel} · 根据本地记录自动生成`,
    W / 2,
    H - 44,
  )

  return canvas.toDataURL('image/jpeg', 0.93)
}

async function captureWeeklyCardImage(card, report) {
  if (!card) return generateWeeklyPoster(report)
  if (!window.html2canvas) return generateWeeklyPoster(report)
  const waitForImages = (root) =>
    Promise.all(
      [...root.querySelectorAll('img')].map((img) =>
        img.complete && img.naturalWidth
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve
              img.onerror = resolve
              window.setTimeout(resolve, 2500)
            }),
      ),
    )
  await waitForImages(card)

  const width = Math.max(280, Math.round(card.getBoundingClientRect().width))
  const clone = card.cloneNode(true)
  clone.style.width = `${width}px`
  clone.style.maxWidth = 'none'
  clone.style.margin = '0'
  clone.style.position = 'fixed'
  clone.style.left = '-20000px'
  clone.style.top = '0'
  clone.style.zIndex = '-1'
  clone.style.background = '#fffaf4'
  clone.querySelectorAll('img').forEach((img) => {
    img.loading = 'eager'
  })
  clone
    .querySelectorAll(
      '.weekly-kicker,.weekly-line,.weekly-highlight span,.weekly-highlight strong,.weekly-highlight small,.weekly-weight span,.weekly-weight strong,.weekly-weight small,.weekly-days-head h4,.weekly-days-head span,.weekly-day-head strong,.weekly-day-head span,.weekly-day-meal,.weekly-day-meal b,.weekly-day-meal > span,.weekly-day-meal em,.weekly-day-exercise,.weekly-day-exercise span,.weekly-tip span,.weekly-tip p,.weekly-foot',
    )
    .forEach((element) => {
      element.style.lineHeight = '1.5'
    })
  clone
    .querySelectorAll('.weekly-highlight strong, .weekly-day-meal > span, .weekly-day-exercise span')
    .forEach((element) => {
      element.style.overflow = 'visible'
      element.style.textOverflow = 'clip'
      element.style.whiteSpace = 'normal'
      element.style.height = 'auto'
    })
  document.body.appendChild(clone)
  let cardCanvas
  try {
    await waitForImages(clone)
    cardCanvas = await window.html2canvas(clone, {
      backgroundColor: '#fffaf4',
      scale: 3,
      useCORS: true,
      logging: false,
      width: clone.offsetWidth,
      height: clone.offsetHeight,
      windowWidth: Math.max(document.documentElement.clientWidth, clone.offsetWidth),
      windowHeight: Math.max(document.documentElement.clientHeight, clone.offsetHeight + 160),
    })
  } finally {
    clone.remove()
  }

  const scale = 3
  const side = Math.round(20 * scale)
  const headerH = Math.round(86 * scale)
  const final = document.createElement('canvas')
  final.width = cardCanvas.width + side * 2
  final.height = headerH + cardCanvas.height + Math.round(18 * scale)
  const ctx = final.getContext('2d')
  const cnFont = (weight, size) =>
    `${weight} ${size}px "Yuanti SC", "Hannotate SC", "幼圆", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.fillStyle = '#fffaf4'
  ctx.fillRect(0, 0, final.width, final.height)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#4f3b42'
  ctx.font = cnFont(800, 28 * scale)
  ctx.fillText('周报', side, 40 * scale)
  ctx.fillStyle = '#8c737b'
  ctx.font = cnFont(400, 13 * scale)
  ctx.fillText(`${report.periodLabel} · ${report.rangeLabel}`, side, 66 * scale)
  ctx.drawImage(cardCanvas, side, headerH)
  return final.toDataURL('image/jpeg', 0.95)
}

async function exportWeeklyImage() {
  const report = state.weeklyReport
  if (!report) {
    toast('先打开周报再导出')
    return
  }
  const card = document.querySelector('.weekly-card')
  toast('正在生成周报图片…')
  try {
    let poster
    try {
      poster = await captureWeeklyCardImage(card, report)
    } catch {
      poster = await generateWeeklyPoster(report)
    }
    state.sharePoster = poster
    state.shareRecipeName = `${currentAppName()}-周报-${report.start}-${report.end}`
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">周报图片</h2><p class="sheet-sub">${esc(report.periodLabel)} · ${esc(report.rangeLabel)}</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <img class="share-poster" src="${esc(poster)}" alt="周报图片" />
        <p class="tiny" style="margin:8px 0 0;text-align:center">点保存会弹出分享菜单，选择「存储图像」；如果没有反应，长按下方图片保存</p>
        <div class="action-row" style="margin-top:12px">
          <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享</button>
          <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
        </div>
      </div>
    `)
  } catch {
    closeSheet()
    toast('周报图片生成失败，请重试')
  }
}

const POSTER_ICONS = [
  { src: './assets/food-icons/cheesecake.png', label: '蛋糕' },
  { src: './assets/food-icons/fruit-sandwich.png', label: '面包' },
  { src: './assets/food-icons/fruit-tea.png', label: '饮品' },
  { src: './assets/food-icons/latte.png', label: '咖啡' },
  { src: './assets/food-icons/pudding.png', label: '布丁' },
  { src: './assets/food-icons/pancake.png', label: '小食' },
  { src: './assets/food-icons/fried-chicken.png', label: '炸物' },
  { src: './assets/food-icons/yogurt-bowl.png', label: '水果' },
]

function buildDayPosterState() {
  const day = state.day || normalizeDay(null)
  const groups = groupSummaryItems(
    dayPosterGroups(day).flatMap((group) => group.items),
  ).slice(0, 6)
  const totals = dayTotals(day)
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const total = totals.consumed
  const over = total > goal
  const remaining = Math.abs(goal - total)
  const heading = `${parseDateKey(state.date).getFullYear()}年${formatDate(state.date)}`
  const items = groups.map((group, index) => {
    const lead = group[0]
    const source = summaryItemImage(lead)
    const image = source || foodArtImageSource(lead.name)
    const kind = source ? (summaryItemIsSticker(lead) ? 'sticker' : 'photo') : 'art'
    const name = group.length > 1 ? group.map((item) => item.name).join('、') : lead.name
    const baseX = 46 + (index % 2) * 500
    const baseY = 330 + Math.floor(index / 2) * 350
    return {
      id: `pitem_${index}`,
      leadId: String(lead.id),
      x: baseX + 70,
      y: baseY,
      size: 300,
      nameX: baseX,
      nameY: baseY + 318,
      nameWidth: 440,
      nameSize: 28,
      image,
      kind,
      name,
      tags: group.map((item, tagIndex) => ({
        id: `ptag_${index}_${tagIndex}`,
        itemId: String(item.id),
        text: `${summaryItemKcal(item)} kcal`,
        kcal: summaryItemKcal(item),
        x: baseX + 248,
        y: baseY + 22 + tagIndex * 48,
        size: 24,
      })),
    }
  })
  let height = groups.length > 4 ? 1520 : 1440
  let icons = []
  const saved = day.posterLayout
  if (saved && (saved.version === 1 || saved.version === 2)) {
    const isV2 = Number(saved.version) >= 2
    items.forEach((item) => {
      const savedItem = (saved.items || []).find(
        (entry) => String(entry.leadId) === String(item.leadId),
      )
      if (!savedItem) return
      const oldX = Number(savedItem.x)
      const oldY = Number(savedItem.y)
      if (isV2) {
        if (Number.isFinite(Number(savedItem.x))) item.x = Number(savedItem.x)
        if (Number.isFinite(Number(savedItem.y))) item.y = Number(savedItem.y)
        if (Number.isFinite(Number(savedItem.size))) item.size = clamp(Number(savedItem.size), 100, 680)
        if (Number.isFinite(Number(savedItem.nameX))) item.nameX = Number(savedItem.nameX)
        if (Number.isFinite(Number(savedItem.nameY))) item.nameY = Number(savedItem.nameY)
        if (Number.isFinite(Number(savedItem.nameWidth))) item.nameWidth = Number(savedItem.nameWidth)
        if (Number.isFinite(Number(savedItem.nameSize))) item.nameSize = clamp(Number(savedItem.nameSize), 16, 72)
      } else {
        // v1 旧排版：x/y 是整张卡片（宽 440）的左上角，照片 300 居中、文字在照片下方
        if (Number.isFinite(oldX)) {
          item.x = oldX + 70
          item.nameX = oldX
        }
        if (Number.isFinite(oldY)) {
          item.y = oldY
          item.nameY = oldY + 318
        }
      }
      item.tags.forEach((tag) => {
        const savedTag = (savedItem.tags || []).find(
          (entry) => String(entry.itemId) === String(tag.itemId),
        )
        if (!savedTag) return
        if (isV2) {
          if (Number.isFinite(Number(savedTag.x))) tag.x = Number(savedTag.x)
          if (Number.isFinite(Number(savedTag.y))) tag.y = Number(savedTag.y)
          if (Number.isFinite(Number(savedTag.size))) tag.size = clamp(Number(savedTag.size), 14, 72)
        } else {
          if (Number.isFinite(Number(savedTag.x)) && Number.isFinite(oldX)) tag.x = oldX + Number(savedTag.x)
          if (Number.isFinite(Number(savedTag.y)) && Number.isFinite(oldY)) tag.y = oldY + Number(savedTag.y)
        }
        if (typeof savedTag.text === 'string' && savedTag.text.trim()) tag.text = savedTag.text
        if (Number.isFinite(Number(savedTag.kcal))) tag.kcal = Number(savedTag.kcal)
      })
    })
    icons = (saved.icons || [])
      .filter((icon) => icon && icon.src)
      .map((icon, index) => ({
        id: icon.id || `picon_saved_${index}`,
        src: icon.src,
        x: Number(icon.x) || 0,
        y: Number(icon.y) || 0,
        size: Number(icon.size) || 120,
      }))
    height = Math.max(height, Number(saved.height) || 0)
  }
  const tagTotal = items.reduce(
    (sum, item) => sum + item.tags.reduce((tagSum, tag) => tagSum + (Number(tag.kcal) || 0), 0),
    0,
  )
  const displayTotal = groups.length === items.length ? tagTotal : total
  return {
    heading,
    total: displayTotal,
    goal,
    burned: totals.burned,
    over: displayTotal > goal,
    remaining: Math.abs(goal - displayTotal),
    items,
    icons,
    footer: `${currentAppName()} · ${formatDate(state.date)} 今日饮食`,
    height,
    scale: 1,
  }
}

function posterBoardHTML() {
  const data = state.dayPoster
  if (!data) return ''
  return `
    <div class="poster-head">
      <div class="poster-head-main">
        <p class="poster-date">${esc(data.heading)} <span>热量</span></p>
        <div class="poster-total">${data.total}<small>/ ${data.goal} kcal</small></div>
        <p class="poster-burn">运动消耗 ${data.burned} kcal</p>
      </div>
      <div class="poster-head-side">
        <strong class="poster-app">${esc(currentAppName())}</strong>
        <span class="poster-pill">☺ 我的干饭日记</span>
        <span class="poster-remain">${data.over ? '超出' : '剩余'} ${data.remaining} kcal</span>
      </div>
    </div>
    <div class="poster-content">
      ${data.items
        .map(
          (item) => `<div class="poster-photo is-${item.kind}" data-poster-photo="${item.id}" style="left:${item.x}px;top:${item.y}px;width:${item.size}px;height:${item.size}px">
              ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.name)}" draggable="false" />` : `<span class="poster-photo-empty">${icon('image')}</span>`}
              <span class="poster-resize-handle" data-poster-resize="photo" data-id="${item.id}" aria-hidden="true"></span>
            </div>
            <div class="poster-name" data-poster-name="${item.id}" style="left:${item.nameX}px;top:${item.nameY}px;width:${item.nameWidth}px;font-size:${item.nameSize}px">
              <span class="poster-name-text">${esc(item.name)}</span>
              <span class="poster-resize-handle" data-poster-resize="name" data-id="${item.id}" aria-hidden="true"></span>
            </div>
            ${item.tags
              .map(
                (tag) =>
                  `<div class="poster-tag" data-poster-tag="${tag.id}" data-item-id="${item.id}" style="left:${tag.x}px;top:${tag.y}px;font-size:${tag.size}px;height:${Math.round(tag.size * 1.9)}px;padding:0 ${Math.round(tag.size * 0.75)}px">
                    <span class="poster-tag-text">${esc(tag.text)}</span>
                    <span class="poster-resize-handle" data-poster-resize="tag" data-id="${tag.id}" aria-hidden="true"></span>
                  </div>`,
              )
              .join('')}`,
        )
        .join('')}
      ${data.icons
        .map(
          (icon) => `<div class="poster-icon" data-poster-icon="${icon.id}" style="left:${icon.x}px;top:${icon.y}px;width:${icon.size}px;height:${icon.size}px">
            <img src="${esc(icon.src)}" alt="" draggable="false" />
            <button type="button" class="poster-icon-remove" data-action="poster-remove-icon" data-id="${icon.id}" aria-label="删除图标">×</button>
            <span class="poster-resize-handle" data-poster-resize="icon" data-id="${icon.id}" aria-hidden="true"></span>
          </div>`,
        )
        .join('')}
    </div>
    <div class="poster-footer">${esc(data.footer)}</div>`
}

function fitPosterEditor() {
  const viewport = document.getElementById('poster-viewport')
  const board = document.getElementById('poster-board')
  if (!viewport || !board) return
  const scale = Math.min(1, Math.max(0.2, viewport.clientWidth / 1080))
  const height = state.dayPoster?.height || 1440
  board.style.transform = `scale(${scale})`
  viewport.style.height = `${Math.round(height * scale)}px`
  if (state.dayPoster) state.dayPoster.scale = scale
}

async function saveDayPosterLayout() {
  const data = state.dayPoster
  if (!data || !state.day) return
  state.day.posterLayout = {
    version: 2,
    height: data.height,
    items: data.items.map((item) => ({
      leadId: item.leadId,
      x: Math.round(item.x),
      y: Math.round(item.y),
      size: Math.round(item.size),
      nameX: Math.round(item.nameX),
      nameY: Math.round(item.nameY),
      nameWidth: Math.round(item.nameWidth),
      nameSize: Math.round(item.nameSize),
      tags: item.tags.map((tag) => ({
        itemId: tag.itemId,
        x: Math.round(tag.x),
        y: Math.round(tag.y),
        size: Math.round(tag.size),
        text: tag.text,
        kcal: tag.kcal,
      })),
    })),
    icons: data.icons.map((icon) => ({
      id: icon.id,
      src: icon.src,
      x: Math.round(icon.x),
      y: Math.round(icon.y),
      size: icon.size,
    })),
    updatedAt: Date.now(),
  }
  await saveCurrentDay()
}

function updatePosterTotals() {
  const data = state.dayPoster
  if (!data) return
  const total = data.items.reduce(
    (sum, item) => sum + item.tags.reduce((tagSum, tag) => tagSum + (Number(tag.kcal) || 0), 0),
    0,
  )
  data.total = total
  data.over = total > data.goal
  data.remaining = Math.abs(data.goal - total)
  const totalEl = document.querySelector('.poster-total')
  if (totalEl) totalEl.innerHTML = `${total}<small>/ ${data.goal} kcal</small>`
  const remainEl = document.querySelector('.poster-remain')
  if (remainEl) {
    remainEl.textContent = `${data.over ? '超出' : '剩余'} ${data.remaining} kcal`
  }
}

function renderPosterBoard() {
  const board = document.getElementById('poster-board')
  if (!board || !state.dayPoster) return
  board.innerHTML = posterBoardHTML()
  fitPosterEditor()
  bindPosterEditor()
}

function applyPosterTagSize(element, size) {
  const value = Number(size) || 24
  element.style.fontSize = `${value}px`
  element.style.height = `${Math.round(value * 1.9)}px`
  element.style.padding = `0 ${Math.round(value * 0.75)}px`
}

function bindPosterEditor() {
  const board = document.getElementById('poster-board')
  if (!board || !state.dayPoster) return
  const scale = () => state.dayPoster?.scale || 1
  const makeDraggable = (element, onMove, onTap) => {
    if (!element) return
    element.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return
      if (event.target.closest('[data-action="poster-remove-icon"], [data-poster-resize]')) return
      event.preventDefault()
      const startX = event.clientX
      const startY = event.clientY
      let moved = false
      const move = (moveEvent) => {
        const dx = (moveEvent.clientX - startX) / scale()
        const dy = (moveEvent.clientY - startY) / scale()
        if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) moved = true
        onMove(dx, dy)
      }
      const up = () => {
        document.removeEventListener('pointermove', move)
        document.removeEventListener('pointerup', up)
        document.removeEventListener('pointercancel', up)
        if (!moved && onTap) onTap()
      }
      document.addEventListener('pointermove', move)
      document.addEventListener('pointerup', up)
      document.addEventListener('pointercancel', up)
    })
  }
  const makeResizable = (handleEl, begin, onResize) => {
    if (!handleEl) return
    handleEl.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      const startX = event.clientX
      const startY = event.clientY
      const base = begin()
      const move = (moveEvent) => {
        const dx = (moveEvent.clientX - startX) / scale()
        const dy = (moveEvent.clientY - startY) / scale()
        onResize(dx, dy, base)
      }
      const up = () => {
        document.removeEventListener('pointermove', move)
        document.removeEventListener('pointerup', up)
        document.removeEventListener('pointercancel', up)
      }
      document.addEventListener('pointermove', move)
      document.addEventListener('pointerup', up)
      document.addEventListener('pointercancel', up)
    })
  }
  board.querySelectorAll('[data-poster-photo]').forEach((photoEl) => {
    const item = state.dayPoster.items.find((entry) => entry.id === photoEl.dataset.posterPhoto)
    if (!item) return
    const start = { x: item.x, y: item.y }
    makeDraggable(photoEl, (dx, dy) => {
      item.x = start.x + dx
      item.y = start.y + dy
      photoEl.style.left = `${item.x}px`
      photoEl.style.top = `${item.y}px`
    })
    makeResizable(
      photoEl.querySelector('[data-poster-resize="photo"]'),
      () => item.size,
      (dx, dy, startSize) => {
        item.size = clamp(Math.round(startSize + (dx + dy) / 2), 100, 680)
        photoEl.style.width = `${item.size}px`
        photoEl.style.height = `${item.size}px`
      },
    )
  })
  board.querySelectorAll('[data-poster-name]').forEach((nameEl) => {
    const item = state.dayPoster.items.find((entry) => entry.id === nameEl.dataset.posterName)
    if (!item) return
    const start = { x: item.nameX, y: item.nameY }
    makeDraggable(nameEl, (dx, dy) => {
      item.nameX = start.x + dx
      item.nameY = start.y + dy
      nameEl.style.left = `${item.nameX}px`
      nameEl.style.top = `${item.nameY}px`
    })
    makeResizable(
      nameEl.querySelector('[data-poster-resize="name"]'),
      () => item.nameSize,
      (dx, dy, startSize) => {
        item.nameSize = clamp(Math.round(startSize + (dx + dy) / 3), 16, 72)
        nameEl.style.fontSize = `${item.nameSize}px`
      },
    )
  })
  board.querySelectorAll('[data-poster-tag]').forEach((tagEl) => {
    const item = state.dayPoster.items.find((entry) => entry.id === tagEl.dataset.itemId)
    const tag = item?.tags.find((entry) => entry.id === tagEl.dataset.posterTag)
    if (!tag) return
    const start = { x: tag.x, y: tag.y }
    makeDraggable(
      tagEl,
      (dx, dy) => {
        tag.x = start.x + dx
        tag.y = start.y + dy
        tagEl.style.left = `${tag.x}px`
        tagEl.style.top = `${tag.y}px`
      },
      () => {
        const next = prompt('修改热量标签', tag.text)
        if (next === null) return
        tag.text = next.trim() || tag.text
        const parsed = parseFloat(tag.text)
        if (Number.isFinite(parsed)) tag.kcal = parsed
        const textEl = tagEl.querySelector('.poster-tag-text')
        if (textEl) textEl.textContent = tag.text
        updatePosterTotals()
      },
    )
    makeResizable(
      tagEl.querySelector('[data-poster-resize="tag"]'),
      () => tag.size,
      (dx, dy, startSize) => {
        tag.size = clamp(Math.round(startSize + (dx + dy) / 3), 14, 72)
        applyPosterTagSize(tagEl, tag.size)
      },
    )
  })
  board.querySelectorAll('[data-poster-icon]').forEach((iconEl) => {
    const icon = state.dayPoster.icons.find((entry) => entry.id === iconEl.dataset.posterIcon)
    if (!icon) return
    const start = { x: icon.x, y: icon.y }
    makeDraggable(iconEl, (dx, dy) => {
      icon.x = start.x + dx
      icon.y = start.y + dy
      iconEl.style.left = `${icon.x}px`
      iconEl.style.top = `${icon.y}px`
    })
    makeResizable(
      iconEl.querySelector('[data-poster-resize="icon"]'),
      () => icon.size,
      (dx, dy, startSize) => {
        icon.size = clamp(Math.round(startSize + (dx + dy) / 2), 60, 420)
        iconEl.style.width = `${icon.size}px`
        iconEl.style.height = `${icon.size}px`
      },
    )
  })
}

function openDayPosterEditor() {
  if (!state.day || !state.day.meals.length) {
    toast('今天还没有记录，先记一笔吧')
    return
  }
  state.dayPoster = buildDayPosterState()
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">编辑今日饮食图</h2><p class="sheet-sub">图片和文字可以分开拖动，拖圆点调整大小</p></div>
      <button class="close-btn" data-action="poster-close" aria-label="保存并关闭">×</button>
    </div>
    <div class="sheet-body poster-editor-sheet">
      <div class="poster-editor-viewport" id="poster-viewport">
        <div class="poster-board" id="poster-board" style="height:${state.dayPoster.height}px">${posterBoardHTML()}</div>
      </div>
      <div class="poster-editor-toolbar">
        <div class="poster-palette">
          <span>加图标</span>
          ${POSTER_ICONS.map((item) => `<button type="button" class="poster-palette-btn" data-action="poster-add-icon" data-src="${esc(item.src)}" aria-label="添加${esc(item.label)}"><img src="${esc(item.src)}" alt="" /></button>`).join('')}
        </div>
        <button type="button" class="mini-btn" data-action="poster-reset">重置</button>
      </div>
      <p class="tiny poster-editor-hint">照片、菜名、热量标签、贴纸都可以单独拖动，互不影响；拖圆点调整图片大小或文字字号；点热量标签修改数字；生成图片后会记住这次排版。</p>
    </div>
    <div class="sheet-footer">
      <button class="btn btn-primary btn-block" data-action="poster-export">${icon('check')} 生成图片</button>
    </div>
  `)
  requestAnimationFrame(() => {
    fitPosterEditor()
    bindPosterEditor()
  })
}

function addPosterIcon(src) {
  if (!state.dayPoster || !src) return
  const index = state.dayPoster.icons.length
  state.dayPoster.icons.push({
    id: `picon_${Date.now()}_${index}`,
    src,
    x: 390 + (index % 3) * 70,
    y: 520 + Math.floor(index / 3) * 60,
    size: 120,
  })
  renderPosterBoard()
}

function removePosterIcon(id) {
  if (!state.dayPoster) return
  state.dayPoster.icons = state.dayPoster.icons.filter((icon) => icon.id !== id)
  renderPosterBoard()
}

function resetPosterEditor() {
  state.dayPoster = buildDayPosterState()
  renderPosterBoard()
}

function openGeneratedPosterSheet(poster) {
  state.sharePoster = poster
  state.shareRecipeName = `${currentAppName()}-今日饮食-${state.date}`
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">今日饮食图</h2><p class="sheet-sub">${esc(formatDate(state.date))} · 可以保存或直接分享</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <img class="share-poster" src="${esc(poster)}" alt="今日饮食图片" />
      <div class="action-row" style="margin-top:14px">
        <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享</button>
        <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
      </div>
      <p class="tiny" style="margin:10px 0 0;text-align:center">保存到相册后，发朋友圈或发给朋友都可以。</p>
    </div>
  `)
}

async function exportPosterEditor() {
  const board = document.getElementById('poster-board')
  if (!board || !state.dayPoster) return
  await saveDayPosterLayout()
  if (document.fonts?.ready) await document.fonts.ready
  if (!window.html2canvas) {
    const poster = await generateDayPoster()
    closeSheet()
    openGeneratedPosterSheet(poster)
    return
  }
  const clone = board.cloneNode(true)
  clone.style.transform = 'none'
  clone.style.position = 'fixed'
  clone.style.left = '-20000px'
  clone.style.top = '0'
  clone.style.width = '1080px'
  clone.style.height = `${state.dayPoster.height}px`
  clone.querySelectorAll('.poster-icon-remove, .poster-resize-handle').forEach((element) => element.remove())
  document.body.appendChild(clone)
  try {
    await Promise.all(
      [...clone.querySelectorAll('img')].map(
        (img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.onload = resolve
                img.onerror = resolve
              }),
      ),
    )
    const canvas = await window.html2canvas(clone, {
      backgroundColor: '#fffaf4',
      scale: 1,
      width: 1080,
      height: state.dayPoster.height,
      logging: false,
      useCORS: true,
      windowWidth: 1080,
      windowHeight: state.dayPoster.height,
    })
    const poster = canvas.toDataURL('image/jpeg', 0.92)
    closeSheet()
    openGeneratedPosterSheet(poster)
  } catch {
    toast('生成图片失败，请再试一次')
  } finally {
    clone.remove()
  }
}

async function exportDayImage() {
  if (!state.day || !state.day.meals.length) {
    toast('今天还没有记录，先记一笔吧')
    return
  }
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">导出今日饮食</h2><p class="sheet-sub">正在生成图片…</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成今日饮食图片…</div></div>
  `)
  try {
    const poster = await generateDayPoster()
    state.sharePoster = poster
    state.shareRecipeName = `${currentAppName()}-今日饮食-${state.date}`
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">导出今日饮食</h2><p class="sheet-sub">${esc(formatDate(state.date))} · 图片可保存或直接分享</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <img class="share-poster" src="${esc(poster)}" alt="今日饮食图片" />
        <div class="action-row" style="margin-top:14px">
          <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享</button>
          <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
        </div>
        <p class="tiny" style="margin:10px 0 0;text-align:center">保存到相册后可以随时回看或发给朋友。</p>
      </div>
    `)
  } catch {
    closeSheet()
    toast('图片生成失败，请重试')
  }
}

function summaryItemKcal(item) {
  return Math.round((Number(item.kcal) || 0) * (Number(item.qty) || 1))
}

function summaryTilt(id) {
  const text = String(id || '')
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 997
  }
  return ((hash % 7) - 3) * 1.2
}

function stickerThumbMarkup(item) {
  const image = summaryItemImage(item)
  const cutout = summaryItemIsSticker(item)
  return `<span class="sticker-thumb ${cutout ? 'cutout' : ''}" style="--tilt:${summaryTilt(item.id)}deg">
    ${
      image
        ? `<img src="${esc(image)}" alt="${esc(item.name)}" loading="lazy" />`
        : `<span class="sticker-art">${foodArtSVG(item.name)}</span>`
    }
  </span>`
}

function summaryLongDate(date) {
  const d = parseDateKey(date)
  return `${d.getMonth() + 1}月${d.getDate()}日 周${'日一二三四五六'[d.getDay()]}`
}

function summaryRangeLabel(start, end) {
  const a = parseDateKey(start)
  const b = parseDateKey(end)
  return `${a.getMonth() + 1}.${a.getDate()} - ${b.getMonth() + 1}.${b.getDate()}`
}

async function loadSummaryDays(start, end) {
  const days = []
  let cursor = start
  let guard = 0
  while (cursor <= end && guard < 200) {
    const day = normalizeDay(await kvGet(`day:${cursor}`))
    if (day.meals.length) {
      days.push({ date: cursor, day, total: dayTotals(day).consumed })
    }
    cursor = shiftDate(cursor, 1)
    guard += 1
  }
  return days
}

async function showSummaryTimeline() {
  const token = ++state.summaryToken
  const days = await loadSummaryDays(state.summaryStart, state.summaryEnd)
  if (token !== state.summaryToken || !state.summaryOpen || state.summaryView !== 'timeline') return
  state.summaryDays = days
  const view = document.getElementById('view')
  if (view) view.innerHTML = renderTimeline(days)
}

function summaryModeToggle() {
  const calendar = state.summaryView === 'calendar'
  return `<div class="summary-mode-toggle">
    <button class="${calendar ? '' : 'active'}" data-action="summary-mode" data-mode="timeline">列表</button>
    <button class="${calendar ? 'active' : ''}" data-action="summary-mode" data-mode="calendar">日历</button>
  </div>`
}

async function showSummaryCalendar() {
  const token = ++state.summaryToken
  let year = Number(state.summaryCalYear) || parseDateKey(todayKey()).getFullYear()
  let month = Number.isInteger(state.summaryCalMonth) ? state.summaryCalMonth : parseDateKey(todayKey()).getMonth()
  if (month < 0 || month > 11) month = parseDateKey(todayKey()).getMonth()
  state.summaryCalYear = year
  state.summaryCalMonth = month
  const start = dateKey(new Date(year, month, 1))
  const end = dateKey(new Date(year, month + 1, 0))
  const days = await loadSummaryDays(start, end)
  if (token !== state.summaryToken || !state.summaryOpen || state.summaryView !== 'calendar') return
  state.summaryDays = days
  const view = document.getElementById('view')
  if (view) view.innerHTML = renderSummaryCalendar(days, year, month)
}

function summaryCalendarImages(entry) {
  const seen = new Set()
  const images = []
  for (const meal of MEALS) {
    for (const item of entry.day.meals.filter((mealItem) => mealItem.meal === meal.key)) {
      const src = summaryItemImage(item)
      if (!src || seen.has(src)) continue
      seen.add(src)
      images.push({ src, cutout: summaryItemIsSticker(item) })
    }
  }
  return images
}

function renderSummaryCalendar(days, year, month) {
  const entryMap = new Map(days.map((entry) => [entry.date, entry]))
  const first = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leading = (first.getDay() + 6) % 7
  const trailing = (7 - ((leading + daysInMonth) % 7)) % 7
  const today = todayKey()
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`
  const cells = []

  for (let index = 0; index < leading; index += 1) {
    cells.push('<span class="summary-cal-cell is-blank"></span>')
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${monthKey}-${String(day).padStart(2, '0')}`
    const entry = entryMap.get(key)
    const images = entry ? summaryCalendarImages(entry) : []
    const future = key > today
    const isToday = key === today
    cells.push(`<button type="button" class="summary-cal-cell ${entry ? 'has-entry' : 'is-empty'} ${future ? 'is-future' : ''} ${isToday ? 'is-today' : ''}" data-action="summary-calendar-day" data-date="${key}" ${future ? 'disabled' : ''}>
      <span class="summary-cal-date">${day}${isToday ? '<em>今</em>' : ''}</span>
      <span class="summary-cal-photos">${images
        .map(
          (image) =>
            `<img class="summary-cal-photo ${image.cutout ? 'cutout' : ''}" src="${esc(image.src)}" alt="" loading="lazy" />`,
        )
        .join('')}</span>
      ${entry && !images.length ? `<span class="summary-cal-note">${entry.total} kcal</span>` : ''}
    </button>`)
  }
  for (let index = 0; index < trailing; index += 1) {
    cells.push('<span class="summary-cal-cell is-blank"></span>')
  }

  return `<div class="summary-page summary-calendar-page">
    <header class="summary-head">
      <button class="summary-back" data-action="close-summary" aria-label="返回今日">${icon('left')}</button>
      <div class="summary-title"><p>饮食记录</p><h1>今日汇总</h1></div>
      <div class="summary-actions">
        <button class="summary-week-btn" data-action="weekly-report">周报</button>
      </div>
    </header>
    <div class="summary-range">
      <button class="range-btn" data-action="summary-calendar-prev" aria-label="上个月">${icon('left')}</button>
      <button class="range-mid" data-action="summary-calendar-today">${year}年${month + 1}月</button>
      <button class="range-btn" data-action="summary-calendar-next" aria-label="下个月">${icon('right')}</button>
    </div>
    ${summaryModeToggle()}
    <div class="summary-calendar-card">
      <div class="summary-cal-week">${['一', '二', '三', '四', '五', '六', '日'].map((label) => `<span>周${label}</span>`).join('')}</div>
      <div class="summary-cal-grid">${cells.join('')}</div>
    </div>
  </div>`
}

function renderTimeline(days) {
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const selecting = state.summarySelecting
  const selected = new Set(state.summarySelected.map(String))

  const cards = days
    .slice()
    .reverse()
    .map((entry) => {
      const rowGroups = []
      for (const meal of MEALS) {
        const mealItems = entry.day.meals.filter((item) => item.meal === meal.key)
        for (const group of groupSummaryItems(mealItems)) {
          rowGroups.push({ meal, items: group })
        }
      }
      if (!rowGroups.length) return ''
      const allSelected = rowGroups.every((group) =>
        group.items.every((item) => selected.has(String(item.id))),
      )
      const rows = rowGroups
        .map(({ meal, items }) => {
          const lead = items[0]
          const ids = items.map((item) => String(item.id))
          const isSelected = ids.every((id) => selected.has(id))
          const mealLabel = MEAL_LABELS[meal.key] || '加餐'
          const grouped = items.length > 1
          let info = ''
          if (grouped) {
            const lines = items
              .map(
                (item) =>
                  `<span class="tl-line"><strong>${esc(item.name)}</strong><em>${summaryItemKcal(item)} kcal</em></span>`,
              )
              .join('')
            info = `<span class="tl-info"><span class="tl-meal">${mealLabel}<em>${items.length} 样</em></span>${lines}</span>`
          } else {
            const qty = Number(lead.qty) || 1
            const meta = `${mealLabel}${qty !== 1 ? ` · ${formatQty(qty)} ${esc(lead.unit || '份')}` : ''}`
            info = `<span class="tl-info"><strong>${esc(lead.name)}</strong><span>${meta}</span></span>`
          }
          return `<button class="tl-row ${isSelected ? 'selected' : ''}" data-action="summary-row" data-ids="${ids.join(',')}" data-date="${entry.date}">
            <span class="tl-check ${isSelected ? 'on' : ''}">${isSelected ? icon('check') : ''}</span>
            ${stickerThumbMarkup(lead)}
            ${info}
            ${grouped ? '' : `<span class="tl-kcal">${summaryItemKcal(lead)} kcal</span>`}
          </button>`
        })
        .join('')
      return `<section class="tl-day">
        <button class="tl-day-head" data-action="summary-row-day" data-date="${entry.date}">
          <span class="tl-date">${summaryLongDate(entry.date)}</span>
          <span class="tl-total">合计 <strong>${entry.total}</strong> / ${goal} kcal</span>
          <span class="tl-check day ${allSelected ? 'on' : ''}">${allSelected ? icon('check') : ''}</span>
        </button>
        <div class="tl-rows">${rows}</div>
      </section>`
    })
    .join('')

  const empty = `<div class="empty">
    <div class="empty-icon">${icon('plate')}</div>
    <h3>这段时间还没有记录</h3>
    <p>换个日期看看，或者从今天开始记</p>
    <button class="btn btn-soft btn-sm" data-action="add-record" style="margin-top:6px">${icon('plus')} 记录饮食</button>
  </div>`

  const canForward = state.summaryEnd < todayKey()
  const bar = `<div class="summary-selectbar">
    <span>已选 <strong>${selected.size}</strong> 项</span>
    <button class="btn btn-primary btn-sm" data-action="summary-export-selected" ${
      selected.size ? '' : 'disabled'
    }>生成图片</button>
  </div>`

  return `<div class="summary-page summary-timeline ${selecting ? 'selecting' : ''}">
    <header class="summary-head">
      <button class="summary-back" data-action="close-summary" aria-label="返回今日">${icon('left')}</button>
      <div class="summary-title">
        <p>饮食记录</p>
        <h1>今日汇总</h1>
      </div>
      <div class="summary-actions">
        <button class="summary-week-btn" data-action="weekly-report">周报</button>
        <button class="summary-select-btn" data-action="summary-toggle-select">${selecting ? '取消' : '选择'}</button>
      </div>
    </header>

    <div class="summary-range">
      <button class="range-btn" data-action="summary-range-shift" data-dir="-1" aria-label="往前">${icon('left')}</button>
      <button class="range-mid" data-action="summary-filter">${summaryRangeLabel(state.summaryStart, state.summaryEnd)}</button>
      <button class="range-btn" data-action="summary-range-shift" data-dir="1" aria-label="往后" ${canForward ? '' : 'disabled'}>${icon('right')}</button>
    </div>
    ${summaryModeToggle()}

    ${cards || empty}
    ${bar}
  </div>`
}

function updateSummarySelectionUI() {
  const selected = new Set(state.summarySelected.map(String))
  document.querySelectorAll('.tl-row').forEach((row) => {
    const ids = String(row.dataset.ids || row.dataset.id || '')
      .split(',')
      .filter(Boolean)
    const on = ids.length > 0 && ids.every((id) => selected.has(id))
    row.classList.toggle('selected', on)
    const check = row.querySelector('.tl-check')
    if (check) {
      check.classList.toggle('on', on)
      check.innerHTML = on ? icon('check') : ''
    }
  })
  document.querySelectorAll('.tl-day-head').forEach((head) => {
    const entry = state.summaryDays.find((item) => item.date === head.dataset.date)
    const all = entry
      ? entry.day.meals.length > 0 &&
        entry.day.meals.every((item) => selected.has(String(item.id)))
      : false
    const check = head.querySelector('.tl-check')
    if (check) {
      check.classList.toggle('on', all)
      check.innerHTML = all ? icon('check') : ''
    }
  })
  const count = document.querySelector('.summary-selectbar strong')
  if (count) count.textContent = String(selected.size)
  const exportBtn = document.querySelector('[data-action="summary-export-selected"]')
  if (exportBtn) exportBtn.disabled = selected.size === 0
}

function summaryCalendarHTML() {
  const year = state.summaryCalYear
  const month = state.summaryCalMonth
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = todayKey()
  const start = state.summaryPendingStart
  const end = state.summaryPendingEnd
  const cells = []
  for (let index = 0; index < offset; index += 1) {
    cells.push('<span class="cal-cell empty"></span>')
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = dateKey(new Date(year, month, day))
    const future = date > today
    const inRange = start && end && date >= start && date <= end
    const selected = start === date || end === date
    cells.push(
      `<button class="cal-cell ${inRange ? 'in-range' : ''} ${selected ? 'selected' : ''} ${date === today ? 'today' : ''}" data-action="summary-cal-day" data-date="${date}" ${future ? 'disabled' : ''}>${day}</button>`,
    )
  }

  return `<div class="cal-head">
      <button class="cal-nav" data-action="summary-cal-prev" aria-label="上个月">${icon('left')}</button>
      <strong>${year}年${month + 1}月</strong>
      <button class="cal-nav" data-action="summary-cal-next" aria-label="下个月">${icon('right')}</button>
    </div>
    <div class="cal-week">${['一', '二', '三', '四', '五', '六', '日'].map((label) => `<span>${label}</span>`).join('')}</div>
    <div class="cal-grid">${cells.join('')}</div>
    <p class="cal-note">${
      start
        ? end
          ? `${shortDate(start)} - ${shortDate(end)}`
          : `${shortDate(start)} 起，再点一天选结束`
        : '点一天作为开始日期'
    }</p>`
}

function refreshSummaryCalendar() {
  const box = document.getElementById('summary-calendar')
  if (box) box.innerHTML = summaryCalendarHTML()
}

function openSummaryFilter() {
  state.summaryPendingStart = state.summaryStart
  state.summaryPendingEnd = state.summaryEnd
  const base = parseDateKey(state.summaryEnd || todayKey())
  state.summaryCalYear = base.getFullYear()
  state.summaryCalMonth = base.getMonth()
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">筛选日期</h2><p class="sheet-sub">点开始日期，再点结束日期</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="chips" style="margin-bottom:12px">
        <button class="chip" data-action="summary-quick" data-days="7">最近 7 天</button>
        <button class="chip" data-action="summary-quick" data-days="30">最近 30 天</button>
        <button class="chip" data-action="summary-quick" data-week="this">这周</button>
        <button class="chip" data-action="summary-quick" data-week="last">上周</button>
      </div>
      <div id="summary-calendar">${summaryCalendarHTML()}</div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="summary-apply-filter">查看这段时间</button>
    </div>
  `)
}

async function openWeeklyReport() {
  const today = todayKey()
  const custom = state.summaryRangeCustom
  let start = state.summaryStart
  let end = state.summaryEnd
  let periodLabel = '自定义范围'
  if (!custom) {
    const weekday = (parseDateKey(today).getDay() + 6) % 7
    start = shiftDate(today, -weekday)
    end = shiftDate(start, 6)
    periodLabel = '本周'
  }
  const loadEnd = end > today ? today : end
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">周报</h2><p class="sheet-sub">正在整理${periodLabel}…</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成周报…</div></div>
  `)
  try {
    const days = await loadSummaryDays(start, loadEnd)
    const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
    const recordedMap = new Map(days.map((entry) => [entry.date, entry]))
    const weekDays = []
    let cursor = start
    while (cursor <= loadEnd) {
      const entry = recordedMap.get(cursor)
      weekDays.push({
        date: cursor,
        day: entry?.day || normalizeDay(null),
        total: entry?.total || 0,
        has: Boolean(entry),
      })
      cursor = shiftDate(cursor, 1)
    }
    const items = days.flatMap((entry) =>
      MEALS.flatMap((meal) =>
        entry.day.meals
          .filter((item) => item.meal === meal.key)
          .map((item) => ({ ...item, date: entry.date })),
      ),
    )
    const total = items.reduce((sumValue, item) => sumValue + summaryItemKcal(item), 0)
    const count = items.length
    const recordedDays = days.length
    const avg = recordedDays ? Math.round(total / recordedDays) : 0
    const exerciseDays = days.filter((entry) => (entry.day.exercises || []).length).length
    const exerciseMinutes = days.reduce(
      (sumValue, entry) =>
        sumValue +
        (entry.day.exercises || []).reduce(
          (entrySum, exercise) => entrySum + (Number(exercise.minutes) || 0),
          0,
        ),
      0,
    )
    const exerciseKcal = days.reduce(
      (sumValue, entry) =>
        sumValue +
        (entry.day.exercises || []).reduce(
          (entrySum, exercise) => entrySum + (Number(exercise.kcal) || 0),
          0,
        ),
      0,
    )
    const maxDay = days.slice().sort((a, b) => b.total - a.total)[0] || null
    const maxItem = items.slice().sort((a, b) => summaryItemKcal(b) - summaryItemKcal(a))[0] || null
    const rangeLabel = `${shortDate(start)} - ${shortDate(end)}`
    const weightPoints = weekDays
      .map((weekDay) => ({ date: weekDay.date, kg: analysisWeight(weekDay.day) }))
      .filter((point) => point.kg > 0)
    const firstWeight = weightPoints[0] || null
    const lastWeight = weightPoints[weightPoints.length - 1] || null
    const firstJin = firstWeight ? kgToJin(firstWeight.kg) : null
    const lastJin = lastWeight ? kgToJin(lastWeight.kg) : null
    const weightChangeJin =
      firstWeight && lastWeight
        ? Math.round((firstWeight.kg - lastWeight.kg) * 2 * 10) / 10
        : null
    const weightChangeText =
      weightChangeJin === null
        ? ''
        : weightChangeJin > 0
          ? `瘦了 ${weightChangeJin} 斤`
          : weightChangeJin < 0
            ? `胖了 ${Math.abs(weightChangeJin)} 斤`
            : '体重持平'
    const weightRangeLabel = firstWeight
      ? lastWeight
        ? `${firstJin} 斤 → ${lastJin} 斤`
        : `${firstJin} 斤`
      : '没有记录'
    const weightNote = firstWeight
      ? lastWeight
        ? weightChangeText
        : '再记一次就能看变化'
      : '记录早晨体重后显示'

    const title = maxItem ? `这周的热量担当是「${maxItem.name}」` : '这周还没有记录'
    const body = count
      ? [
          `${periodLabel}记录了 ${recordedDays} 天，一共吃了 ${count} 样东西，合计 ${total} kcal。`,
          `日均 ${avg} kcal，${
            avg > goal
              ? `比目标高 ${avg - goal} kcal`
              : avg < goal
                ? `比目标低 ${goal - avg} kcal`
                : '刚好贴着目标'
          }。`,
          exerciseDays
            ? `其中 ${exerciseDays} 天有运动，共 ${exerciseMinutes} 分钟，消耗 ${exerciseKcal} kcal。`
            : '',
          firstWeight && lastWeight
            ? `体重从 ${firstJin} 斤到 ${lastJin} 斤，${weightChangeText}。`
            : firstWeight
              ? `本周记录体重 ${firstJin} 斤。`
              : '',
          maxDay ? `最“罪恶”的一天是 ${summaryLongDate(maxDay.date)}，当天 ${maxDay.total} kcal。` : '',
          maxItem
            ? `单样热量最高的是${MEAL_LABELS[maxItem.meal] || '加餐'}的「${maxItem.name}」，${summaryItemKcal(maxItem)} kcal。`
            : '',
        ]
          .filter(Boolean)
          .join(' ')
      : `${periodLabel}还没有记录，先记两餐，周报才有内容。`

    const tip = !count
      ? '从今天的一餐开始记录，下周就能看到自己的周报啦。'
      : maxItem && summaryItemKcal(maxItem) >= 400
        ? `下次吃「${maxItem.name}」可以只点半份，或者搭配一份清淡的蔬菜。`
        : avg > goal
          ? `日均比目标高 ${avg - goal} kcal，下周先把饮料换成无糖茶试试。`
          : maxDay && maxDay.total > goal
            ? `最罪恶的那天超出了 ${maxDay.total - goal} kcal，下周那天少点一份主食就好。`
            : '这周热量控制得不错，下周继续保持，记得多喝水。'

    const thumbs = items
      .slice()
      .sort((a, b) => summaryItemKcal(b) - summaryItemKcal(a))
      .slice(0, 3)
      .map((item) => stickerThumbMarkup(item))
      .join('')

    state.weeklyReport = {
      periodLabel,
      rangeLabel,
      start,
      end,
      goal,
      weekDays,
      items,
      total,
      count,
      recordedDays,
      avg,
      exerciseDays,
      exerciseMinutes,
      exerciseKcal,
      firstWeight,
      lastWeight,
      firstJin,
      lastJin,
      weightChangeJin,
      weightChangeText,
      weightRangeLabel,
      weightNote,
      maxDay,
      maxItem,
      title,
      body,
      tip,
    }

    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">周报</h2><p class="sheet-sub">${periodLabel} · ${rangeLabel}</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <article class="weekly-card">
          <div class="weekly-top">
            <div>
              <p class="weekly-kicker">${periodLabel}</p>
              <p class="weekly-line">吃了 <strong>${count}</strong> 样食物</p>
              <p class="weekly-line">日均 <strong>${avg}</strong> kcal</p>
            </div>
            <div class="weekly-thumbs">${thumbs}</div>
          </div>

          <h3 class="weekly-title">${esc(title)}</h3>
          <p class="weekly-text">${esc(body)}</p>

          <div class="weekly-highlights">
            <div class="weekly-highlight">
              <span>最罪恶的一天</span>
              <strong>${maxDay ? esc(summaryLongDate(maxDay.date)) : '还没有'}</strong>
              <small>${maxDay ? `${maxDay.total} kcal` : '记两餐就有了'}</small>
            </div>
            <div class="weekly-highlight">
              <span>热量最高的食物</span>
              <strong>${maxItem ? esc(maxItem.name) : '还没有'}</strong>
              <small>${maxItem ? `${summaryItemKcal(maxItem)} kcal · ${esc(MEAL_LABELS[maxItem.meal] || '加餐')}` : '先记一笔吧'}</small>
            </div>
          </div>

          <div class="weekly-weight">
            <div>
              <span>本周体重</span>
              <strong>${esc(weightRangeLabel)}</strong>
            </div>
            <small>${esc(weightNote)}</small>
          </div>

          <div class="weekly-days">
            <div class="weekly-days-head"><h4>每日记录</h4><span>${rangeLabel}</span></div>
            ${weekDays
              .map((entry) => {
                const mealLines = MEALS.map((meal) => {
                  const mealItems = entry.day.meals.filter((item) => item.meal === meal.key)
                  if (!mealItems.length) return ''
                  const names = mealItems.map((item) => item.name).join('、')
                  const mealKcal = mealItems.reduce((sumValue, item) => sumValue + summaryItemKcal(item), 0)
                  return `<span class="weekly-day-meal"><b>${meal.label}</b><span>${esc(names)}</span><em>${mealKcal} kcal</em></span>`
                })
                  .filter(Boolean)
                  .join('')
                const weekday = '日一二三四五六'[parseDateKey(entry.date).getDay()]
                const exercises = entry.day.exercises || []
                const dayExerciseMinutes = exercises.reduce(
                  (sumValue, exercise) => sumValue + (Number(exercise.minutes) || 0),
                  0,
                )
                const dayExerciseKcal = exercises.reduce(
                  (sumValue, exercise) => sumValue + (Number(exercise.kcal) || 0),
                  0,
                )
                const exerciseText = exercises.length
                  ? `运动：${exercises.map((exercise) => exercise.name).join('、')} · ${dayExerciseMinutes} 分钟${dayExerciseKcal ? ` · -${dayExerciseKcal} kcal` : ''}`
                  : ''
                return `<div class="weekly-day ${entry.has ? '' : 'is-empty'} ${entry.total > goal ? 'over' : ''}">
                  <div class="weekly-day-head">
                    <strong>${shortDate(entry.date)} 周${weekday}</strong>
                    <span>${entry.has ? `${entry.total} kcal · ${entry.day.meals.length} 项` : '没有记录'}</span>
                  </div>
                  ${mealLines ? `<div class="weekly-day-meals">${mealLines}</div>` : ''}
                  ${exerciseText ? `<div class="weekly-day-exercise">${esc(exerciseText)}</div>` : ''}
                </div>`
              })
              .join('')}
          </div>

          <div class="weekly-tip">
            <span>下周小建议</span>
            <p>${esc(tip)}</p>
          </div>

          <p class="weekly-foot">根据本地记录自动生成 · ${rangeLabel}</p>
        </article>
        <button class="btn btn-soft btn-block" style="margin-top:12px" data-action="weekly-export">${icon('download')} 导出周报图片</button>
      </div>
    `)
  } catch {
    closeSheet()
    toast('周报生成失败，请重试')
  }
}

async function exportSelectedSummary() {
  const selected = new Set(state.summarySelected.map(String))
  if (!selected.size) return
  const byMeal = new Map(MEALS.map((meal) => [meal.key, []]))
  const dates = new Set()
  let count = 0
  for (const entry of state.summaryDays) {
    for (const meal of MEALS) {
      for (const item of entry.day.meals) {
        if (item.meal !== meal.key || !selected.has(String(item.id))) continue
        byMeal.get(meal.key).push({ ...item, _date: entry.date })
        dates.add(entry.date)
        count += 1
      }
    }
  }
  const multiDay = dates.size > 1
  const groups = MEALS.map((meal) => {
    const items = (byMeal.get(meal.key) || []).map((item) =>
      multiDay ? { ...item, name: `${shortDate(item._date)} ${item.name}` } : item,
    )
    return {
      label: meal.label,
      items,
      total: items.reduce((sumValue, item) => sumValue + summaryItemKcal(item), 0),
    }
  }).filter((group) => group.items.length)
  if (!groups.length) {
    toast('先选择要导出的记录')
    return
  }
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">生成图片</h2><p class="sheet-sub">正在整理选中的记录…</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成图片…</div></div>
  `)
  try {
    const rangeLabel = summaryRangeLabel(state.summaryStart, state.summaryEnd)
    const rangeDays = Math.max(
      1,
      Math.round(
        (parseDateKey(state.summaryEnd).getTime() - parseDateKey(state.summaryStart).getTime()) / 86400000,
      ) + 1,
    )
    const poster = await generateSelectionPoster(groups, rangeLabel, count, dates.size, rangeDays)
    state.sharePoster = poster
    state.shareRecipeName = `${currentAppName()}-饮食记录-${state.summaryStart}-${state.summaryEnd}`
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">已选 ${count} 项</h2><p class="sheet-sub">${esc(rangeLabel)} · 全部放在一张手账里</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <img class="share-poster" src="${esc(poster)}" alt="饮食记录图片" />
        <div class="action-row" style="margin-top:14px">
          <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享</button>
          <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
        </div>
        <p class="tiny" style="margin:10px 0 0;text-align:center">只会包含你勾选的记录。</p>
      </div>
    `)
  } catch {
    closeSheet()
    toast('图片生成失败，请重试')
  }
}

function renderDaySummary() {
  const day = state.day || normalizeDay(null)
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const totals = dayTotals(day)
  const percent = goal > 0 ? Math.min(100, Math.round((totals.consumed / goal) * 100)) : 0
  const over = totals.consumed > goal
  const legacyPhotos = day.meals.filter(summaryItemHasLegacyPhoto).length
  const restorablePhotos = day.meals.filter(summaryItemCanRestore).length

  const sections = MEALS.map((meal) => {
    const items = day.meals.filter((item) => item.meal === meal.key)
    const total = mealTotal(day, meal.key)
    const groups = groupSummaryItems(items)
    return `<section class="summary-meal">
      <div class="summary-meal-head">
        <h2><span class="meal-icon ${meal.key}">${icon(MEAL_ICONS[meal.key] || 'bowl')}</span>${meal.label}</h2>
        <span>${items.length ? `合计 ${total} kcal` : '还没有记录'}</span>
      </div>
      ${
        items.length
          ? `<div class="summary-grid ${groups.length === 1 ? 'one' : ''}">${groups.map(summaryStickerGroup).join('')}</div>`
          : `<button class="summary-add" data-action="add-meal" data-meal="${meal.key}">${icon('plus')} 记一笔</button>`
      }
    </section>`
  }).join('')

  return `<div class="summary-page">
    <header class="summary-head">
      <button class="summary-back" data-action="close-summary" aria-label="返回饮食时间线">${icon('left')}</button>
      <div class="summary-title">
        <p>${isToday(state.date) ? '今天' : '这一天'}</p>
        <h1>${esc(formatDate(state.date))}</h1>
      </div>
      <button class="summary-export" data-action="export-day" aria-label="导出今日饮食图片">${icon('download')}<span>导出</span></button>
    </header>

    <section class="summary-hero">
      <div class="summary-hero-top">
        <span>总摄入 (kcal)</span>
        <span class="summary-hero-pct">${percent}%</span>
      </div>
      <div class="summary-hero-value"><strong>${totals.consumed}</strong><span>/ ${goal}</span></div>
      <div class="summary-bar"><i style="width:${percent}%"></i></div>
      <div class="summary-hero-foot">
        <span>运动消耗 ${totals.burned} kcal</span>
        <span>${over ? '超出' : '剩余'} ${Math.abs(goal - totals.consumed)} kcal</span>
      </div>
    </section>

    <p class="summary-note">${day.meals.length ? (isToday(state.date) ? '今天吃掉的小贴纸都在这啦' : '这一天吃掉的小贴纸都在这啦') : '今天还没有记录，从第一餐开始吧'}</p>

    ${
      legacyPhotos || restorablePhotos
        ? `<div class="summary-photo-actions">
            ${
              legacyPhotos
                ? `<button class="summary-photo-tip" data-action="stickify-day-photos">${icon('sparkle')} 把 ${legacyPhotos} 张照片变成贴纸</button>`
                : ''
            }
            ${
              restorablePhotos
                ? `<button class="summary-photo-restore" data-action="restore-day-photos">恢复原图</button>`
                : ''
            }
          </div>`
        : ''
    }

    ${sections}
  </div>`
}

function renderToday() {
  const day = state.day
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const waterGoal = Number(state.settings.waterGoal) || DEFAULT_SETTINGS.waterGoal
  const meta = metabolism()
  const totals = dayTotals(day)
  const net = Math.max(0, totals.net)
  const remaining = goal - totals.net
  const percent = goal > 0 ? Math.min(net / goal, 1) : 0
  const circumference = 2 * Math.PI * 54
  const dash = circumference * percent
  const over = totals.net > goal
  const waterPercent = waterGoal > 0 ? Math.min((day.water / waterGoal) * 100, 100) : 0

  const meals = MEALS.map((meal) => {
    const items = day.meals.filter((item) => item.meal === meal.key)
    const total = mealTotal(day, meal.key)
    return `<div class="card meal ${items.length ? '' : 'meal-empty-card'}" ${
      items.length ? '' : `data-action="pick-meal" data-meal="${meal.key}" role="button" tabindex="0"`
    }>
      <div class="meal-head">
        <div class="meal-title">
          <span class="meal-icon ${meal.key}">${icon(MEAL_ICONS[meal.key] || 'bowl')}</span>
          <div><h3>${meal.label}</h3><p>${items.length ? `${items.length} 项 · 可修改热量` : meal.hint}</p></div>
        </div>
        ${
          items.length
            ? `<button class="meal-add" data-action="pick-meal" data-meal="${meal.key}" aria-label="添加${meal.label}">${icon('plus')}</button>`
            : `<span class="meal-state">${icon('plus')} 添加</span>`
        }
      </div>
      ${
        items.length
          ? `<div class="meal-items">${items.map(renderFoodRow).join('')}</div>
             <div class="meal-total">合计 <strong>${total} kcal</strong></div>`
          : ''
      }
    </div>`
  }).join('')

  const exercises = day.exercises.length
    ? day.exercises
        .map(
          (item) => `<div class="swipe-wrap">
            <div class="swipe-bg">左滑删除</div>
            <div class="exercise-row swipe-row" data-swipe="exercise" data-id="${esc(item.id)}">
              <div class="exercise-icon">${icon('dumbbell')}</div>
              <div class="exercise-meta"><p>${esc(item.name)}</p><span>${Number(item.minutes) || 0} 分钟</span></div>
              <span class="exercise-kcal">-${Math.round(Number(item.kcal) || 0)}</span>
              <button class="icon-btn" data-action="edit-exercise" data-id="${esc(item.id)}" aria-label="编辑">${icon('edit')}</button>
              <button class="icon-btn danger" data-action="remove-exercise" data-id="${esc(item.id)}" aria-label="删除">${icon('close')}</button>
            </div>
          </div>`,
        )
        .join('')
    : '<p class="tiny" style="margin:8px 0 0">今天还没有运动打卡</p>'

  const poops = (day.poops || []).slice().sort((a, b) => String(a.time).localeCompare(String(b.time)))
  const poopDayLabel = isToday(state.date) ? '今天' : '这天'
  const poopRows = poops.length
    ? `<div class="poop-list">${poops
        .map((item) => {
          const type = poopTypeInfo(item.type)
          const amount = item.amount ? poopAmountInfo(item.amount) : null
          return `<div class="poop-row" data-action="edit-poop" data-id="${esc(item.id)}">
            <span class="poop-time">${esc(item.time || '--:--')}</span>
            <span class="poop-type" style="--poop-color:${type.color}"><i></i>${type.label}</span>
            ${amount ? `<span class="poop-amount">${amount.label}</span>` : ''}
            <span class="poop-note">${item.note ? esc(item.note) : ''}</span>
            <button class="icon-btn danger" data-action="remove-poop" data-id="${esc(item.id)}" aria-label="删除">${icon('close')}</button>
          </div>`
        })
        .join('')}</div>`
    : `<p class="tiny" style="margin:9px 0 0">${poopDayLabel}还没有记录，顺畅的一天也可以记一笔</p>`

  const morningJin = day.weightMorning ? kgToJin(day.weightMorning) : ''
  const eveningJin = day.weightEvening ? kgToJin(day.weightEvening) : ''
  const todayWeight = analysisWeight(day)
  const weightText = state.lastWeight
    ? `上次${weightBasisLabel()} ${kgToJin(state.lastWeight.weight)} 斤（${shortDate(state.lastWeight.date)}）`
    : todayWeight
      ? '今天已记录'
      : '还没有历史记录'
  const weightDiff =
    state.lastWeight && todayWeight
      ? Math.round((todayWeight - state.lastWeight.weight) * 2 * 10) / 10
      : null

  return `
    <section class="home-hero">
      <div class="home-hero-art ${PHOTO_HERO_STYLES.has(state.heroStyle) ? 'is-photo' : ''}">${homeHeroArt()}</div>
      <button class="hero-switch" data-action="theme-picker" aria-label="更换主题">${icon('shuffle')}<span>换主题</span></button>
      <div class="home-hero-copy">
        <span class="home-hero-brand">${esc(currentAppName())}</span>
        <h1>${isToday(state.date) ? '今天也要好好吃饭' : '补记这一天'}</h1>
        <p>${formatDate(state.date)} · 已摄入 ${totals.consumed} kcal · ${over ? '超出' : '还可以吃'} ${Math.abs(Math.round(remaining))} kcal</p>
      </div>
    </section>

    <div class="home-actions">
      <button class="home-action" data-action="add-record">
        <span class="action-art bowl">${icon('record')}</span>
        <strong>记录饮食</strong>
        <span>RECORD</span>
      </button>
      <button class="home-action" data-action="open-summary">
        <span class="action-art chart">${icon('summary')}</span>
        <strong>今日汇总</strong>
        <span>SUMMARY</span>
      </button>
    </div>

    <div class="meal-shortcuts">
      ${MEALS.map(
        (meal) => `<button class="meal-shortcut" data-action="pick-meal" data-meal="${meal.key}">
          <span class="meal-icon ${meal.key}">${icon(MEAL_ICONS[meal.key] || 'bowl')}</span>
          <span>${meal.label}</span>
        </button>`,
      ).join('')}
    </div>

    <section class="card home-summary">
      <div class="ring-wrap">
        <div class="ring">
          <svg viewBox="0 0 140 140">
            <circle class="ring-track" cx="70" cy="70" r="54"></circle>
            <circle class="ring-value ${over ? 'over' : ''}" cx="70" cy="70" r="54"
              stroke-dasharray="${dash} ${circumference}" stroke-dashoffset="0"
              style="${percent === 0 ? 'opacity:0' : ''}"></circle>
          </svg>
          <div class="ring-center">
            <strong>${Math.round(remaining)}</strong>
            <span>${over ? '超出目标' : '剩余可吃'}</span>
          </div>
        </div>
        <div class="hero-stats">
          <div class="stat"><span>已摄入</span><strong>${totals.consumed} kcal</strong></div>
          <div class="stat"><span>运动消耗</span><strong style="color:var(--mango-deep)">${totals.burned ? `-${totals.burned}` : '0'} kcal</strong></div>
          <div class="stat"><span>每日目标</span><strong>${goal} kcal</strong></div>
        </div>
      </div>
    </section>

    <div class="home-coupons">
      <button class="coupon-card" data-action="tab" data-tab="settings">
        <div class="coupon-icon peach">${icon('flame')}</div>
        <div class="coupon-text">
          <span>基础代谢</span>
          <strong>${meta.bmr} kcal</strong>
        </div>
      </button>
      <button class="coupon-card" data-action="tab" data-tab="settings">
        <div class="coupon-icon lavender">${icon('target')}</div>
        <div class="coupon-text">
          <span>今日目标</span>
          <strong>${goal} kcal</strong>
        </div>
      </button>
    </div>

    <div class="home-section-title">
      <h2>今日记录</h2>
      <span>${day.meals.length} 项</span>
    </div>
    <div class="stack">${meals}</div>

    <div class="card water-card" style="margin-top:12px">
      <div class="water-top">
        <div class="head-with-icon">
          <span class="card-icon blue">${icon('water')}</span>
          <div><h3>饮水</h3><p class="tiny" style="margin:2px 0 0">目标 ${waterGoal} ml</p></div>
        </div>
        <strong>${day.water} <span class="tiny">ml</span></strong>
      </div>
      <div class="water-bar"><div class="water-fill" style="width:${waterPercent}%"></div></div>
      <div class="water-actions">
        ${WATER_STEPS.map((ml) => `<button data-action="water-add" data-ml="${ml}">+${ml}ml</button>`).join('')}
        <button data-action="water-custom">自定义</button>
      </div>
    </div>

    <div class="card poop-card" style="margin-top:12px">
      <div class="card-head">
        <div class="head-with-icon">
          <span class="card-icon brown">${icon('poop')}</span>
          <div><h3>拉屎记录</h3><p class="tiny" style="margin:2px 0 0">${poops.length ? `${poopDayLabel} ${poops.length} 次` : `${poopDayLabel}还没有记录`} · 时间和状态</p></div>
        </div>
        <button class="btn btn-soft btn-sm" data-action="add-poop">${icon('plus')} 记一笔</button>
      </div>
      ${poopRows}
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head">
        <div class="head-with-icon">
          <span class="card-icon mango">${icon('dumbbell')}</span>
          <div><h3>运动打卡</h3><p class="tiny" style="margin:2px 0 0">今日消耗 ${totals.burned} kcal</p></div>
        </div>
        <button class="btn btn-soft btn-sm" data-action="add-exercise">${icon('plus')} 打卡</button>
      </div>
      <div style="margin-top:6px">${exercises}</div>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head">
        <div class="head-with-icon">
          <span class="card-icon lavender">${icon('weight')}</span>
          <div><h3>体重</h3><p class="tiny" style="margin:2px 0 0">${weightText} · 分析口径：${weightBasisLabel()}</p></div>
        </div>
        ${weightDiff !== null ? `<span class="tiny" style="color:${weightDiff > 0 ? 'var(--danger)' : 'var(--mint-deep)'}">${weightDiff > 0 ? '+' : ''}${weightDiff} 斤</span>` : ''}
      </div>
      <div class="weight-dual">
        <label class="weight-field"><span>早晨（斤）</span><input class="input" id="weight-morning-input" type="number" inputmode="decimal" step="0.1" min="40" max="600" value="${morningJin}" placeholder="例如 95" /></label>
        <label class="weight-field"><span>晚上（斤）</span><input class="input" id="weight-evening-input" type="number" inputmode="decimal" step="0.1" min="40" max="600" value="${eveningJin}" placeholder="例如 95.5" /></label>
      </div>
      <div class="weight-actions">
        <span class="tiny">分析统一使用${weightBasisLabel()}体重</span>
        <button class="btn btn-ghost btn-sm" data-action="save-weight">保存</button>
      </div>
    </div>
  `
}
function renderFoodRow(item) {
  const qty = Number(item.qty) || 1
  const kcal = Math.round((Number(item.kcal) || 0) * qty)
  return `<div class="swipe-wrap">
    <div class="swipe-bg">左滑删除</div>
    <div class="food-row swipe-row" data-swipe="food" data-id="${esc(item.id)}">
      <div class="food-info">
        <p class="food-name">${esc(item.name)}</p>
        <p class="food-meta">${formatQty(qty)} ${esc(item.unit || '份')} · ${kcal} kcal</p>
      </div>
      <div class="qty">
        <button data-action="meal-qty" data-id="${esc(item.id)}" data-delta="-0.5" aria-label="减少">−</button>
        <button class="qty-value" data-action="edit-qty" data-id="${esc(item.id)}" aria-label="直接输入数量">${formatQty(qty)}</button>
        <button data-action="meal-qty" data-id="${esc(item.id)}" data-delta="0.5" aria-label="增加">+</button>
      </div>
      <button class="icon-btn" data-action="edit-meal" data-id="${esc(item.id)}" aria-label="编辑热量">${icon('edit')}</button>
      <button class="icon-btn danger" data-action="remove-meal" data-id="${esc(item.id)}" aria-label="删除">${icon('close')}</button>
    </div>
  </div>`
}

async function setDate(date) {
  if (!date) return
  await loadDayAndWeight(date)
  await saveCurrentDayIfNeeded()
}

async function saveCurrentDayIfNeeded() {
  // 只确保 state.day 存在，不主动写入空数据
  if (!state.day) state.day = normalizeDay(null)
}

async function showTrends() {
  const token = ++state.trendToken
  const days = []
  const weekMode = state.trendRange === 7
  const today = todayKey()
  let start = today
  if (weekMode) {
    // 7 天视图固定为本周一 → 本周日
    const weekday = (parseDateKey(today).getDay() + 6) % 7
    start = shiftDate(today, -weekday)
  } else {
    start = shiftDate(today, -(state.trendRange - 1))
  }
  const count = weekMode ? 7 : state.trendRange
  const weekNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  for (let offset = 0; offset < count; offset += 1) {
    const date = shiftDate(start, offset)
    const day = normalizeDay(await kvGet(`day:${date}`))
    const totals = dayTotals(day)
    days.push({
      date,
      label: weekMode ? weekNames[offset] : shortDate(date),
      isToday: date === today,
      day,
      consumed: totals.consumed,
      burned: totals.burned,
      water: Number(day.water) || 0,
      weight: analysisWeight(day) || null,
      minutes: Math.round(sum(day.exercises, (item) => item.minutes)),
      hasData: day.meals.length || day.exercises.length || day.poops.length || day.water || day.weightMorning || day.weightEvening,
    })
  }
  if (token !== state.trendToken || state.tab !== 'trends') return
  const weightSeries = await loadWeightSeries(120)
  if (token !== state.trendToken || state.tab !== 'trends') return
  document.getElementById('view').innerHTML = renderTrends(days, weightSeries)
}

function renderTrends(days, weightSeries = []) {
  const active = days.filter((day) => day.consumed > 0)
  const avgKcal = active.length ? Math.round(sum(active, (day) => day.consumed) / active.length) : 0
  const waterDays = days.filter((day) => day.water > 0)
  const avgWater = waterDays.length
    ? Math.round(sum(waterDays, (day) => day.water) / waterDays.length)
    : 0
  const totalMinutes = Math.round(sum(days, (day) => day.minutes))
  const weighted = days.filter((day) => day.weight)
  const weightChange =
    weighted.length >= 2
      ? Math.round((weighted[weighted.length - 1].weight - weighted[0].weight) * 2 * 10) / 10
      : null
  const goal = Number(state.settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal
  const waterGoal = Number(state.settings.waterGoal) || DEFAULT_SETTINGS.waterGoal
  const maxKcal = Math.max(goal, ...days.map((day) => day.consumed), 1) * 1.08
  const maxWater = Math.max(waterGoal, ...days.map((day) => day.water), 1) * 1.08
  const history = days.filter((day) => day.hasData).slice().reverse()

  return `
    <div class="card" style="margin-top:6px">
      <div class="card-head">
        <h3>每日摄入</h3>
        <div class="segmented">
          <button class="${state.trendRange === 7 ? 'active' : ''}" data-action="trend-range" data-range="7">7 天</button>
          <button class="${state.trendRange === 30 ? 'active' : ''}" data-action="trend-range" data-range="30">30 天</button>
        </div>
      </div>
      ${barChart(days, 'consumed', maxKcal, goal, 'kcal')}
      <div class="chart-legend"><span><i style="background:#5aab8b"></i>达标</span><span><i style="background:var(--danger)"></i>超标</span><span><i class="legend-line"></i>目标 ${goal}</span></div>
      <div class="trend-stats">
        <div class="trend-stat"><span>平均摄入</span><strong>${avgKcal} kcal</strong></div>
        <div class="trend-stat"><span>记录天数</span><strong>${active.length} 天</strong></div>
        <div class="trend-stat"><span>运动合计</span><strong>${totalMinutes} 分钟</strong></div>
        <div class="trend-stat"><span>体重变化</span><strong style="color:${weightChange > 0 ? 'var(--danger)' : 'var(--mint-deep)'}">${weightChange === null ? '—' : `${weightChange > 0 ? '+' : ''}${weightChange} 斤`}</strong></div>
      </div>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>饮水</h3><span class="tiny">日均 ${avgWater} ml / 目标 ${waterGoal} ml</span></div>
      ${barChart(days, 'water', maxWater, waterGoal, 'ml', true)}
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>体重</h3><span class="tiny">${weighted.length ? `${weighted.length} 次${weightBasisLabel()}记录 · 斤` : '还没有记录'}</span></div>
      ${weightChart(days)}
    </div>

    ${goalForecastCard(weightSeries)}

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>历史记录</h3><span class="tiny">点一天可以补记</span></div>
      ${
        history.length
          ? `<div class="history-list">${history
              .map(
                (day) => `<button class="history-row" style="width:100%;text-align:left" data-action="go-date" data-date="${day.date}">
                  <div class="history-date"><strong>${isToday(day.date) ? '今天' : shortDate(day.date)}</strong><span>${formatDate(day.date).split(' ')[1]}</span></div>
                  <div class="history-meta">${day.day.meals.length} 餐 · ${day.water} ml${day.day.poops.length ? ` · 排便 ${day.day.poops.length} 次` : ''}${day.day.weightMorning ? ` · 早 ${kgToJin(day.day.weightMorning)}斤` : ''}${day.day.weightEvening ? ` · 晚 ${kgToJin(day.day.weightEvening)}斤` : ''}</div>
                  <span class="history-kcal">${day.consumed} kcal</span>
                </button>`,
              )
              .join('')}</div>`
          : '<div class="empty"><div class="empty-icon">' + icon('trends') + '</div><h3>还没有历史记录</h3><p>从今天的一餐开始吧</p></div>'
      }
    </div>
  `
}

function barChart(days, key, max, goal, unit, water = false) {
  const hasData = days.some((day) => Number(day[key]) > 0)
  if (!hasData) {
    return `<div class="chart-empty">
      <span>${water ? '还没有饮水记录' : '这段时间还没有记录'}</span>
      <small>${water ? '在首页点一下饮水按钮就能开始' : '从今天的一餐开始记录吧'}</small>
    </div>`
  }
  return `<div class="chart">
    <div class="chart-bars">
      ${days
        .map((day, index) => {
          const value = Number(day[key]) || 0
          const height = clamp((value / max) * 100, value ? 2 : 0, 100)
          const showLabel = days.length <= 10 || index % 5 === 0 || index === days.length - 1
          // 摄入柱：净摄入（摄入 - 运动）不超过目标就算达标，显示绿色
          const burned = water ? 0 : Number(day.burned) || 0
          const net = value - burned
          const tone = water ? 'water' : goal ? (net > goal ? 'over' : 'good') : 'accent'
          const tip = burned
            ? `${day.date} 摄入 ${value} ${unit} · 运动 -${burned} · 净 ${net} ${unit}`
            : `${day.date} ${value} ${unit}`
          return `<div class="bar-col ${day.isToday ? 'today' : ''}" title="${tip}">
            <div class="bar ${tone}" style="height:${height}%"></div>
            <span class="bar-label">${showLabel ? esc(day.label || shortDate(day.date)) : ''}</span>
          </div>`
        })
        .join('')}
      ${goal ? `<div class="goal-line" style="bottom:${clamp((goal / max) * 100, 0, 100)}%"></div>` : ''}
    </div>
  </div>`
}

function weightChart(days) {
  const points = days
    .map((day, index) => (day.weight ? { index, weight: kgToJin(day.weight), date: day.date } : null))
    .filter(Boolean)
  if (points.length < 2) {
    return '<p class="tiny" style="padding:16px 0 4px">至少记录 2 天体重后，才能看到变化曲线。</p>'
  }
  const weights = points.map((point) => point.weight)
  const min = Math.min(...weights) - 0.5
  const max = Math.max(...weights) + 0.5
  const range = max - min || 1
  const coords = points.map((point) => {
    const x = 14 + (point.index / Math.max(days.length - 1, 1)) * 292
    const y = 92 - ((point.weight - min) / range) * 70
    return { x, y, ...point }
  })
  return `<div class="chart" style="margin-top:8px">
    <svg viewBox="0 0 320 108" style="width:100%;height:110px" aria-label="体重趋势">
      <polyline fill="none" stroke="#b85f70" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        points="${coords.map((point) => `${point.x},${point.y}`).join(' ')}"></polyline>
      ${coords
        .map(
          (point) =>
            `<circle cx="${point.x}" cy="${point.y}" r="3" fill="#fff" stroke="#b85f70" stroke-width="2"><title>${point.date} ${point.weight} 斤</title></circle>`,
        )
        .join('')}
      <text x="14" y="104" fill="#b7a1a8" font-size="9">${shortDate(points[0].date)}</text>
      <text x="306" y="104" fill="#b7a1a8" font-size="9" text-anchor="end">${shortDate(points[points.length - 1].date)}</text>
    </svg>
    <div class="chart-legend"><span>${points[0].weight} 斤 → ${points[points.length - 1].weight} 斤</span></div>
  </div>`
}

function recipeSideArt() {
  const sideArt = THEME_SIDE_ART[state.theme]
  if (sideArt) {
    return `<img class="recipe-side-photo" src="${sideArt}" alt="" aria-hidden="true" draggable="false" />`
  }
  return `<svg viewBox="0 0 78 84" aria-hidden="true">
    <circle cx="39" cy="46" r="31" fill="#fff1f3"/>
    <ellipse cx="39" cy="75" rx="19" ry="4" fill="#f4dde2"/>
    <path d="M31 27c-3.4-4 3.4-6.4 0-11M47 27c-3.4-4 3.4-6.4 0-11" stroke="#f0c4cd" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M55 23l9-7M59 25l9-7" stroke="#dfb08c" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M21 46c0-10 8-17 18-17s18 7 18 17z" fill="#fffdf9" stroke="#f2d7dd" stroke-width="2"/>
    <circle cx="33" cy="39" r="1.9" fill="#7d666e"/>
    <circle cx="45" cy="39" r="1.9" fill="#7d666e"/>
    <path d="M35 43.5c1.6 1.8 6.4 1.8 8 0" stroke="#cf8b95" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <circle cx="27" cy="42.5" r="3" fill="#fbd5dc"/>
    <circle cx="51" cy="42.5" r="3" fill="#fbd5dc"/>
    <path d="M15 46h48a24 24 0 0 1-48 0z" fill="#fffdf9" stroke="#f2d7dd" stroke-width="2"/>
    <path d="M19 52h40" stroke="#f8e6ea" stroke-width="2"/>
    <path d="M13.5 27.5l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#f7c5cc"/>
  </svg>`
}

function renderRecipes() {
  const category = state.recipeCategory || '全部'
  const categories = ['全部', ...recipeCategoryLabels()]
  return `
    <div class="recipe-page">
      <label class="search-box recipe-search">${icon('search')}<input class="input" id="recipe-search" value="${esc(state.recipeSearch)}" placeholder="搜索菜名、食材、标签" autocomplete="off" /></label>
      <div class="recipe-body">
        <div class="recipe-side">
          <div class="recipe-side-art" aria-hidden="true">${recipeSideArt()}</div>
          <aside class="recipe-rail">
            ${categories
              .map((label) => {
                const active = category === label
                const color =
                  state.theme === 'ink'
                    ? '#f6ecda'
                    : label === '全部'
                      ? 'var(--primary-soft)'
                      : categoryColor(label)
                return `<button class="rail-item ${active ? 'active' : ''}" data-action="recipe-category" data-category="${esc(label)}">
                  <span class="rail-icon" style="background:${esc(color)}">${icon(label === '全部' ? 'all' : categoryIconName(label))}</span>
                  <span class="rail-label">${esc(label)}</span>
                </button>`
              })
              .join('')}
            <button class="rail-manage" data-action="manage-categories">${icon('settings')}<span>管理</span></button>
          </aside>
        </div>
        <section class="recipe-main">
          <div class="recipe-actions">
            <button class="btn btn-primary btn-sm" data-action="recipe-add">${icon('plus')} 添加</button>
            <button class="btn btn-soft btn-sm" data-action="random-picker" ${state.recipes.length ? '' : 'disabled'}>${icon('shuffle')} 转盘</button>
          </div>
          <button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px" data-action="share-all-recipes" ${state.recipes.length ? '' : 'disabled'}>${icon('share')} 分享全部菜谱</button>
          <div id="recipe-results">${recipeResultsHTML()}</div>
        </section>
      </div>
    </div>
  `
}

function recipeResultsHTML() {
  const category = state.recipeCategory || '全部'
  const keyword = state.recipeSearch.trim().toLowerCase()
  const filtered = state.recipes.filter((recipe) => {
    if (category !== '全部' && recipeCategory(recipe) !== category) return false
    if (!keyword) return true
    const haystack = [
      recipe.name,
      ...(recipe.tags || []),
      ...(recipe.versions || []).flatMap((version) => [
        version.label,
        ...(version.ingredients || []).map((item) => item.name),
      ]),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })

  if (!filtered.length) {
    const title = keyword
      ? '没有找到相关菜品'
      : state.recipes.length
        ? `「${esc(category)}」还没有菜`
        : '还没有菜谱'
    const description = keyword
      ? '换个食材或关键词试试，比如「番茄」「鸡胸肉」'
      : state.recipes.length
        ? '换个分类看看，或者添加一道新菜'
        : '拍下你做过的菜，下次不知道吃什么就来这里看看'
    return `<div class="empty">
      <div class="empty-icon">${icon('recipes')}</div>
      <h3>${title}</h3>
      <p>${description}</p>
      <button class="btn btn-soft btn-sm" data-action="recipe-add" style="margin-top:6px">${icon('plus')} 添加菜品</button>
    </div>`
  }

  return `<div class="recipe-list">${filtered
    .map((recipe) => {
      const categoryLabel = recipeCategory(recipe)
      const calories = recipeCalories(recipe)
      const price = recipePrice(recipe)
      const versions = recipe.versions || []
      const primary = recipePrimaryVersion(recipe)
      const ingredients = primary?.ingredients || recipe.ingredients || []
      const description = ingredients.length
        ? ingredients
            .slice(0, 3)
            .map((item) => `${item.name}${item.amount ? ` ${item.amount}${item.unit}` : ''}`)
            .join(' · ')
        : primary?.note || recipe.note || '还没有填写食材'
      return `<div class="recipe-list-row">
        <button class="recipe-thumb" data-action="view-recipe" data-id="${recipe.id}" aria-label="${esc(recipe.name)}">
          ${
            recipe.image
              ? `<img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" loading="lazy" />`
              : `<div class="rc-placeholder">${icon('image')}</div>`
          }
        </button>
        <div class="recipe-list-info">
          <button class="recipe-list-name" data-action="view-recipe" data-id="${recipe.id}">${esc(recipe.name)}</button>
          <p class="recipe-list-desc">${esc(description)}</p>
          <div class="recipe-list-meta">
            <span class="rc-cat" style="background:${esc(categoryColor(categoryLabel))};color:var(--ink)">${esc(categoryLabel)}</span>
            <span class="rc-kcal">${calories} kcal${recipe.caloriesEstimated ? ' · 参考' : ''}</span>
            ${price > 0 ? `<span class="rc-price">¥${formatMoney(price)}</span>` : ''}
            ${versions.length > 1 ? `<span class="rc-versions">${versions.length} 种做法</span>` : ''}
          </div>
        </div>
        <button class="recipe-select" data-action="view-recipe" data-id="${recipe.id}">查看</button>
      </div>`
    })
    .join('')}</div>`
}
function openMealChooser() {
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">记录饮食</h2><p class="sheet-sub">先选一餐，再选食物或菜谱</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="meal-choice-grid">
        ${MEALS.map(
          (meal) => `<button class="meal-choice" data-action="pick-meal" data-meal="${meal.key}">
            <span class="meal-icon ${meal.key}">${icon(MEAL_ICONS[meal.key] || 'bowl')}</span>
            <strong>${meal.label}</strong>
            <span>${meal.hint}</span>
          </button>`,
        ).join('')}
      </div>
    </div>
  `)
}

async function openCopyMealPicker() {
  const targetMeal = state.modalMeal || 'breakfast'
  const days = []
  let cursor = state.date
  for (let index = 0; index < 30; index += 1) {
    const day = cursor === state.date ? state.day : normalizeDay(await kvGet(`day:${cursor}`))
    if (day?.meals?.length) days.push({ date: cursor, day })
    cursor = shiftDate(cursor, -1)
  }
  const content = days.length
    ? days
        .map(
          (entry) => `<section class="copy-day">
            <div class="copy-day-head">
              <strong>${formatDate(entry.date)}</strong>
              <span>${entry.date === state.date ? '今天' : ''}</span>
            </div>
            <div class="copy-meal-grid">
              ${MEALS.map((meal) => {
                const items = entry.day.meals.filter((item) => item.meal === meal.key)
                const total = items.reduce((sumValue, item) => sumValue + summaryItemKcal(item), 0)
                const current = entry.date === state.date && meal.key === targetMeal
                const disabled = !items.length || current
                const names = items.slice(0, 3).map((item) => item.name).join('、')
                return `<button class="copy-meal ${disabled ? 'disabled' : ''}" data-action="copy-meal" data-date="${entry.date}" data-meal="${meal.key}" ${disabled ? 'disabled' : ''}>
                  <span class="copy-meal-top"><span>${meal.label}</span>${current ? '<em>当前</em>' : ''}</span>
                  <span class="copy-meal-meta">${items.length ? `${items.length} 项 · ${total} kcal` : '没有记录'}</span>
                  <span class="copy-meal-names">${items.length ? `${esc(names)}${items.length > 3 ? '…' : ''}` : ' '}</span>
                </button>`
              }).join('')}
            </div>
          </section>`,
        )
        .join('')
    : '<div class="empty"><div class="empty-icon">' + icon('copy') + '</div><h3>还没有可复制的记录</h3><p>最近 30 天有记录后，就能直接复制</p></div>'

  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">复制之前的一餐</h2><p class="sheet-sub">复制到 ${formatDate(state.date)} ${MEAL_LABELS[targetMeal]}</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body copy-body">${content}</div>
  `)
}

async function copyMealFrom(date, mealKey) {
  const targetMeal = state.modalMeal || 'breakfast'
  if (date === state.date && mealKey === targetMeal) {
    toast('这就是当前这一餐')
    return
  }
  const sourceDay = date === state.date ? state.day : normalizeDay(await kvGet(`day:${date}`))
  const items = sourceDay.meals.filter((item) => item.meal === mealKey)
  if (!items.length) {
    toast('这一餐没有记录')
    return
  }
  const copies = items.map((item) => ({
    ...item,
    id: uid(),
    meal: targetMeal,
  }))
  state.day.meals.push(...copies)
  await saveCurrentDay()
  await recordFoodUsage(
    copies.filter((item) => !item.recipeId).map((item) => item.name),
    targetMeal,
  )
  closeSheet()
  render()
  toast(`已复制 ${copies.length} 项到${MEAL_LABELS[targetMeal]}`)
}

function currentClock() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function openPoopEditor(id = null) {
  const existing = (state.day.poops || []).find((item) => String(item.id) === String(id))
  state.editingPoopId = existing ? String(existing.id) : null
  state.poopType = existing?.type || 'smooth'
  state.poopAmount = existing?.amount ? poopAmountInfo(existing.amount).key : 'normal'
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">${existing ? '编辑拉屎记录' : '记录拉屎'}</h2><p class="sheet-sub">${formatDate(state.date)} · 记一下时间和状态</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>时间</span><input class="input" id="poop-time" type="time" value="${esc(existing?.time || currentClock())}" /></label>
      <p class="field-label" style="margin-top:14px">状态</p>
      <div class="poop-type-grid">
        ${POOP_TYPES.map(
          (type) => `<button class="poop-type-choice ${state.poopType === type.key ? 'active' : ''}" data-action="poop-type" data-type="${type.key}" style="--poop-color:${type.color}">
            <span class="poop-type-dot"></span>
            <strong>${type.label}</strong>
            <small>${type.hint}</small>
          </button>`,
        ).join('')}
      </div>
      <p class="field-label" style="margin-top:14px">量</p>
      <div class="poop-amount-grid">
        ${POOP_AMOUNTS.map(
          (amount) => `<button class="chip ${state.poopAmount === amount.key ? 'active' : ''}" data-action="poop-amount" data-amount="${amount.key}">${amount.label}</button>`,
        ).join('')}
      </div>
      <label class="field" style="margin-top:14px"><span>备注（可不填）</span><input class="input" id="poop-note" maxlength="40" value="${esc(existing?.note || '')}" placeholder="例如：有点费力 / 颜色偏深" /></label>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-poop">${icon('check')} 保存</button>
    </div>
  `)
}

async function savePoop() {
  const time = document.getElementById('poop-time')?.value
  if (!/^\d{2}:\d{2}$/.test(String(time || ''))) {
    toast('请选择时间')
    return
  }
  const note = String(document.getElementById('poop-note')?.value || '').trim().slice(0, 40)
  const type = poopTypeInfo(state.poopType).key
  const amount = poopAmountInfo(state.poopAmount).key
  if (!Array.isArray(state.day.poops)) state.day.poops = []
  const existing = state.editingPoopId
    ? state.day.poops.find((item) => String(item.id) === String(state.editingPoopId))
    : null
  if (existing) {
    existing.time = time
    existing.type = type
    existing.amount = amount
    existing.note = note
  } else {
    state.day.poops.push({ id: uid(), time, type, amount, note })
  }
  state.day.poops.sort((a, b) => String(a.time).localeCompare(String(b.time)))
  await saveCurrentDay()
  closeSheet()
  render()
  toast(existing ? '拉屎记录已更新' : '已记录拉屎')
}

async function removePoop(id) {
  if (!confirm('删除这条拉屎记录？')) return
  state.day.poops = (state.day.poops || []).filter((item) => String(item.id) !== String(id))
  await saveCurrentDay()
  render()
  toast('已删除拉屎记录')
}

function openFoodModal(mealKey) {
  state.modalMeal = mealKey
  state.foodQuery = ''
  state.recipePickSearch = ''
  state.foodSource = 'food'
  const meal = MEALS.find((item) => item.key === mealKey) || MEALS[0]
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">添加${meal.label}</h2><p class="sheet-sub">食物向左滑可删除；热量和数量稍后都能改</p></div>
      <div class="sheet-head-actions">
        <button class="mini-btn" data-action="copy-previous-meal">${icon('copy')} 复制之前</button>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
    </div>
    <div class="sheet-body">
      <div class="segmented food-source-tabs">
        <button class="active" data-action="food-source" data-source="food">食物</button>
        <button data-action="food-source" data-source="recipe">菜谱</button>
      </div>
      <div id="food-panel">${foodPanel()}</div>
    </div>
  `)
  setTimeout(bindSwipeRows, 0)
}

function foodPanel() {
  if (state.foodSource === 'recipe') {
    return recipePickPanel()
  }
  const common = commonFoods()
  return `
    <label class="search-box">${icon('search')}<input class="input" id="food-search" value="${esc(state.foodQuery)}" placeholder="搜索食物，如 米饭、鸡蛋、奶茶" autocomplete="off" /></label>
    ${
      common.length
        ? `<div class="food-common-block">
            <span class="food-common-title">常用</span>
            <div class="chips food-common-chips">${common
              .map((name) => `<button class="chip" data-action="pick-food" data-name="${esc(name)}">${esc(name)}</button>`)
              .join('')}</div>
          </div>`
        : ''
    }
    <div class="food-list" id="food-list">${foodOptions(state.foodQuery)}</div>
    <div class="custom-block">
      <button class="btn btn-soft btn-block" data-action="custom-food">${icon('plus')} 自定义食物</button>
    </div>
  `
}

function commonFoods(meal = state.modalMeal, limit = 8) {
  const available = new Set(allFoods().map((food) => food.name))
  const hidden = new Set(state.hiddenFoods)
  const mealKey = MEALS.some((item) => item.key === meal) ? meal : state.modalMeal
  const used = Object.entries(state.foodUsage || {})
    .filter(
      ([name, entry]) =>
        available.has(name) && !hidden.has(name) && entry && typeof entry === 'object',
    )
    .sort((a, b) => {
      const mealDiff =
        (Number(b[1].meals?.[mealKey]) || 0) - (Number(a[1].meals?.[mealKey]) || 0)
      if (mealDiff) return mealDiff
      return (
        (Number(b[1].count) || 0) - (Number(a[1].count) || 0) ||
        (Number(b[1].lastUsed) || 0) - (Number(a[1].lastUsed) || 0)
      )
    })
    .map(([name]) => name)
  const recent = state.recentFoods
    .filter((food) => available.has(food.name) && !hidden.has(food.name))
    .map((food) => food.name)
  return [...new Set([...used, ...recent])].slice(0, limit)
}

async function recordFoodUsage(names, meal = state.modalMeal) {
  const available = new Set(allFoods().map((food) => food.name))
  const list = names.map((name) => String(name || '')).filter((name) => available.has(name))
  if (!list.length) return
  const mealKey = MEALS.some((item) => item.key === meal) ? meal : 'snack'
  const next = { ...(state.foodUsage || {}) }
  const now = Date.now()
  for (const name of list) {
    const previous = next[name]
    const meals = previous?.meals && typeof previous.meals === 'object' ? previous.meals : {}
    next[name] = {
      count: (Number(previous?.count) || 0) + 1,
      lastUsed: now,
      meals: {
        ...meals,
        [mealKey]: (Number(meals[mealKey]) || 0) + 1,
      },
    }
  }
  state.foodUsage = next
  await kvSet('foodUsage', next)
}

async function buildFoodUsageFromHistory() {
  const available = new Set(allFoods().map((food) => food.name))
  const keys = (await kvKeys('day:')).sort().slice(-90)
  const usage = {}
  for (const key of keys) {
    const day = normalizeDay(await kvGet(key))
    const lastUsed = Date.parse(key.slice(4)) || 0
    for (const item of day.meals) {
      const name = String(item.name || '')
      if (item.recipeId || !available.has(name)) continue
      const entry = usage[name] || { count: 0, lastUsed: 0, meals: {} }
      entry.count += 1
      entry.lastUsed = Math.max(entry.lastUsed, lastUsed)
      entry.meals[item.meal] = (Number(entry.meals[item.meal]) || 0) + 1
      usage[name] = entry
    }
  }
  return usage
}

function recipePickPanel() {
  return `<label class="search-box" style="margin-bottom:12px">${icon('search')}<input class="input" id="recipe-pick-search" value="${esc(state.recipePickSearch)}" placeholder="搜索菜谱、食材" autocomplete="off" /></label>
    <div id="recipe-pick-list">${recipePickListHTML()}</div>`
}

function recipePickListHTML() {
  if (!state.recipes.length) {
    return `<div class="empty">
      <div class="empty-icon">${icon('recipes')}</div>
      <h3>还没有菜谱</h3>
      <p>先去「菜谱」页添加几道菜，再回来选择</p>
    </div>`
  }
  const keyword = state.recipePickSearch.trim().toLowerCase()
  const recipes = state.recipes.filter((recipe) => {
    if (!keyword) return true
    const haystack = [
      recipe.name,
      ...(recipe.tags || []),
      ...(recipe.versions || []).flatMap((version) => [
        version.label,
        ...(version.ingredients || []).map((item) => item.name),
      ]),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })
  if (!recipes.length) {
    return `<div class="empty">
      <div class="empty-icon">${icon('search')}</div>
      <h3>没有找到相关菜品</h3>
      <p>换个食材或关键词试试</p>
    </div>`
  }
  return `<div class="recipe-pick-list">${recipes
    .map((recipe) => {
      const category = recipeCategory(recipe)
      const calories = recipeCalories(recipe)
      const price = recipePrice(recipe)
      return `<button class="recipe-pick" data-action="pick-recipe" data-id="${recipe.id}">
        <div class="rp-img">${
          recipe.image
            ? `<img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" loading="lazy" />`
            : `<div class="rc-placeholder">${icon('image')}</div>`
        }</div>
        <div class="rp-info">
          <p>${esc(recipe.name)}</p>
          <span>${esc(category)} · ${calories} kcal / 份${recipe.caloriesEstimated ? ' · 参考' : ''}${price > 0 ? ` · ¥${formatMoney(price)}` : ''}</span>
        </div>
        <span class="rp-plus">+</span>
      </button>`
    })
    .join('')}</div>`
}
function refreshFoodPanel(options = {}) {
  const panel = document.getElementById('food-panel')
  const scroller = panel ? panel.closest('.sheet-body') : null
  const scrollTop = scroller ? scroller.scrollTop : 0
  if (panel) panel.innerHTML = foodPanel()
  document.querySelectorAll('.food-source-tabs button').forEach((button) => {
    button.classList.toggle('active', button.dataset.source === state.foodSource)
  })
  bindSwipeRows()
  // 删除后保持当前滚动位置，方便继续删；只有搜索时才把光标放回搜索框
  if (scroller) scroller.scrollTop = scrollTop
  if (options.focus !== false && state.foodSource === 'food') {
    setTimeout(() => {
      const search = document.getElementById('food-search')
      if (search) search.focus({ preventScroll: true })
    }, 30)
  }
}
function foodOptions(query) {
  const keyword = String(query || '').trim().toLowerCase()
  const foods = allFoods().filter((food) => {
    if (!keyword) return true
    return food.name.toLowerCase().includes(keyword) || String(food.cat || '').toLowerCase().includes(keyword)
  })
  if (!foods.length) {
    return '<p class="tiny" style="padding:18px 4px">没有找到，试试自定义食物。</p>'
  }
  return foods
    .slice(0, 80)
    .map((food) => {
      const kcal = Math.round(Number(food.kcal) || 0)
      const unit = esc(food.unit || '份')
      return `<div class="swipe-wrap">
        <div class="swipe-bg">左滑删除</div>
        <div class="food-option swipe-row" data-swipe="food-db" data-id="${esc(food.name)}">
          <button class="food-add" data-action="pick-food" data-name="${esc(food.name)}">
            <span class="name">${esc(food.name)}<span class="cat">${esc(food.cat || '')}</span></span>
            <span class="kcal">${kcal} kcal / ${unit}</span>
          </button>
          <button class="food-edit-btn" data-action="edit-food-kcal" data-name="${esc(food.name)}" aria-label="编辑食物">${icon('edit')}</button>
        </div>
      </div>`
    })
    .join('')
}

function refreshFoodList() {
  const list = document.getElementById('food-list')
  if (list) list.innerHTML = foodOptions(state.foodQuery)
  bindSwipeRows()
}

function openCustomFood(name = '') {
  const existing = name ? allFoods().find((food) => food.name === name) : null
  const builtIn = existing ? FOODS.some((food) => food.name === existing.name) : false
  state.editingCustomFoodName = existing?.name || null
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">${existing ? '编辑食物' : '自定义食物'}</h2><p class="sheet-sub">${existing ? '名称、一份的份量和热量都可以修改' : '填一整份的热量，之后可以重复使用'}</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>食物名称</span><input class="input" id="custom-food-name" value="${esc(existing?.name || '')}" placeholder="例如：妈妈做的番茄牛腩" maxlength="30" /></label>
      <div class="form-grid">
        <label class="field"><span>一份的份量</span><input class="input" id="custom-food-unit" value="${esc(existing?.unit || '')}" placeholder="份 / 碗 / 个" maxlength="10" /></label>
        <label class="field"><span>热量（kcal）</span><input class="input" id="custom-food-kcal" type="number" inputmode="numeric" min="1" max="5000" value="${existing ? Math.round(Number(existing.kcal) || 0) : ''}" placeholder="350" /></label>
      </div>
      ${builtIn ? '<p class="tiny" style="margin:8px 0 0">保存后会覆盖本地显示，不会修改系统内置数据。</p>' : ''}
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-custom-food">${icon('check')} ${existing ? '保存修改' : '保存并返回'}</button>
    </div>
  `)
}

function openExerciseModal() {
  const exercises = allExercises()
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">运动打卡</h2><p class="sheet-sub">选择运动，再填时长</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="food-list">
        ${exercises
          .map(
            (exercise) => `<button class="food-option" data-action="pick-exercise" data-name="${esc(exercise.name)}">
              <span class="name">${esc(exercise.name)}</span>
              <span class="kcal">${Math.round(Number(exercise.kcal30) || 0)} kcal / 30 分钟</span>
            </button>`,
          )
          .join('')}
      </div>
      <div class="custom-block">
        <button class="btn btn-soft btn-block" data-action="custom-exercise">${icon('plus')} 自定义运动</button>
      </div>
    </div>
  `)
}

function openExerciseDetail(name) {
  const exercise = allExercises().find((item) => item.name === name)
  if (!exercise) return
  state.modalExercise = exercise
  state.exerciseKcalManual = false
  const kcal = Math.round((Number(exercise.kcal30) || 0) * 1)
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">${esc(exercise.name)}</h2><p class="sheet-sub">时长和消耗都可以手动调整</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="form-grid">
        <label class="field"><span>时长（分钟）</span><input class="input" id="exercise-minutes" type="number" inputmode="numeric" min="1" max="600" value="30" /></label>
        <label class="field"><span>预计消耗（kcal）</span><input class="input" id="exercise-kcal-input" type="number" inputmode="numeric" min="0" max="5000" value="${kcal}" /></label>
      </div>
      <p class="tiny" style="margin-top:8px">改时长会自动估算，直接改消耗则以你填的为准。</p>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-exercise" data-name="${esc(exercise.name)}">${icon('check')} 加入打卡</button>
    </div>
  `)
}

function openCustomExercise() {
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">自定义运动</h2><p class="sheet-sub">填 30 分钟大约消耗的热量</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>运动名称</span><input class="input" id="custom-exercise-name" placeholder="例如：跳操" maxlength="20" /></label>
      <label class="field"><span>30 分钟消耗（kcal）</span><input class="input" id="custom-exercise-kcal" type="number" inputmode="numeric" min="1" max="2000" placeholder="200" /></label>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-custom-exercise">${icon('check')} 保存并返回</button>
    </div>
  `)
}

function openCategoryManager() {
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">菜谱分类</h2><p class="sheet-sub">上下箭头调整顺序，也可以重命名、添加分类和改标签颜色</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="category-manage-list">
        ${state.recipeCategories
          .map(
            (item, index) => `<div class="category-manage-row">
              <span class="cat-dot" style="background:${esc(item.color)}"></span>
              <div class="cm-info"><p>${esc(item.label)}</p><span class="tiny">${categoryRecipeCount(item.label)} 道菜</span></div>
              <button class="icon-btn reorder-btn" data-action="move-category" data-label="${esc(item.label)}" data-dir="-1" ${index === 0 ? 'disabled' : ''} aria-label="上移分类">${icon('up')}</button>
              <button class="icon-btn reorder-btn" data-action="move-category" data-label="${esc(item.label)}" data-dir="1" ${index === state.recipeCategories.length - 1 ? 'disabled' : ''} aria-label="下移分类">${icon('down')}</button>
              <button class="icon-btn" data-action="edit-category" data-label="${esc(item.label)}" aria-label="编辑分类">${icon('edit')}</button>
              <button class="icon-btn danger" data-action="delete-category" data-label="${esc(item.label)}" aria-label="删除分类">${icon('trash')}</button>
            </div>`,
          )
          .join('')}
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:14px" data-action="add-category">${icon('plus')} 添加分类</button>
    </div>
  `)
}

function openCategoryForm(label) {
  const existing = label ? categoryDefinition(label) : null
  state.editingCategoryLabel = existing?.label || null
  const color =
    existing?.color ||
    RECIPE_CATEGORIES[state.recipeCategories.length % RECIPE_CATEGORIES.length].color
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">${existing ? '编辑分类' : '添加分类'}</h2><p class="sheet-sub">分类名称和标签颜色</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>分类名称</span><input class="input" id="category-name" value="${esc(existing?.label || '')}" maxlength="10" placeholder="例如：凉菜、烘焙" /></label>
      <label class="field"><span>标签颜色</span>
        <div class="color-row">
          <input id="category-color" type="color" value="${esc(color)}" />
          <span class="tiny">不同分类会用不同颜色显示</span>
        </div>
      </label>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-category">${icon('check')} 保存分类</button>
    </div>
  `)
}

async function saveCategory() {
  const name = document.getElementById('category-name')?.value.trim()
  const color = document.getElementById('category-color')?.value || '#e8d5e0'
  if (!name) {
    toast('请填写分类名称')
    return
  }
  const original = state.editingCategoryLabel
  if (state.recipeCategories.some((item) => item.label === name && item.label !== original)) {
    toast('这个分类名称已经存在')
    return
  }
  if (original) {
    const target = categoryDefinition(original)
    if (name !== original) {
      for (const recipe of state.recipes) {
        if (recipeCategory(recipe) === original) {
          recipe.category = name
          await saveRecipe({ ...recipe })
        }
      }
      if (state.recipeCategory === original) state.recipeCategory = name
    }
    if (target) {
      target.label = name
      target.color = color
    }
  } else {
    state.recipeCategories.push({ label: name, kcal: 250, color })
  }
  await kvSet('recipeCategories', state.recipeCategories)
  state.recipes = (await listRecipes()).map(normalizeRecipe).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  state.editingCategoryLabel = null
  render()
  openCategoryManager()
  toast(original ? '分类已更新' : '分类已添加')
}

async function deleteCategory(label) {
  const count = categoryRecipeCount(label)
  if (count > 0) {
    toast(`「${label}」下还有 ${count} 道菜，先改掉菜品的分类`)
    return
  }
  if (state.recipeCategories.length <= 1) {
    toast('至少要保留一个分类')
    return
  }
  state.recipeCategories = state.recipeCategories.filter((item) => item.label !== label)
  if (state.recipeCategory === label) state.recipeCategory = '全部'
  await kvSet('recipeCategories', state.recipeCategories)
  render()
  openCategoryManager()
  toast('分类已删除')
}

async function moveCategory(label, dir) {
  const index = state.recipeCategories.findIndex((item) => item.label === label)
  const next = index + (Number(dir) < 0 ? -1 : 1)
  if (index < 0 || next < 0 || next >= state.recipeCategories.length) return
  const list = state.recipeCategories.slice()
  const [item] = list.splice(index, 1)
  list.splice(next, 0, item)
  state.recipeCategories = list
  await kvSet('recipeCategories', list)
  render()
  openCategoryManager()
}

function ingredientRowMarkup(item = {}) {
  const unit = item.unit === '个' ? '个' : 'g'
  return `<div class="ingredient-row">
    <input class="input ing-name" value="${esc(item.name || '')}" placeholder="食材，如 番茄" maxlength="20" />
    <input class="input ing-amount" type="number" inputmode="decimal" min="0" max="5000" step="0.1" value="${Number(item.amount ?? item.grams) || ''}" placeholder="数量" />
    <select class="input ing-unit" aria-label="单位">
      <option value="g" ${unit === 'g' ? 'selected' : ''}>g</option>
      <option value="个" ${unit === '个' ? 'selected' : ''}>个</option>
    </select>
    <input class="input ing-price" type="number" inputmode="decimal" min="0" max="99999" step="0.01" value="${Number(item.price) || ''}" placeholder="价格" aria-label="价格（元）" />
    <button type="button" class="icon-btn danger" data-action="remove-ingredient" aria-label="删除食材">${icon('close')}</button>
  </div>`
}

function setRecipeKcalHint(estimated) {
  const hint = document.getElementById('recipe-kcal-hint')
  if (hint) {
    hint.textContent = estimated
      ? '已按常见菜品/分类填入参考值，可以手动修改。'
      : '手动填写的热量。'
  }
}

function blankRecipeDraft() {
  const category = '荤菜'
  const version = {
    id: createRecipeVersionId(),
    label: '做法 1',
    calories: categoryDefaultKcal(category),
    caloriesEstimated: true,
    time: 0,
    difficulty: '',
    servings: 0,
    ingredients: [],
    price: 0,
    note: '',
    images: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  return {
    id: null,
    name: '',
    category,
    tags: [],
    coverImage: '',
    primaryVersionId: version.id,
    versions: [version],
    createdAt: Date.now(),
  }
}

function recipeToDraft(recipe) {
  return {
    id: recipe.id,
    name: recipe.name || '',
    category: recipeCategory(recipe),
    tags: [...(recipe.tags || [])],
    coverImage: recipe.image || recipe.coverImage || '',
    primaryVersionId: recipe.primaryVersionId || '',
    versions: (recipe.versions || []).map((version) => ({
      id: version.id,
      label: version.label,
      calories: version.calories,
      caloriesEstimated: Boolean(version.caloriesEstimated),
      time: Number(version.time) || 0,
      difficulty: version.difficulty || '',
      servings: Number(version.servings) || 0,
      ingredients: (version.ingredients || []).map((item) => ({ ...item })),
      price: recipePrice(version),
      note: version.note || '',
      images: [...(version.images || [])],
      createdAt: version.createdAt,
      updatedAt: version.updatedAt,
    })),
    createdAt: recipe.createdAt || Date.now(),
  }
}

function recipeDraftVersion() {
  const draft = state.recipeDraft
  if (!draft?.versions?.length) return null
  return (
    draft.versions.find((version) => String(version.id) === String(state.recipeFormVersionId)) ||
    draft.versions[0]
  )
}

function createDraftRecipeVersion(draft, source) {
  const index = draft.versions.length + 1
  const ingredients = (source?.ingredients || []).map((item) => ({ ...item }))
  return {
    id: createRecipeVersionId(),
    label: `做法 ${index}`,
    calories: source?.calories ?? categoryDefaultKcal(draft.category),
    caloriesEstimated: source ? Boolean(source.caloriesEstimated) : true,
    time: Number(source?.time) || 0,
    difficulty: source?.difficulty || '',
    servings: Number(source?.servings) || 0,
    ingredients,
    price: recipePrice({ ingredients }),
    note: source?.note || '',
    images: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

function openRecipeForm(id, versionId, options = {}) {
  const existing = id ? state.recipes.find((recipe) => String(recipe.id) === String(id)) : null
  const normalized = existing ? normalizeRecipe(existing) : null
  const draft = normalized ? recipeToDraft(normalized) : blankRecipeDraft()
  state.recipeDraft = draft
  state.recipeCategoryTouched = Boolean(existing)
  let activeId =
    versionId && draft.versions.some((version) => String(version.id) === String(versionId))
      ? String(versionId)
      : draft.primaryVersionId || draft.versions[draft.versions.length - 1].id
  if (options.addVersion) {
    const source =
      (versionId && recipeVersionById(draft, versionId)) || draft.versions[draft.versions.length - 1]
    const version = createDraftRecipeVersion(draft, source)
    draft.versions.push(version)
    draft.primaryVersionId = version.id
    activeId = version.id
  }
  state.recipeFormVersionId = activeId
  state.recipeFormPhotoIndex = 0
  const active = recipeDraftVersion()
  state.recipeCaloriesTouched = active ? !active.caloriesEstimated : false
  state.recipeCaloriesEstimated = active ? Boolean(active.caloriesEstimated) : true
  openSheet(recipeFormHTML())
  bindRecipeForm()
}

function recipeFormHTML() {
  const draft = state.recipeDraft
  if (!draft) return ''
  const version = recipeDraftVersion()
  if (!version) return ''
  const versions = draft.versions
  const index = Math.max(0, Math.min(Number(state.recipeFormPhotoIndex) || 0, Math.max(0, version.images.length - 1)))
  const selectedImage = version.images[index] || ''
  const cover = draft.coverImage || ''
  const coverFromOtherVersion = Boolean(cover && !version.images.includes(cover))
  return `
    <div class="sheet-head">
      <div><h2 class="sheet-title">${draft.id ? '编辑菜品' : '添加菜品'}</h2><p class="sheet-sub">${versions.length > 1 ? `${versions.length} 种做法 · ` : ''}照片会压缩后保存在本地</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body recipe-form">
      <section class="recipe-form-card recipe-form-basic">
        <div class="recipe-form-head"><h3>基本信息</h3><span>菜谱首页显示</span></div>
        <label class="field"><span>菜名</span><input class="input" id="recipe-name" value="${esc(draft.name)}" placeholder="例如：红烧肉、清炒时蔬、奶茶" maxlength="40" /></label>
        <label class="field"><span>品类</span>
          <select class="input" id="recipe-category">
            ${state.recipeCategories.map((item) => `<option value="${item.label}" ${item.label === draft.category ? 'selected' : ''}>${item.label}</option>`).join('')}
          </select>
        </label>
        <label class="field"><span>标签</span><input class="input" id="recipe-tags" value="${esc(draft.tags.join('，'))}" placeholder="家常，快手，下饭" maxlength="60" /></label>
      </section>

      <div class="recipe-form-version-bar">
        <div class="recipe-version-head">
          <span>做法</span>
          <em>${versions.length} 个 · 点标签切换</em>
        </div>
        <div class="recipe-version-tabs">
          ${versions
            .map(
              (item) =>
                `<button type="button" class="recipe-version-tab ${String(item.id) === String(version.id) ? 'active' : ''}" data-action="form-switch-version" data-version="${esc(item.id)}"><span>${esc(item.label)}</span>${versions.length > 1 && String(item.id) === String(draft.primaryVersionId) ? '<em>首页</em>' : ''}</button>`,
            )
            .join('')}
          <button type="button" class="recipe-version-tab add" data-action="form-add-version">${icon('plus')} 新做法</button>
        </div>
      </div>

      <section class="recipe-form-card recipe-form-version-fields">
        <div class="form-grid">
          <label class="field"><span>做法名称</span>
            <input class="input" id="recipe-version-label" value="${esc(version.label)}" placeholder="例如：蒜蓉版、少油版" maxlength="20" />
          </label>
          <label class="field"><span>每份热量（kcal）</span>
            <input class="input" id="recipe-calories" type="number" inputmode="numeric" min="0" max="5000" value="${Math.round(Number(version.calories) || 0)}" />
          </label>
        </div>
        <p class="tiny recipe-form-hint" id="recipe-kcal-hint">${version.caloriesEstimated ? '已按常见菜品/分类填入参考值，可以手动修改。' : '手动填写的热量。'}</p>
        <div class="form-grid recipe-meta-grid">
          <label class="field"><span>时间（分钟）</span>
            <input class="input" id="recipe-time" type="number" inputmode="numeric" min="0" max="1440" value="${version.time ? Number(version.time) : ''}" placeholder="30" />
          </label>
          <label class="field"><span>难度</span>
            <select class="input" id="recipe-difficulty">
              <option value="" ${version.difficulty ? '' : 'selected'}>不填</option>
              ${['简单', '中等', '较难'].map((level) => `<option value="${level}" ${version.difficulty === level ? 'selected' : ''}>${level}</option>`).join('')}
            </select>
          </label>
          <label class="field"><span>份量（人份）</span>
            <input class="input" id="recipe-servings" type="number" inputmode="numeric" min="0" max="20" value="${version.servings ? Number(version.servings) : ''}" placeholder="1" />
          </label>
        </div>
      </section>

      <section class="recipe-form-card">
        <div class="recipe-form-head"><h3>做法照片</h3><span>可多张 · 详情页左右滑</span></div>
        <div class="recipe-cover-bar">
          <span class="recipe-cover-label">首页封面</span>
          ${cover ? `<img src="${esc(cover)}" alt="首页封面" />` : `<span class="recipe-cover-empty">${version.images.length ? '保存时使用第一张照片' : '还没有照片'}</span>`}
          ${coverFromOtherVersion ? `<em>来自其他做法</em>` : ''}
        </div>
        <div class="recipe-photo-grid">
          ${version.images
            .map(
              (src, photoIndex) =>
                `<button type="button" class="recipe-photo-thumb ${photoIndex === index ? 'selected' : ''}" data-action="form-select-photo" data-index="${photoIndex}">
                  <img src="${esc(src)}" alt="做法照片 ${photoIndex + 1}" loading="lazy" />
                  ${src === cover ? `<span class="recipe-photo-cover">首页</span>` : ''}
                </button>`,
            )
            .join('')}
          <button type="button" class="recipe-photo-add" data-action="choose-recipe-image">${icon('plus')}<span>添加照片</span></button>
        </div>
        ${version.images.length
          ? `<div class="recipe-photo-tools">
              <button type="button" class="mini-btn" data-action="form-recrop-photo">${icon('rotate')} 调整</button>
              <button type="button" class="mini-btn ${selectedImage === cover ? 'is-cover' : ''}" data-action="form-set-cover" ${selectedImage === cover ? 'disabled' : ''}>${selectedImage === cover ? '当前封面' : '设为首页'}</button>
              <button type="button" class="mini-btn danger" data-action="form-remove-photo">${icon('trash')} 删除</button>
            </div>`
          : ''}
        <p class="tiny recipe-form-hint">左右滑动查看照片；首页封面可以从任意做法选择。</p>
        <input id="recipe-image" type="file" accept="image/*" style="display:none" />
      </section>

      <section class="recipe-form-card">
        <div class="recipe-form-head"><h3>食材</h3><span>合计 <strong id="recipe-price-total-value">¥0</strong></span></div>
        <div class="ingredient-head" aria-hidden="true">
          <span>名称</span><span>数量</span><span>单位</span><span>价格</span><span></span>
        </div>
        <div class="ingredient-list" id="ingredient-list">${version.ingredients.map(ingredientRowMarkup).join('') || ingredientRowMarkup()}</div>
        <button type="button" class="recipe-add-ingredient" data-action="add-ingredient">${icon('plus')} 添加食材</button>
      </section>

      <section class="recipe-form-card">
        <div class="recipe-form-head"><h3>做法步骤</h3><span>每行一步，自动编号</span></div>
        <textarea class="input recipe-form-note" id="recipe-note" aria-label="做法步骤" placeholder="每行写一步，例如：&#10;猪骨冷水下锅，加姜片和料酒焯水&#10;砂锅加水，放入食材小火慢炖&#10;最后加盐调味">${esc(version.note)}</textarea>
      </section>

      ${versions.length > 1 ? `<button type="button" class="recipe-form-delete-version" data-action="form-delete-version">${icon('trash')} 删除当前做法</button>` : ''}
    </div>
    <div class="sheet-footer recipe-form-footer">
      <button class="btn btn-primary btn-block" data-action="save-recipe">${icon('check')} 保存菜品</button>
    </div>
  `
}

function bindRecipeForm() {
  const ingredientList = document.getElementById('ingredient-list')
  ingredientList?.addEventListener('input', (event) => {
    if (event.target.classList.contains('ing-price')) updateRecipePriceTotal()
  })
  updateRecipePriceTotal()
}

function renderRecipeFormSheet() {
  const sheet = document.querySelector('#modal-root .sheet')
  if (!sheet) return
  const body = sheet.querySelector('.sheet-body')
  const scrollTop = body?.scrollTop || 0
  sheet.innerHTML = recipeFormHTML()
  const nextBody = sheet.querySelector('.sheet-body')
  if (nextBody) nextBody.scrollTop = scrollTop
  bindRecipeForm()
}

function captureRecipeFormDraft() {
  const draft = state.recipeDraft
  if (!draft) return
  const nameEl = document.getElementById('recipe-name')
  if (nameEl) draft.name = nameEl.value.trim()
  const categoryEl = document.getElementById('recipe-category')
  if (categoryEl) draft.category = categoryEl.value
  const tagsEl = document.getElementById('recipe-tags')
  if (tagsEl) {
    const rawTags = tagsEl.value || ''
    draft.tags = [...new Set(rawTags.split(/[,，\s]+/).map((tag) => tag.trim()).filter(Boolean))].slice(0, 8)
  }
  const version = recipeDraftVersion()
  if (!version) return
  const labelEl = document.getElementById('recipe-version-label')
  if (labelEl) {
    version.label = labelEl.value.trim() || `做法 ${draft.versions.indexOf(version) + 1}`
  }
  const rawCalories = document.getElementById('recipe-calories')?.value.trim()
  if (rawCalories !== undefined) {
    version.calories =
      rawCalories === '' ? categoryDefaultKcal(draft.category) : Number(rawCalories)
    version.caloriesEstimated = rawCalories === '' ? true : Boolean(state.recipeCaloriesEstimated)
  }
  const timeEl = document.getElementById('recipe-time')
  if (timeEl) version.time = Math.max(0, Math.min(1440, Math.round(Number(timeEl.value) || 0)))
  const difficultyEl = document.getElementById('recipe-difficulty')
  if (difficultyEl) {
    version.difficulty = ['简单', '中等', '较难'].includes(difficultyEl.value) ? difficultyEl.value : ''
  }
  const servingsEl = document.getElementById('recipe-servings')
  if (servingsEl) version.servings = Math.max(0, Math.min(20, Math.round(Number(servingsEl.value) || 0)))
  version.ingredients = [...document.querySelectorAll('#ingredient-list .ingredient-row')]
    .map((row) => ({
      name: row.querySelector('.ing-name')?.value.trim() || '',
      amount: Number(row.querySelector('.ing-amount')?.value) || 0,
      unit: row.querySelector('.ing-unit')?.value === '个' ? '个' : 'g',
      price: Math.max(0, Number(row.querySelector('.ing-price')?.value) || 0),
    }))
    .filter((item) => item.name)
  version.price = recipePrice(version)
  version.note = document.getElementById('recipe-note')?.value || ''
  version.updatedAt = Date.now()
}

function updateRecipePriceTotal() {
  const total = [...document.querySelectorAll('#ingredient-list .ing-price')].reduce(
    (sum, input) => sum + (Number(input.value) || 0),
    0,
  )
  const target = document.getElementById('recipe-price-total-value')
  if (target) target.textContent = `¥${formatMoney(total)}`
}

function recipeDetailSubHTML(recipe, version) {
  const category = recipeCategory(recipe)
  const calories = recipeCalories(version)
  const price = recipePrice(version)
  const multiple = (recipe.versions || []).length > 1
  const meta = [
    version.time ? `${version.time} 分钟` : '',
    version.difficulty ? esc(version.difficulty) : '',
    version.servings ? `${version.servings} 人份` : '',
    esc(category),
    multiple ? esc(version.label) : '',
    `${calories} kcal${version.caloriesEstimated ? '（参考）' : ''}`,
    price > 0 ? `食材 ¥${formatMoney(price)}` : '',
  ].filter(Boolean)
  return meta.join(' · ')
}

function recipeStepList(text) {
  let raw = String(text || '')
    .replace(/\r/g, '')
    .trim()
  if (!raw) return []
  // 允许在备注里写成「1. xx 2. xx」或每行一步，详情页统一自动编号
  raw = raw
    .replace(/([。；;！!？?])\s*(?=\d{1,2}\s*[.、)）](?!\d))/g, '$1\n')
    .replace(/\s+(?=\d{1,2}\s*[.、)）](?!\d)\s*\S)/g, '\n')
  return raw
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:\d{1,2}\s*[.、)）](?!\d)|[•·\-–—])\s*/, '').trim())
    .filter(Boolean)
}

function recipeIngredientsChipsHTML(version) {
  const items = version.ingredients || []
  if (!items.length) return '<p class="rd-empty">还没有添加食材。</p>'
  const price = recipePrice(version)
  return `<div class="rd-ingredients">
      ${items
        .map(
          (item) =>
            `<span class="rd-ingredient"><strong>${esc(item.name)}</strong><span>${item.amount ? `${item.amount} ${esc(item.unit)}` : '适量'}</span>${Number(item.price) > 0 ? `<em>¥${formatMoney(item.price)}</em>` : ''}</span>`,
        )
        .join('')}
    </div>
    ${price > 0 ? `<div class="rd-price-total">食材合计 <strong>¥${formatMoney(price)}</strong></div>` : ''}`
}

function recipeStepsHTML(version) {
  const steps = recipeStepList(version.note)
  if (!steps.length) {
    return '<p class="rd-empty">还没有写做法，点下方「编辑当前做法」补充，每行一步即可自动编号。</p>'
  }
  return `<div class="rd-steps">
    ${steps
      .map(
        (step, index) => `<div class="rd-step"><span class="rd-step-no">${index + 1}</span><p>${esc(step)}</p></div>`,
      )
      .join('')}
  </div>`
}

function recipeVersionTabsHTML(recipe, activeId) {
  return `${(recipe.versions || [])
    .map(
      (version) =>
        `<button type="button" class="recipe-version-tab ${String(version.id) === String(activeId) ? 'active' : ''}" data-action="recipe-detail-version" data-recipe-id="${recipe.id}" data-version="${esc(version.id)}" role="tab" aria-selected="${String(version.id) === String(activeId)}">
          <span>${esc(version.label)}</span>
          ${(recipe.versions || []).length > 1 && String(version.id) === String(recipe.primaryVersionId) ? '<em>首页</em>' : ''}
        </button>`,
    )
    .join('')}<button type="button" class="recipe-version-tab add" data-action="add-recipe-version" data-id="${recipe.id}" aria-label="新增做法">${icon('plus')} 新做法</button>`
}

function recipeGalleryHTML(recipe, version) {
  const images = version.images || []
  if (!images.length) {
    return `<div class="recipe-gallery-empty">${icon('image')}<span>这个做法还没有照片</span></div>`
  }
  const cover = recipe.image || ''
  const isCover = images[0] === cover
  return `<div class="recipe-gallery" data-gallery data-recipe-id="${recipe.id}" data-version-id="${esc(version.id)}" data-index="0">
    <div class="recipe-gallery-viewport">
      <div class="recipe-gallery-track" data-gallery-track>
        ${images
          .map(
            (src, index) =>
              `<div class="recipe-gallery-slide ${src === cover ? 'is-cover' : ''}" data-index="${index}">
                <img src="${esc(src)}" alt="${esc(recipe.name)} · ${esc(version.label)} 照片 ${index + 1}" loading="lazy" />
              </div>`,
          )
          .join('')}
      </div>
      ${images.length > 1
        ? `<button type="button" class="recipe-gallery-nav prev" data-action="recipe-gallery-prev" aria-label="上一张">${icon('left')}</button>
           <button type="button" class="recipe-gallery-nav next" data-action="recipe-gallery-next" aria-label="下一张">${icon('right')}</button>
           <span class="recipe-gallery-count" data-gallery-count>1/${images.length}</span>`
        : ''}
    </div>
    <div class="recipe-gallery-footer">
      <div class="recipe-gallery-dots" data-gallery-dots>
        ${images.length > 1
          ? images
              .map(
                (_, index) =>
                  `<button type="button" class="recipe-gallery-dot ${index === 0 ? 'active' : ''}" data-action="recipe-gallery-dot" data-index="${index}" aria-label="第 ${index + 1} 张"></button>`,
              )
              .join('')
          : '<span></span>'}
      </div>
      <button type="button" class="recipe-gallery-cover-btn ${isCover ? 'is-cover' : ''}" data-action="set-recipe-cover" data-recipe-id="${recipe.id}" ${isCover ? 'disabled' : ''}>${isCover ? '当前封面' : '设为首页封面'}</button>
    </div>
  </div>`
}

function recipeVersionPanelHTML(recipe, version) {
  const ingredients = version.ingredients || []
  return `${recipeGalleryHTML(recipe, version)}
    <section class="rd-section">
      <h3 class="rd-section-title">食材${ingredients.length ? `<small>${ingredients.length} 种</small>` : ''}</h3>
      ${recipeIngredientsChipsHTML(version)}
    </section>
    <section class="rd-section">
      <h3 class="rd-section-title">做法</h3>
      ${recipeStepsHTML(version)}
    </section>`
}

function recipeDetailSubactionsHTML(recipe, version) {
  return `${
    (recipe.versions || []).length > 1 && String(version.id) !== String(recipe.primaryVersionId)
      ? `<button type="button" class="recipe-text-btn" data-action="set-primary-version" data-id="${recipe.id}">设为首页做法</button>`
      : ''
  }<button type="button" class="recipe-text-btn danger" data-action="delete-recipe" data-id="${recipe.id}">删除整个菜谱</button>`
}

function openRecipeDetail(id, versionId) {
  const recipe = state.recipes.find((item) => String(item.id) === String(id))
  if (!recipe) return
  const version = recipeVersionById(recipe, versionId) || recipePrimaryVersion(recipe)
  if (!version) return
  state.recipeDetailVersionId = version.id
  openSheet(
    `
    <div class="sheet-head rd-head">
      <div class="rd-head-main"><h2 class="sheet-title rd-title">${esc(recipe.name)}</h2><p class="sheet-sub rd-sub" id="recipe-detail-sub">${recipeDetailSubHTML(recipe, version)}</p></div>
      <button class="rd-close" data-action="close-modal" aria-label="返回">返回</button>
    </div>
    <div class="sheet-body rd-body">
      <div class="recipe-version-tabs" id="recipe-detail-tabs">${recipeVersionTabsHTML(recipe, version.id)}</div>
      <div id="recipe-detail-version">${recipeVersionPanelHTML(recipe, version)}</div>
      ${(recipe.tags || []).length ? `<div class="rd-tags">${(recipe.tags || []).map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
      <div class="recipe-detail-actions">
        <button class="btn btn-soft" data-action="edit-recipe" data-id="${recipe.id}">${icon('edit')} 编辑当前做法</button>
        <button class="btn btn-primary" data-action="add-recipe-version" data-id="${recipe.id}">${icon('plus')} 新做法</button>
      </div>
      <div class="recipe-detail-subactions" id="recipe-detail-subactions">${recipeDetailSubactionsHTML(recipe, version)}</div>
    </div>
  `,
    'recipe-detail-sheet',
  )
  bindRecipeGallery(document.getElementById('recipe-detail-version'))
  requestAnimationFrame(() => centerRecipeVersionTab())
}

function selectRecipeDetailVersion(recipeId, versionId) {
  const recipe = state.recipes.find((item) => String(item.id) === String(recipeId))
  const version = recipeVersionById(recipe, versionId)
  if (!recipe || !version) return
  state.recipeDetailVersionId = version.id
  const sub = document.getElementById('recipe-detail-sub')
  if (sub) sub.innerHTML = recipeDetailSubHTML(recipe, version)
  const tabs = document.getElementById('recipe-detail-tabs')
  if (tabs) tabs.innerHTML = recipeVersionTabsHTML(recipe, version.id)
  const panel = document.getElementById('recipe-detail-version')
  if (panel) {
    panel.innerHTML = recipeVersionPanelHTML(recipe, version)
    bindRecipeGallery(panel)
  }
  const subactions = document.getElementById('recipe-detail-subactions')
  if (subactions) subactions.innerHTML = recipeDetailSubactionsHTML(recipe, version)
  requestAnimationFrame(() => centerRecipeVersionTab())
}

function bindRecipeGallery(root = document) {
  root.querySelectorAll('[data-gallery]').forEach((gallery) => {
    if (gallery.dataset.bound === '1') return
    gallery.dataset.bound = '1'
    const track = gallery.querySelector('[data-gallery-track]')
    if (!track) return
    const slides = [...gallery.querySelectorAll('.recipe-gallery-slide')]
    const dots = [...gallery.querySelectorAll('.recipe-gallery-dot')]
    const counter = gallery.querySelector('[data-gallery-count]')
    const coverButton = gallery.querySelector('[data-action="set-recipe-cover"]')
    const update = () => {
      const width = Math.max(1, track.clientWidth)
      const index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / width)))
      gallery.dataset.index = String(index)
      dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === index))
      if (counter) counter.textContent = `${index + 1}/${slides.length}`
      if (coverButton) {
        const currentIsCover = Boolean(slides[index]?.classList.contains('is-cover'))
        coverButton.textContent = currentIsCover ? '当前封面' : '设为首页封面'
        coverButton.classList.toggle('is-cover', currentIsCover)
        coverButton.disabled = currentIsCover
      }
    }
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true })
    gallery.addEventListener('gallery-update', update)
    update()
  })
}

function centerRecipeVersionTab() {
  const tabs = document.getElementById('recipe-detail-tabs')
  const active = tabs?.querySelector('.recipe-version-tab.active')
  if (!tabs || !active) return
  tabs.scrollTo({
    left: Math.max(0, active.offsetLeft - tabs.clientWidth / 2 + active.offsetWidth / 2),
    behavior: 'smooth',
  })
}
function posterRoundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function wrapPosterText(ctx, text, maxWidth, maxLines) {
  const chars = [...String(text || '').replace(/\s+/g, ' ')]
  const lines = []
  let line = ''
  for (const char of chars) {
    const test = line + char
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = char
      if (lines.length >= maxLines) break
    } else {
      line = test
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  return lines
}

function loadPosterImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

async function generateRecipePoster(recipe) {
  const width = 1080
  const height = 1440
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#fff8f0'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(247, 197, 204, 0.55)'
  ctx.beginPath()
  ctx.arc(1000, 60, 240, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(181, 229, 214, 0.45)'
  ctx.beginPath()
  ctx.arc(60, 1360, 280, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#4f3b42'
  ctx.font = '800 40px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(currentAppName(), 70, 60)
  ctx.fillStyle = '#b85f70'
  ctx.font = '600 26px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('菜谱分享', width - 70, 72)
  ctx.textAlign = 'left'

  const imageX = 70
  const imageY = 140
  const imageW = 940
  const imageH = 700
  ctx.save()
  posterRoundRect(ctx, imageX, imageY, imageW, imageH, 42)
  ctx.clip()
  if (recipe.image) {
    try {
      const image = await loadPosterImage(recipe.image)
      const scale = Math.max(imageW / image.width, imageH / image.height)
      const drawW = image.width * scale
      const drawH = image.height * scale
      ctx.drawImage(
        image,
        imageX + (imageW - drawW) / 2,
        imageY + (imageH - drawH) / 2,
        drawW,
        drawH,
      )
    } catch {
      ctx.fillStyle = '#e7f7f2'
      ctx.fillRect(imageX, imageY, imageW, imageH)
    }
  } else {
    ctx.fillStyle = '#e7f7f2'
    ctx.fillRect(imageX, imageY, imageW, imageH)
    ctx.fillStyle = '#b7a1a8'
    ctx.font = '500 30px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('还没有菜品照片', width / 2, imageY + imageH / 2)
    ctx.textAlign = 'left'
  }
  ctx.restore()

  let y = 890
  ctx.fillStyle = '#4f3b42'
  ctx.font = '800 58px "PingFang SC", "Microsoft YaHei", sans-serif'
  const titleLines = wrapPosterText(ctx, recipe.name, 920, 2)
  titleLines.forEach((line) => {
    ctx.fillText(line, 70, y)
    y += 68
  })

  const category = recipeCategory(recipe)
  ctx.font = '600 30px "PingFang SC", "Microsoft YaHei", sans-serif'
  const categoryWidth = ctx.measureText(category).width + 40
  ctx.fillStyle = categoryColor(category)
  posterRoundRect(ctx, 70, y + 6, categoryWidth, 50, 25)
  ctx.fill()
  ctx.fillStyle = '#4f3b42'
  ctx.textBaseline = 'middle'
  ctx.fillText(category, 90, y + 32)
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#b85f70'
  ctx.font = '700 32px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(`${recipeCalories(recipe)} kcal`, 70 + categoryWidth + 24, y + 10)
  y += 80

  const ingredients = recipe.ingredients || []
  if (ingredients.length) {
    ctx.fillStyle = '#4f3b42'
    ctx.font = '700 34px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillText('食材', 70, y)
    y += 52
    ctx.font = '500 28px "PingFang SC", "Microsoft YaHei", sans-serif'
    for (const item of ingredients.slice(0, 6)) {
      ctx.fillStyle = '#8c737b'
      ctx.fillText(`· ${item.name}`, 70, y)
      if (item.amount) {
        ctx.fillStyle = '#b85f70'
        ctx.textAlign = 'right'
        ctx.fillText(`${item.amount} ${item.unit}`, width - 70, y)
        ctx.textAlign = 'left'
      }
      y += 44
    }
    if (ingredients.length > 6) {
      ctx.fillStyle = '#b7a1a8'
      ctx.fillText(`等 ${ingredients.length} 种食材`, 70, y)
      y += 44
    }
    y += 12
  }

  if (recipe.note && y < 1300) {
    ctx.fillStyle = '#4f3b42'
    ctx.font = '700 32px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillText('做法 / 备注', 70, y)
    y += 46
    ctx.fillStyle = '#8c737b'
    ctx.font = '500 26px "PingFang SC", "Microsoft YaHei", sans-serif'
    const maxLines = Math.max(1, Math.min(4, Math.floor((1320 - y) / 38)))
    wrapPosterText(ctx, recipe.note, 900, maxLines).forEach((line) => {
      ctx.fillText(line, 70, y)
      y += 38
    })
  }

  ctx.fillStyle = '#b7a1a8'
  ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`来自 ${currentAppName()}`, width / 2, height - 52)
  ctx.textAlign = 'left'
  return canvas.toDataURL('image/jpeg', 0.9)
}

async function generateRecipeCollectionPoster() {
  const recipes = state.recipes
  const columns = 2
  const cardW = 460
  const cardH = 620
  const gapX = 40
  const gapY = 30
  const marginX = 60
  const headerHeight = 230
  const footerHeight = 100
  const rows = Math.ceil(recipes.length / columns)
  const width = 1080
  const height = headerHeight + rows * (cardH + gapY) + footerHeight
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#fff8f0'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(247, 197, 204, 0.45)'
  ctx.beginPath()
  ctx.arc(1010, 40, 260, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(181, 229, 214, 0.4)'
  ctx.beginPath()
  ctx.arc(40, height - 80, 300, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#4f3b42'
  ctx.font = '800 44px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(currentAppName(), 70, 60)
  ctx.fillStyle = '#b85f70'
  ctx.font = '700 36px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(`我的菜谱 · 共 ${state.recipes.length} 道`, 70, 125)

  for (let index = 0; index < recipes.length; index += 1) {
    const recipe = recipes[index]
    const row = Math.floor(index / columns)
    const col = index % columns
    const x = marginX + col * (cardW + gapX)
    const y = headerHeight + row * (cardH + gapY)

    ctx.fillStyle = '#fffdf9'
    posterRoundRect(ctx, x, y, cardW, cardH, 28)
    ctx.fill()

    const imageX = x + 20
    const imageY = y + 20
    const imageW = cardW - 40
    const imageH = 300
    ctx.save()
    posterRoundRect(ctx, imageX, imageY, imageW, imageH, 20)
    ctx.clip()
    if (recipe.image) {
      try {
        const image = await loadPosterImage(recipe.image)
        const scale = Math.max(imageW / image.width, imageH / image.height)
        const drawW = image.width * scale
        const drawH = image.height * scale
        ctx.drawImage(
          image,
          imageX + (imageW - drawW) / 2,
          imageY + (imageH - drawH) / 2,
          drawW,
          drawH,
        )
      } catch {
        ctx.fillStyle = '#e7f7f2'
        ctx.fillRect(imageX, imageY, imageW, imageH)
      }
    } else {
      ctx.fillStyle = '#e7f7f2'
      ctx.fillRect(imageX, imageY, imageW, imageH)
      ctx.fillStyle = '#b7a1a8'
      ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('暂无照片', imageX + imageW / 2, imageY + imageH / 2)
      ctx.textAlign = 'left'
    }
    ctx.restore()

    const textX = x + 24
    let textY = y + 338
    ctx.fillStyle = '#4f3b42'
    ctx.font = '800 34px "PingFang SC", "Microsoft YaHei", sans-serif'
    const nameLines = wrapPosterText(ctx, recipe.name, 412, 2)
    nameLines.forEach((line) => {
      ctx.fillText(line, textX, textY)
      textY += 38
    })
    textY += 6

    const category = recipeCategory(recipe)
    ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif'
    const categoryWidth = ctx.measureText(category).width + 28
    ctx.fillStyle = categoryColor(category)
    posterRoundRect(ctx, textX, textY, categoryWidth, 34, 17)
    ctx.fill()
    ctx.fillStyle = '#4f3b42'
    ctx.textBaseline = 'middle'
    ctx.fillText(category, textX + 14, textY + 18)
    ctx.textBaseline = 'top'
    ctx.fillStyle = '#b85f70'
    ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillText(`${recipeCalories(recipe)} kcal`, textX + categoryWidth + 14, textY + 5)
    textY += 46

    const ingredients = (recipe.ingredients || []).slice(0, 3)
    ctx.font = '500 22px "PingFang SC", "Microsoft YaHei", sans-serif'
    if (ingredients.length) {
      for (const item of ingredients) {
        ctx.fillStyle = '#8c737b'
        ctx.fillText(`· ${item.name}`, textX, textY)
        if (item.amount) {
          ctx.fillStyle = '#b85f70'
          ctx.textAlign = 'right'
          ctx.fillText(`${item.amount} ${item.unit}`, x + cardW - 24, textY)
          ctx.textAlign = 'left'
        }
        textY += 30
      }
    } else {
      ctx.fillStyle = '#b7a1a8'
      ctx.fillText('暂无食材', textX, textY)
    }
  }

  ctx.fillStyle = '#b7a1a8'
  ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`来自 ${currentAppName()}`, width / 2, height - 54)
  ctx.textAlign = 'left'
  return canvas.toDataURL('image/jpeg', 0.9)
}
async function openShareAllRecipes() {
  if (!state.recipes.length) {
    toast('还没有菜谱，先添加几道吧')
    return
  }
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">分享全部菜谱</h2><p class="sheet-sub">正在生成菜谱合集…</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成菜谱合集…</div></div>
  `)
  try {
    const poster = await generateRecipeCollectionPoster()
    state.sharePoster = poster
    state.shareRecipeName = `${currentAppName()}-菜谱合集`
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">分享全部菜谱</h2><p class="sheet-sub">共 ${state.recipes.length} 道 · 图片可直接发给朋友</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <img class="share-poster" src="${esc(poster)}" alt="菜谱合集分享图" />
        <div class="action-row" style="margin-top:14px">
          <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享给朋友</button>
          <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
        </div>
        <p class="tiny" style="margin:10px 0 0;text-align:center">对方不需要安装 App，直接看图片即可。</p>
      </div>
    `)
  } catch {
    closeSheet()
    toast('菜谱合集生成失败，请重试')
  }
}

async function openShareRecipe(id) {
  const recipe = state.recipes.find((item) => String(item.id) === String(id))
  if (!recipe) return
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">分享菜谱</h2><p class="sheet-sub">正在生成图片…</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成分享图…</div></div>
  `)
  try {
    const poster = await generateRecipePoster(recipe)
    state.sharePoster = poster
    state.shareRecipeName = recipe.name
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">分享菜谱</h2><p class="sheet-sub">${esc(recipe.name)} · 图片可直接发给朋友</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body">
        <img class="share-poster" src="${esc(poster)}" alt="菜谱分享图" />
        <div class="action-row" style="margin-top:14px">
          <button class="btn btn-soft" data-action="share-poster">${icon('share')} 分享给朋友</button>
          <button class="btn btn-primary" data-action="save-poster">${icon('download')} 保存图片</button>
        </div>
        <p class="tiny" style="margin:10px 0 0;text-align:center">对方不需要安装 App，直接看图片即可。</p>
      </div>
    `)
  } catch {
    closeSheet()
    toast('分享图生成失败，请重试')
  }
}

function posterDataUrlToBlob(dataUrl) {
  const [head, body] = String(dataUrl).split(',')
  const mime = /data:([^;]+)/.exec(head)?.[1] || 'image/jpeg'
  const binary = atob(body || '')
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return new Blob([bytes], { type: mime })
}

function posterFileFromDataUrl(dataUrl, name) {
  const blob = posterDataUrlToBlob(dataUrl)
  const ext = blob.type.includes('png') ? 'png' : 'jpg'
  return {
    blob,
    file: new File([blob], `${name || 'recipe'}.${ext}`, { type: blob.type || 'image/jpeg' }),
  }
}

function fallbackSavePoster(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const opened = window.open(url, '_blank')
  if (!opened) {
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.target = '_blank'
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  toast('已打开图片，长按图片即可保存到相册')
}

function sharePosterFile(name, blob, file) {
  try {
    const result = navigator.share({
      files: [file],
      title: name,
      text: `${name} · 来自${currentAppName()}`,
    })
    if (result?.catch) {
      result.catch((error) => {
        if (error?.name !== 'AbortError') fallbackSavePoster(blob, file.name)
      })
    }
  } catch {
    fallbackSavePoster(blob, file.name)
  }
}

function saveRecipePoster() {
  if (!state.sharePoster) return
  const name = state.shareRecipeName || 'recipe'
  const { blob, file } = posterFileFromDataUrl(state.sharePoster, name)
  if (navigator.share) {
    sharePosterFile(name, blob, file)
    return
  }
  fallbackSavePoster(blob, file.name)
}

function shareRecipePoster() {
  saveRecipePoster()
}

function renderSettings() {
  const settings = state.settings
  const weightJin = kgToJin(Number(settings.weightKg) || latestWeightKg())
  const meta = metabolism()
  const activity = Number(settings.activity) || DEFAULT_SETTINGS.activity
  const categoryRows = state.recipeCategories.map((item) => ({
    ...item,
    count: categoryRecipeCount(item.label),
  }))
  return `
    <div class="page-title">设置<span>身体数据、目标、备份与安装</span></div>

    <div class="card">
      <div class="card-head"><h3>App 名称</h3><span class="tiny">显示在顶部</span></div>
      <label class="field"><span>显示名称</span><input class="input" id="app-name" value="${esc(currentAppName())}" maxlength="20" /></label>
      <button class="btn btn-primary btn-block" style="margin-top:12px" data-action="save-settings">${icon('check')} 保存名称</button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>主题</h3><span class="tiny">插图 + 背景</span></div>
      <button class="hero-setting-row" data-action="theme-picker">
        <span class="hero-setting-thumb" style="background:${currentTheme().preview}">${homeHeroArt()}</span>
        <span class="hero-setting-text"><strong>${currentTheme().name}</strong><small>${currentTheme().desc} · 点击更换</small></span>
        ${icon('right')}
      </button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>照片图库</h3><span class="tiny">${photoLibraryEntries().length} 张</span></div>
      <p class="tiny" style="margin:6px 0 0">上传并保存过的菜品照片会存在这里，换图时可以直接选用。</p>
      <button class="btn btn-soft btn-block" style="margin-top:12px" data-action="photo-library-open">${icon('image')} 管理图库</button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head">
        <h3>菜谱分类</h3>
        <button class="btn btn-soft btn-sm" data-action="manage-categories">管理分类</button>
      </div>
      <div class="category-list">
        ${categoryRows
          .map(
            (item) => `<div class="category-item">
              <span class="cat-dot" style="background:${esc(item.color)}"></span>
              <span class="cat-name">${esc(item.label)}</span>
              <span class="tiny">${item.count} 道</span>
            </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head">
        <div class="head-with-icon">
          <span class="card-icon peach">${icon('flame')}</span>
          <div><h3>身体数据</h3><p class="tiny" style="margin:2px 0 0">用于计算基础代谢和减脂建议</p></div>
        </div>
      </div>
      <div class="form-grid">
        <label class="field"><span>性别</span>
          <select class="input" id="body-gender">
            <option value="female" ${settings.gender !== 'male' ? 'selected' : ''}>女</option>
            <option value="male" ${settings.gender === 'male' ? 'selected' : ''}>男</option>
          </select>
        </label>
        <label class="field"><span>年龄</span><input class="input" id="body-age" type="number" inputmode="numeric" min="10" max="100" value="${Number(settings.age) || DEFAULT_SETTINGS.age}" /></label>
      </div>
      <div class="form-grid">
        <label class="field"><span>身高（cm）</span><input class="input" id="body-height" type="number" inputmode="numeric" min="100" max="250" value="${Number(settings.height) || DEFAULT_SETTINGS.height}" /></label>
        <label class="field"><span>当前体重（斤）</span><input class="input" id="body-weight" type="number" inputmode="decimal" min="40" max="600" step="0.1" value="${weightJin}" /></label>
      </div>
      <label class="field"><span>日常活动量</span>
        <select class="input" id="body-activity">
          ${ACTIVITY_LEVELS.map((item) => `<option value="${item.value}" ${Number(item.value) === activity ? 'selected' : ''}>${item.label} · ${item.hint}</option>`).join('')}
        </select>
      </label>
      <label class="field"><span>体重分析口径</span>
        <select class="input" id="weight-basis">
          <option value="morning" ${weightBasis() === 'morning' ? 'selected' : ''}>早晨体重（推荐）</option>
          <option value="evening" ${weightBasis() === 'evening' ? 'selected' : ''}>晚上体重</option>
        </select>
      </label>
      <div class="meta-inline">基础代谢 <strong>${meta.bmr}</strong> kcal · 日常消耗 <strong>${meta.tdee}</strong> kcal</div>
      <p class="tiny" style="margin:7px 0 0">已记录当天体重时，代谢会优先按当天体重计算。</p>
      <button class="btn btn-primary btn-block" style="margin-top:12px" data-action="save-settings">${icon('check')} 保存身体数据</button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head">
        <div class="head-with-icon">
          <span class="card-icon peach">${icon('flame')}</span>
          <div><h3>减脂目标</h3><p class="tiny" style="margin:2px 0 0">按当前身体数据计算</p></div>
        </div>
      </div>
      <div class="meta-tips" style="margin-top:10px">
        <div class="meta-tip">
          <div><span>温和减脂</span><strong>${meta.mild} kcal</strong><small>缺口 ${meta.mildDeficit}，约 ${weeklyJin(meta.mildDeficit)} 斤/周</small></div>
          <button class="mini-btn" data-action="apply-kcal-goal" data-kcal="${meta.mild}">设为目标</button>
        </div>
        <div class="meta-tip">
          <div><span>标准减脂</span><strong>${meta.standard} kcal</strong><small>缺口 ${meta.standardDeficit}，约 ${weeklyJin(meta.standardDeficit)} 斤/周</small></div>
          <button class="mini-btn" data-action="apply-kcal-goal" data-kcal="${meta.standard}">设为目标</button>
        </div>
      </div>
      <p class="tiny meta-note">摄入不要长期低于基础代谢；也可以保持摄入，用运动补足缺口。</p>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>每日目标</h3><span class="tiny">随时可以调整</span></div>
      <div class="form-grid">
        <label class="field"><span>热量目标（kcal）</span><input class="input" id="kcal-goal" type="number" inputmode="numeric" min="500" max="6000" value="${Number(settings.kcalGoal) || DEFAULT_SETTINGS.kcalGoal}" /></label>
        <label class="field"><span>饮水目标（ml）</span><input class="input" id="water-goal" type="number" inputmode="numeric" min="500" max="6000" value="${Number(settings.waterGoal) || DEFAULT_SETTINGS.waterGoal}" /></label>
      </div>
      <label class="field"><span>体重目标（斤，可不填）</span><input class="input" id="weight-goal" type="number" inputmode="decimal" min="0" max="600" step="0.1" value="${kgToJin(Number(settings.weightGoal) || 0)}" /></label>
      <button class="btn btn-soft btn-block" style="margin-top:10px" data-action="goal-forecast">${icon('target')} 看看多久能达成</button>
      <p class="tiny" style="margin:7px 0 0">按最近 7 天的体重趋势估算；记录越多越准。</p>
      <button class="btn btn-primary btn-block" style="margin-top:14px" data-action="save-settings">${icon('check')} 保存目标</button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>数据备份</h3><span class="tiny">数据只在本机</span></div>
      <p class="tiny" style="margin:6px 0 0">换手机、清理 Safari 数据前，建议先导出备份。备份文件包含菜谱图片。</p>
      <div class="backup-actions">
        <button class="btn btn-soft btn-block" data-action="export-data">${icon('download')} 导出备份</button>
        <button class="btn btn-ghost btn-block" data-action="import-data">${icon('upload')} 导入备份</button>
        <input id="import-file" type="file" accept="application/json,.json" style="display:none" />
      </div>
    </div>

    <div class="card install-card" style="margin-top:12px">
      <div class="card-head"><h3>安装到主屏幕</h3></div>
      <ol>
        <li>iPhone 用 Safari 打开本页面</li>
        <li>点底部分享按钮，选择「添加到主屏幕」</li>
        <li>之后从主屏幕打开，就能像 App 一样全屏使用，断网也能看已缓存页面</li>
      </ol>
      <button class="btn btn-block" style="margin-top:12px;background:#fff;color:var(--primary-deep)" data-action="install-app">${icon('check')} 我准备好了</button>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="card-head"><h3>数据说明</h3></div>
      <p class="tiny" style="margin:6px 0 0">记录、体重、菜谱图片和食物贴纸都保存在浏览器的 IndexedDB 中；抠图也只在本机进行，不上传服务器，换设备不会自动同步。</p>
      <div class="hr"></div>
      <button class="btn btn-soft btn-block" data-action="force-update">检查更新 / 清除缓存</button>
      <p class="tiny" style="margin:6px 0 0">不会删除你的记录，只刷新页面文件。</p>
      <button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="reset-food-library">恢复默认食物库</button>
      <button class="btn btn-danger btn-block" style="margin-top:8px" data-action="clear-data">${icon('trash')} 清空全部数据</button>
    </div>

    <p class="tiny" style="margin:16px 0 0;text-align:center">${esc(currentAppName())} · 本地版 · v${APP_VERSION}</p>
  `
}
function openFoodServingEditor(name) {
  const food = allFoods().find((item) => item.name === name)
  if (!food) return
  state.servingFoodName = food.name
  const meal = state.modalMeal || 'snack'
  const unit = food.unit || '份'
  const per = Math.round(Number(food.kcal) || 0)
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">添加到${MEAL_LABELS[meal]}</h2><p class="sheet-sub">${esc(food.name)} · 每${esc(unit)} ${per} kcal</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>数量（${esc(unit)}，可填 0.5）</span>
        <input class="input" id="food-serving-qty" type="number" inputmode="decimal" min="0.1" max="99" step="0.1" value="1" />
      </label>
      <div class="chips" style="margin-top:10px">
        ${[0.5, 1, 1.5, 2, 3].map((value) => `<button class="chip" data-action="food-serving-quick" data-value="${value}">${value}</button>`).join('')}
      </div>
      <div class="meta-inline">合计 <strong id="food-serving-total">${per}</strong> kcal</div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="add-food-serving" data-name="${esc(food.name)}">${icon('check')} 加入${MEAL_LABELS[meal]}</button>
    </div>
  `)
  setTimeout(() => {
    const input = document.getElementById('food-serving-qty')
    if (input) {
      input.focus()
      input.select()
    }
  }, 220)
}

function updateFoodServingTotal() {
  const food = allFoods().find((item) => item.name === state.servingFoodName)
  const input = document.getElementById('food-serving-qty')
  const label = document.getElementById('food-serving-total')
  if (!food || !input || !label) return
  const qty = Number(input.value) || 0
  label.textContent = String(Math.round((Number(food.kcal) || 0) * qty))
}

async function addFoodServing(name) {
  const food = allFoods().find((item) => item.name === name)
  if (!food) return
  const input = document.getElementById('food-serving-qty')
  const qty = Number(input?.value)
  if (!(qty >= 0.1 && qty <= 99)) {
    toast('数量请填 0.1–99')
    return
  }
  const meal = state.modalMeal || 'snack'
  state.day.meals.push({
    id: uid(),
    name: food.name,
    unit: food.unit || '份',
    kcal: Number(food.kcal) || 0,
    qty: round1(qty),
    meal,
  })
  await saveCurrentDay()
  state.recentFoods = [food, ...state.recentFoods.filter((item) => item.name !== food.name)].slice(0, 12)
  await kvSet('recentFoods', state.recentFoods)
  await recordFoodUsage([food.name], meal)
  state.servingFoodName = null
  closeSheet()
  render()
  toast(`已加入${MEAL_LABELS[meal]}`)
}

function openRecipeServingEditor(id) {
  const recipe = state.recipes.find((item) => String(item.id) === String(id))
  if (!recipe) return
  const versions = recipe.versions || []
  const version = recipePrimaryVersion(recipe)
  if (!version) return
  state.servingRecipeId = recipe.id
  state.servingRecipeVersionId = version.id
  const meal = state.modalMeal || 'snack'
  const per = recipeCalories(version)
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">添加到${MEAL_LABELS[meal]}</h2><p class="sheet-sub" id="recipe-serving-sub">${esc(recipe.name)} · ${esc(recipeCategory(recipe))}${versions.length > 1 ? ` · ${esc(version.label)}` : ''} · 每份 ${per} kcal</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      ${versions.length > 1
        ? `<label class="field"><span>这次做的是哪个做法</span>
            <select class="input" id="recipe-serving-version">
              ${versions.map((item) => `<option value="${esc(item.id)}" ${String(item.id) === String(version.id) ? 'selected' : ''}>${esc(item.label)} · ${recipeCalories(item)} kcal</option>`).join('')}
            </select>
          </label>`
        : ''}
      <label class="field"><span>份数（可填 0.5）</span>
        <input class="input" id="recipe-serving-qty" type="number" inputmode="decimal" min="0.1" max="99" step="0.1" value="1" />
      </label>
      <div class="chips" style="margin-top:10px">
        ${[0.5, 1, 1.5, 2, 3].map((value) => `<button class="chip" data-action="recipe-serving-quick" data-value="${value}">${value}</button>`).join('')}
      </div>
      <div class="meta-inline">合计 <strong id="recipe-serving-total">${per}</strong> kcal</div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="add-recipe-serving" data-id="${recipe.id}">${icon('check')} 加入${MEAL_LABELS[meal]}</button>
    </div>
  `)
  setTimeout(() => {
    const input = document.getElementById('recipe-serving-qty')
    if (input) {
      input.focus()
      input.select()
    }
  }, 220)
}

function updateRecipeServingTotal() {
  const recipe = state.recipes.find((item) => String(item.id) === String(state.servingRecipeId))
  const version =
    recipeVersionById(recipe, state.servingRecipeVersionId) || recipePrimaryVersion(recipe)
  const input = document.getElementById('recipe-serving-qty')
  const label = document.getElementById('recipe-serving-total')
  if (!recipe || !version || !input || !label) return
  const qty = Number(input.value) || 0
  const per = recipeCalories(version)
  label.textContent = String(Math.round(per * qty))
  const sub = document.getElementById('recipe-serving-sub')
  if (sub) {
    sub.innerHTML = `${esc(recipe.name)} · ${esc(recipeCategory(recipe))}${(recipe.versions || []).length > 1 ? ` · ${esc(version.label)}` : ''} · 每份 ${per} kcal`
  }
}

async function addRecipeServing(id) {
  const recipe = state.recipes.find((item) => String(item.id) === String(id))
  if (!recipe) return
  const version =
    recipeVersionById(recipe, state.servingRecipeVersionId) || recipePrimaryVersion(recipe)
  if (!version) return
  const input = document.getElementById('recipe-serving-qty')
  const qty = Number(input?.value)
  if (!(qty >= 0.1 && qty <= 99)) {
    toast('份数请填 0.1–99')
    return
  }
  const meal = state.modalMeal || 'snack'
  const withVersion = (recipe.versions || []).length > 1
  state.day.meals.push({
    id: uid(),
    name: withVersion ? `${recipe.name} · ${version.label}` : recipe.name,
    unit: '份',
    kcal: recipeCalories(version),
    qty: round1(qty),
    meal,
    recipeId: recipe.id,
    recipeVersionId: version.id,
  })
  await saveCurrentDay()
  state.servingRecipeId = null
  state.servingRecipeVersionId = null
  closeSheet()
  render()
  toast(`已加入${MEAL_LABELS[meal]}`)
}
async function saveCustomFood() {
  const originalName = state.editingCustomFoodName || null
  const name = document.getElementById('custom-food-name')?.value.trim()
  const unit = document.getElementById('custom-food-unit')?.value.trim() || '份'
  const kcal = Number(document.getElementById('custom-food-kcal')?.value)
  if (!name) {
    toast('请填写食物名称')
    return
  }
  if (!(kcal > 0)) {
    toast('请填写大于 0 的热量')
    return
  }
  const isHidden = state.hiddenFoods.includes(name)
  const original = originalName ? allFoods().find((item) => item.name === originalName) : null
  const originalBuiltIn = originalName
    ? FOODS.some((item) => item.name === originalName)
    : false
  const duplicateCustom = state.customFoods.some(
    (item) => item.name === name && item.name !== originalName && !isHidden,
  )
  const duplicateBuiltIn =
    FOODS.some((item) => item.name === name) && !isHidden && name !== originalName
  if (duplicateCustom || duplicateBuiltIn) {
    toast('已经有同名食物了')
    return
  }
  state.customFoods = [
    {
      name,
      unit,
      kcal: Math.round(kcal),
      cat: original?.cat || '自定义',
    },
    ...state.customFoods.filter(
      (item) => item.name !== originalName && item.name !== name,
    ),
  ]
  // 重新添加之前删掉的名字时，要把它从隐藏列表里移除
  let nextHidden = state.hiddenFoods.filter(
    (item) => item !== name && item !== originalName,
  )
  // 内置食物改名后隐藏原内置项，避免列表里同时出现新旧两个
  if (originalBuiltIn && originalName && originalName !== name) {
    nextHidden = [...nextHidden, originalName]
  }
  state.hiddenFoods = [...new Set(nextHidden)]
  if (originalName && originalName !== name) {
    state.recentFoods = state.recentFoods.map((item) =>
      item.name === originalName ? { ...item, name } : item,
    )
    if (state.foodUsage?.[originalName]) {
      const usage = { ...state.foodUsage }
      usage[name] = usage[originalName]
      delete usage[originalName]
      state.foodUsage = usage
    }
  }
  state.editingCustomFoodName = null
  await kvSet('customFoods', state.customFoods)
  await kvSet('hiddenFoods', state.hiddenFoods)
  await kvSet('recentFoods', state.recentFoods)
  await kvSet('foodUsage', state.foodUsage)
  openFoodModal(state.modalMeal)
  toast(originalName ? '食物已更新' : '已保存自定义食物')
}

function openQtyEditor(id) {
  const item = state.day.meals.find((meal) => String(meal.id) === String(id))
  if (!item) return
  state.editingQtyId = item.id
  const unit = esc(item.unit || '份')
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">修改数量</h2><p class="sheet-sub">${esc(item.name)} · 每${unit} ${Math.round(Number(item.kcal) || 0)} kcal</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>数量（${unit}）</span>
        <input class="input" id="edit-qty-input" type="number" inputmode="decimal" min="0.1" max="99" step="0.1" value="${formatQty(Number(item.qty) || 1)}" />
      </label>
      <div class="chips" style="margin-top:10px">
        ${[0.5, 1, 1.5, 2, 3].map((value) => `<button class="chip" data-action="qty-quick" data-value="${value}">${value}</button>`).join('')}
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-qty-edit" data-id="${esc(item.id)}">${icon('check')} 保存数量</button>
    </div>
  `)
  setTimeout(() => {
    const input = document.getElementById('edit-qty-input')
    if (input) {
      input.focus()
      input.select()
    }
  }, 220)
}

async function saveQtyEdit(id) {
  const item = state.day.meals.find((meal) => String(meal.id) === String(id))
  if (!item) return
  const value = Number(document.getElementById('edit-qty-input')?.value)
  if (!(value >= 0.1 && value <= 99)) {
    toast('数量请填 0.1–99')
    return
  }
  item.qty = round1(value)
  await saveCurrentDay()
  state.editingQtyId = null
  closeSheet()
  render()
  toast('数量已更新')
}

function openMealEdit(id) {
  const item = state.day.meals.find((meal) => String(meal.id) === String(id))
  if (!item) return
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">编辑食物</h2><p class="sheet-sub">热量按每份计算 · 归在${MEAL_LABELS[item.meal] || '餐次'}</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>食物名称</span><input class="input" id="edit-meal-name" value="${esc(item.name)}" maxlength="30" /></label>
      <div class="form-grid">
        <label class="field"><span>份量单位</span><input class="input" id="edit-meal-unit" value="${esc(item.unit || '份')}" maxlength="10" /></label>
        <label class="field"><span>每份热量（kcal）</span><input class="input" id="edit-meal-kcal" type="number" inputmode="numeric" min="0" max="5000" value="${Math.round(Number(item.kcal) || 0)}" /></label>
      </div>
      <label class="field"><span>数量（可填 0.5）</span><input class="input" id="edit-meal-qty" type="number" inputmode="decimal" min="0.1" max="99" step="0.1" value="${formatQty(Number(item.qty) || 1)}" /></label>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-meal-edit" data-id="${esc(item.id)}">${icon('check')} 保存修改</button>
    </div>
  `)
}

async function saveMealEdit(id) {
  const item = state.day.meals.find((meal) => String(meal.id) === String(id))
  if (!item) return
  const name = document.getElementById('edit-meal-name')?.value.trim()
  const unit = document.getElementById('edit-meal-unit')?.value.trim() || '份'
  const kcal = Number(document.getElementById('edit-meal-kcal')?.value)
  const qty = Number(document.getElementById('edit-meal-qty')?.value)
  if (!name) {
    toast('请填写食物名称')
    return
  }
  if (!(kcal >= 0)) {
    toast('请填写正确的热量')
    return
  }
  if (!(qty >= 0.1)) {
    toast('数量至少填 0.1')
    return
  }
  item.name = name
  item.unit = unit
  item.kcal = Math.round(kcal)
  item.qty = round1(clamp(qty, 0.1, 99))
  await saveCurrentDay()
  closeSheet()
  render()
  toast('食物已修改')
}

function openWaterCustom() {
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">自定义饮水</h2><p class="sheet-sub">今日已喝 ${state.day.water} ml</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>水量（ml）</span><input class="input" id="water-custom-ml" type="number" inputmode="numeric" min="1" max="5000" value="250" /></label>
      <div class="chips" style="margin-top:10px">
        ${[100, 175, 200, 350, 500].map((ml) => `<button class="chip" data-action="water-quick" data-ml="${ml}">${ml} ml</button>`).join('')}
      </div>
      <div class="action-row" style="margin-top:16px">
        <button class="btn btn-primary" data-action="water-custom-add">${icon('plus')} 增加</button>
        <button class="btn btn-soft" data-action="water-custom-set">设为总量</button>
      </div>
    </div>
  `)
}

async function applyWaterCustom(mode) {
  const ml = Number(document.getElementById('water-custom-ml')?.value)
  if (!(ml >= 0 && ml <= 5000)) {
    toast('请输入 0–5000 ml')
    return
  }
  state.day.water = mode === 'set' ? Math.round(ml) : (Number(state.day.water) || 0) + Math.round(ml)
  await saveCurrentDay()
  closeSheet()
  render()
  toast(mode === 'set' ? '饮水总量已更新' : '饮水已记录')
}

async function saveWeight() {
  const morningInput = document.getElementById('weight-morning-input')
  const eveningInput = document.getElementById('weight-evening-input')
  if (!morningInput || !eveningInput) return
  const morningRaw = morningInput.value.trim()
  const eveningRaw = eveningInput.value.trim()
  if (!morningRaw && !eveningRaw) {
    state.day.weightMorning = 0
    state.day.weightEvening = 0
    state.day.weight = null
    await saveCurrentDay()
    render()
    toast('已清除今天的体重')
    return
  }
  const parse = (raw) => {
    if (raw === '') return 0
    const value = Number(raw)
    if (!(value >= 40 && value <= 600)) return NaN
    return jinToKg(value)
  }
  const morning = parse(morningRaw)
  const evening = parse(eveningRaw)
  if (Number.isNaN(morning) || Number.isNaN(evening)) {
    toast('早晨/晚上体重请填 40–600 斤')
    return
  }
  state.day.weightMorning = morning
  state.day.weightEvening = evening
  state.day.weight = morning || evening
  await saveCurrentDay()
  render()
  toast('体重已记录')
}

async function saveSettings() {
  const appName = document.getElementById('app-name')?.value.trim()
  const kcal = Number(document.getElementById('kcal-goal')?.value)
  const water = Number(document.getElementById('water-goal')?.value)
  const weightGoalJin = Number(document.getElementById('weight-goal')?.value) || 0
  const gender = document.getElementById('body-gender')?.value === 'male' ? 'male' : 'female'
  const age = Number(document.getElementById('body-age')?.value)
  const height = Number(document.getElementById('body-height')?.value)
  const weightJin = Number(document.getElementById('body-weight')?.value)
  const activity = Number(document.getElementById('body-activity')?.value) || DEFAULT_SETTINGS.activity
  const nextWeightBasis =
    document.getElementById('weight-basis')?.value === 'evening' ? 'evening' : 'morning'

  if (!appName || appName.length > 20) {
    toast('App 名称请填 1–20 个字')
    return
  }
  if (!(kcal >= 500 && kcal <= 6000)) {
    toast('热量目标请填 500–6000 kcal')
    return
  }
  if (!(water >= 500 && water <= 6000)) {
    toast('饮水目标请填 500–6000 ml')
    return
  }
  if (weightGoalJin < 0 || weightGoalJin > 600) {
    toast('体重目标请填 0–600 斤')
    return
  }
  if (!(age >= 10 && age <= 100)) {
    toast('年龄请填 10–100 岁')
    return
  }
  if (!(height >= 100 && height <= 250)) {
    toast('身高请填 100–250 cm')
    return
  }
  if (!(weightJin >= 40 && weightJin <= 600)) {
    toast('当前体重请填 40–600 斤')
    return
  }

  state.settings = {
    ...state.settings,
    appName,
    kcalGoal: Math.round(kcal),
    waterGoal: Math.round(water),
    weightGoal: jinToKg(weightGoalJin),
    gender,
    age: Math.round(age),
    height: Math.round(height),
    weightKg: jinToKg(weightJin),
    activity,
    weightBasis: nextWeightBasis,
  }
  await kvSet('settings', state.settings)
  applyAppName()
  await loadDayAndWeight(state.date)
  render()
  toast('设置已保存')
}

async function saveExercise(name) {
  const exercise = allExercises().find((item) => item.name === name)
  const minutes = Number(document.getElementById('exercise-minutes')?.value)
  if (!exercise || !(minutes >= 1 && minutes <= 600)) {
    toast('请输入 1–600 分钟')
    return
  }
  const estimated = Math.round(((Number(exercise.kcal30) || 0) * minutes) / 30)
  const rawKcal = Number(document.getElementById('exercise-kcal-input')?.value)
  const kcal = Number.isFinite(rawKcal) && rawKcal >= 0 ? Math.round(rawKcal) : estimated
  state.day.exercises.push({
    id: uid(),
    name: exercise.name,
    minutes: Math.round(minutes),
    kcal,
  })
  await saveCurrentDay()
  closeSheet()
  render()
  toast('运动已打卡')
}

function openExerciseEdit(id) {
  const item = state.day.exercises.find((exercise) => String(exercise.id) === String(id))
  if (!item) return
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">编辑运动</h2><p class="sheet-sub">时长和消耗都可以手动修改</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>运动名称</span><input class="input" id="edit-exercise-name" value="${esc(item.name)}" maxlength="30" /></label>
      <div class="form-grid">
        <label class="field"><span>时长（分钟）</span><input class="input" id="edit-exercise-minutes" type="number" inputmode="numeric" min="1" max="600" value="${Number(item.minutes) || 30}" /></label>
        <label class="field"><span>消耗（kcal）</span><input class="input" id="edit-exercise-kcal" type="number" inputmode="numeric" min="0" max="5000" value="${Math.round(Number(item.kcal) || 0)}" /></label>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-action="save-exercise-edit" data-id="${esc(item.id)}">${icon('check')} 保存修改</button>
    </div>
  `)
}

async function saveExerciseEdit(id) {
  const item = state.day.exercises.find((exercise) => String(exercise.id) === String(id))
  if (!item) return
  const name = document.getElementById('edit-exercise-name')?.value.trim()
  const minutes = Number(document.getElementById('edit-exercise-minutes')?.value)
  const kcal = Number(document.getElementById('edit-exercise-kcal')?.value)
  if (!name) {
    toast('请填写运动名称')
    return
  }
  if (!(minutes >= 1 && minutes <= 600)) {
    toast('请输入 1–600 分钟')
    return
  }
  if (!(kcal >= 0 && kcal <= 5000)) {
    toast('请输入 0–5000 kcal')
    return
  }
  item.name = name
  item.minutes = Math.round(minutes)
  item.kcal = Math.round(kcal)
  await saveCurrentDay()
  closeSheet()
  render()
  toast('运动已修改')
}

async function saveCustomExercise() {
  const name = document.getElementById('custom-exercise-name')?.value.trim()
  const kcal30 = Number(document.getElementById('custom-exercise-kcal')?.value)
  if (!name) {
    toast('请填写运动名称')
    return
  }
  if (!(kcal30 > 0)) {
    toast('请填写大于 0 的热量')
    return
  }
  state.customExercises = [
    { name, kcal30: Math.round(kcal30) },
    ...state.customExercises.filter((item) => item.name !== name),
  ]
  await kvSet('customExercises', state.customExercises)
  openExerciseModal()
  toast('已保存自定义运动')
}

async function saveRecipeFromForm() {
  const draft = state.recipeDraft
  if (!draft) return
  captureRecipeFormDraft()
  const name = draft.name.trim()
  if (!name) {
    toast('请填写菜名')
    return
  }
  if (!recipeCategoryLabels().includes(draft.category)) {
    toast('请选择品类')
    return
  }
  if (!draft.versions.length) {
    toast('至少保留一个做法')
    return
  }
  const invalidIndex = draft.versions.findIndex(
    (version) => !Number.isFinite(version.calories) || version.calories < 0 || version.calories > 5000,
  )
  if (invalidIndex >= 0) {
    const invalid = draft.versions[invalidIndex]
    state.recipeFormVersionId = invalid.id
    state.recipeFormPhotoIndex = 0
    state.recipeCaloriesTouched = true
    state.recipeCaloriesEstimated = false
    renderRecipeFormSheet()
    toast(`请检查「${invalid.label}」的热量（0–5000 kcal）`)
    return
  }
  const versions = draft.versions.map((version, index) =>
    normalizeRecipeVersion(version, index, draft, draft.category),
  )
  const primary =
    versions.find((version) => String(version.id) === String(draft.primaryVersionId)) ||
    versions[versions.length - 1]
  draft.primaryVersionId = primary.id
  const allImages = recipeAllImages({ versions })
  let cover = draft.coverImage
  if (!cover || !allImages.includes(cover)) {
    cover = primary.images[0] || allImages[0] || ''
  }
  const payload = {
    name,
    category: draft.category,
    tags: draft.tags,
    versions,
    primaryVersionId: primary.id,
    image: cover,
    coverImage: cover,
    createdAt: draft.createdAt || Date.now(),
    updatedAt: Date.now(),
  }
  applyRecipePrimaryFields(payload)
  if (draft.id) payload.id = draft.id
  await saveRecipe(payload)
  state.recipes = (await listRecipes())
    .map(normalizeRecipe)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  closeSheet()
  render()
  toast(draft.id ? '菜品已更新' : '菜品已保存')
}

function switchRecipeFormVersion(versionId) {
  const draft = state.recipeDraft
  const target = recipeVersionById(draft, versionId)
  if (!draft || !target) return
  captureRecipeFormDraft()
  state.recipeFormVersionId = target.id
  state.recipeFormPhotoIndex = 0
  state.recipeCaloriesTouched = !target.caloriesEstimated
  state.recipeCaloriesEstimated = Boolean(target.caloriesEstimated)
  renderRecipeFormSheet()
}

function addRecipeFormVersion() {
  const draft = state.recipeDraft
  if (!draft) return
  captureRecipeFormDraft()
  const source = recipeDraftVersion()
  const version = createDraftRecipeVersion(draft, source)
  draft.versions.push(version)
  draft.primaryVersionId = version.id
  state.recipeFormVersionId = version.id
  state.recipeFormPhotoIndex = 0
  state.recipeCaloriesTouched = !version.caloriesEstimated
  state.recipeCaloriesEstimated = Boolean(version.caloriesEstimated)
  renderRecipeFormSheet()
  toast('已新增做法，照片请重新添加')
}

function deleteRecipeFormVersion() {
  const draft = state.recipeDraft
  if (!draft || draft.versions.length <= 1) return
  captureRecipeFormDraft()
  const active = recipeDraftVersion()
  if (!active) return
  if (!confirm(`确定删除「${active.label}」这个做法吗？`)) return
  const index = draft.versions.findIndex((version) => String(version.id) === String(active.id))
  draft.versions.splice(index, 1)
  if (String(draft.primaryVersionId) === String(active.id)) {
    draft.primaryVersionId = draft.versions[draft.versions.length - 1].id
  }
  if (draft.coverImage && active.images.includes(draft.coverImage)) {
    draft.coverImage = draft.versions.flatMap((version) => version.images)[0] || ''
  }
  const next = draft.versions[Math.max(0, index - 1)] || draft.versions[0]
  state.recipeFormVersionId = next.id
  state.recipeFormPhotoIndex = 0
  state.recipeCaloriesTouched = !next.caloriesEstimated
  state.recipeCaloriesEstimated = Boolean(next.caloriesEstimated)
  renderRecipeFormSheet()
  toast('做法已删除')
}

function selectRecipeFormPhoto(index) {
  const version = recipeDraftVersion()
  if (!version) return
  captureRecipeFormDraft()
  state.recipeFormPhotoIndex = Math.max(0, Math.min(index, version.images.length - 1))
  renderRecipeFormSheet()
}

function setRecipeFormCover() {
  const draft = state.recipeDraft
  const version = recipeDraftVersion()
  if (!draft || !version) return
  captureRecipeFormDraft()
  const image = version.images[state.recipeFormPhotoIndex]
  if (!image) return
  draft.coverImage = image
  renderRecipeFormSheet()
  toast('已设为首页封面')
}

function removeRecipeFormPhoto() {
  const draft = state.recipeDraft
  const version = recipeDraftVersion()
  if (!draft || !version) return
  captureRecipeFormDraft()
  const index = Math.max(0, Math.min(Number(state.recipeFormPhotoIndex) || 0, version.images.length - 1))
  const image = version.images[index]
  if (!image) return
  if (!confirm('确定删除这张照片吗？')) return
  version.images.splice(index, 1)
  if (draft.coverImage === image) {
    draft.coverImage = draft.versions.flatMap((item) => item.images)[0] || ''
  }
  state.recipeFormPhotoIndex = Math.max(0, Math.min(index, version.images.length - 1))
  renderRecipeFormSheet()
  toast('照片已删除')
}

function recropRecipeFormPhoto() {
  const draft = state.recipeDraft
  const version = recipeDraftVersion()
  const index = Math.max(0, Math.min(Number(state.recipeFormPhotoIndex) || 0, (version?.images.length || 1) - 1))
  const source = version?.images[index]
  if (!draft || !source) {
    toast('先选择一张照片')
    return
  }
  captureRecipeFormDraft()
  openCropTool(source, {
    onConfirm: async (cropped) => {
      const currentDraft = state.recipeDraft
      const current = recipeDraftVersion()
      if (!currentDraft || !current) return
      const old = current.images[index]
      current.images[index] = cropped
      if (currentDraft.coverImage === old) currentDraft.coverImage = cropped
      renderRecipeFormSheet()
      toast('照片已更新')
    },
  })
}

async function setRecipeDetailCover(recipeId) {
  const recipe = state.recipes.find((item) => String(item.id) === String(recipeId))
  const gallery = document.querySelector('#recipe-detail-version [data-gallery]')
  if (!recipe || !gallery) return
  const version = recipeVersionById(recipe, gallery.dataset.versionId)
  const track = gallery.querySelector('[data-gallery-track]')
  const index = Math.max(
    0,
    Math.min(
      (version?.images.length || 1) - 1,
      Math.round((track?.scrollLeft || 0) / Math.max(1, track?.clientWidth || 1)),
    ),
  )
  const image = version?.images[index]
  if (!image) return
  if (image === recipe.image) {
    toast('已经是首页封面')
    return
  }
  recipe.image = image
  recipe.coverImage = image
  await saveRecipe({ ...recipe })
  gallery.querySelectorAll('.recipe-gallery-slide').forEach((slide, slideIndex) => {
    slide.classList.toggle('is-cover', version.images[slideIndex] === image)
  })
  gallery.dispatchEvent(new Event('gallery-update'))
  render()
  toast('已设为首页封面')
}

async function setRecipePrimaryVersion(recipeId, versionId) {
  const recipe = state.recipes.find((item) => String(item.id) === String(recipeId))
  const version = recipeVersionById(recipe, versionId)
  if (!recipe || !version) return
  recipe.primaryVersionId = version.id
  applyRecipePrimaryFields(recipe)
  await saveRecipe({ ...recipe })
  const tabs = document.getElementById('recipe-detail-tabs')
  if (tabs) tabs.innerHTML = recipeVersionTabsHTML(recipe, version.id)
  const subactions = document.getElementById('recipe-detail-subactions')
  if (subactions) subactions.innerHTML = recipeDetailSubactionsHTML(recipe, version)
  requestAnimationFrame(() => centerRecipeVersionTab())
  render()
  toast(`已把「${version.label}」设为首页做法`)
}

async function deleteRecipe(id) {
  const recipe = state.recipes.find((item) => String(item.id) === String(id))
  if (!recipe) return
  const versionCount = (recipe.versions || []).length
  const question =
    versionCount > 1
      ? `确定删除「${recipe.name}」和全部 ${versionCount} 个做法吗？`
      : `确定删除「${recipe.name}」吗？`
  if (!confirm(question)) return
  await removeRecipe(recipe.id)
  state.recipes = (await listRecipes())
    .map(normalizeRecipe)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  closeSheet()
  render()
  toast('菜品已删除')
}

function wheelRecipes() {
  const category = state.wheelCategory || '全部'
  return category === '全部'
    ? state.recipes
    : state.recipes.filter((recipe) => recipeCategory(recipe) === category)
}

function drawWheel() {
  const canvas = document.getElementById('wheel-canvas')
  if (!canvas) return
  const size = Math.min(320, window.innerWidth - 80)
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  canvas.width = Math.round(size * dpr)
  canvas.height = Math.round(size * dpr)
  canvas.style.width = `${size}px`
  canvas.style.height = `${size}px`
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const recipes = wheelRecipes()
  const center = size / 2
  const radius = center - 6
  ctx.clearRect(0, 0, size, size)

  if (!recipes.length) {
    ctx.beginPath()
    ctx.arc(center, center, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#fbe3e7'
    ctx.fill()
    ctx.fillStyle = '#b85f70'
    ctx.font = '600 14px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('这个分类还没有菜', center, center - 4)
    ctx.fillText('先添加几道吧', center, center + 18)
    return
  }

  const colors = ['#f7c5cc', '#f9d5a7', '#b5e5d6', '#b8d4e3', '#e0c8d0', '#fce6d6', '#b8d8c0', '#fde2e4']
  const segment = (Math.PI * 2) / recipes.length
  const rotation = state.wheelRotation || 0
  recipes.forEach((recipe, index) => {
    const start = -Math.PI / 2 + index * segment + rotation
    ctx.beginPath()
    ctx.moveTo(center, center)
    ctx.arc(center, center, radius, start, start + segment)
    ctx.closePath()
    ctx.fillStyle = colors[index % colors.length]
    ctx.fill()

    ctx.save()
    ctx.translate(center, center)
    const labelAngle = start + segment / 2
    ctx.rotate(labelAngle)
    ctx.fillStyle = '#4f3b42'
    ctx.font = '600 11px "PingFang SC", "Microsoft YaHei", sans-serif'
    const label = recipe.name.length > 7 ? `${recipe.name.slice(0, 7)}…` : recipe.name
    if (Math.cos(labelAngle) < 0) {
      ctx.rotate(Math.PI)
      ctx.textAlign = 'left'
      ctx.fillText(label, -(radius - 16), 4)
    } else {
      ctx.textAlign = 'right'
      ctx.fillText(label, radius - 16, 4)
    }
    ctx.restore()
  })

  ctx.beginPath()
  ctx.arc(center, center, 34, 0, Math.PI * 2)
  ctx.fillStyle = '#fffdf9'
  ctx.fill()
  ctx.strokeStyle = '#f3e4da'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#b85f70'
  ctx.font = '700 14px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('今天吃', center, center - 2)
  ctx.fillText('什么', center, center + 16)
}

function openWheelPicker(category = '全部') {
  if (!state.recipes.length) {
    toast('还没有菜谱，先添加几道吧')
    return
  }
  const categories = ['全部', ...recipeCategoryLabels()]
  const selected = categories.includes(category) ? category : '全部'
  state.wheelCategory = selected
  state.wheelRotation = 0
  state.wheelSpinning = false
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">今天吃什么</h2><p class="sheet-sub">转一道菜，或按热量自动配一组</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="chips category-chips wheel-tabs">
        ${categories
          .map((label) => {
            const active = selected === label
            const style =
              active && label !== '全部'
                ? `background:${esc(categoryColor(label))};color:var(--ink)`
                : ''
            return `<button class="chip ${active ? 'active' : ''}" style="${style}" data-action="wheel-category" data-category="${esc(label)}">${esc(label)}</button>`
          })
          .join('')}
      </div>
      <div class="wheel-target-card">
        <div class="wheel-target-head"><span>目标热量</span><em>留空则随机转一道菜</em></div>
        <div class="wheel-target-row">
          <input class="input" id="wheel-target" type="number" inputmode="numeric" min="0" max="5000" step="10" placeholder="例如 600" data-no-autofocus />
          <span>kcal</span>
        </div>
        <div class="chips wheel-target-chips">
          ${[300, 400, 500, 600, 700, 800].map((value) => `<button type="button" class="chip" data-action="wheel-target-quick" data-value="${value}">${value}</button>`).join('')}
        </div>
        <p class="wheel-target-hint">会优先搭配不同种类，避免重复饮品/甜点，尽量接近目标；有小误差是正常的。</p>
      </div>
      <div class="wheel-stage">
        <div class="wheel-pointer"></div>
        <canvas id="wheel-canvas"></canvas>
      </div>
      <button class="btn btn-primary btn-block wheel-spin" data-action="spin-wheel">开始转</button>
      <div id="wheel-result"></div>
    </div>
  `)
  setTimeout(() => {
    drawWheel()
    updateWheelTargetUI()
  }, 40)
}

function showWheelResult(recipe) {
  const result = document.getElementById('wheel-result')
  if (!result) return
  const mainSpin = document.querySelector('.wheel-spin')
  if (mainSpin) mainSpin.style.display = 'none'
  result.innerHTML = `<div class="wheel-result-card">
      <div class="wheel-result-img">${
        recipe.image
          ? `<img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" />`
          : `<div class="rc-placeholder">${icon('image')}</div>`
      }</div>
      <div class="wheel-result-info">
        <strong>${esc(recipe.name)}</strong>
        <span>${esc(recipeCategory(recipe))} · ${recipeCalories(recipe)} kcal</span>
      </div>
    </div>
    <div class="action-row" style="margin-top:10px">
      <button class="btn btn-soft" data-action="spin-wheel">再转一次</button>
      <button class="btn btn-primary" data-action="view-recipe" data-id="${recipe.id}">查看详情</button>
    </div>`
  requestAnimationFrame(() => result.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
}

function shuffleList(list) {
  const out = list.slice()
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[out[index], out[swap]] = [out[swap], out[index]]
  }
  return out
}

function buildWheelCombo(target) {
  const pool = wheelRecipes()
    .map((recipe) => ({ recipe, per: recipeCalories(recipe) }))
    .filter((item) => item.per > 0)
  if (!pool.length) return null
  const maxItems = Math.max(1, Math.min(5, Math.ceil(target / 240)))
  const idealCount = Math.max(1, Math.min(5, Math.round(target / 280)))
  const portions = [0.5, 1, 1.5, 2]
  const byCategory = new Map()
  for (const item of pool) {
    const category = recipeCategory(item.recipe)
    if (!byCategory.has(category)) byCategory.set(category, [])
    byCategory.get(category).push(item)
  }
  const categoryPool = [...byCategory.keys()]
  const candidates = []
  for (let attempt = 0; attempt < 520; attempt += 1) {
    const count = 1 + Math.floor(Math.random() * Math.min(maxItems, pool.length))
    const pickedCategories = shuffleList(categoryPool).slice(0, count)
    const chosen = pickedCategories.map((category) => {
      const options = byCategory.get(category) || pool
      return options[Math.floor(Math.random() * options.length)]
    })
    if (chosen.length < count) {
      const remaining = shuffleList(pool).filter(
        (entry) => !chosen.some((item) => String(item.recipe.id) === String(entry.recipe.id)),
      )
      chosen.push(...remaining.slice(0, count - chosen.length))
    }
    const items = chosen.map((item) => ({ recipe: item.recipe, per: item.per, portion: 1 }))
    const last = items[items.length - 1]
    if (last) {
      const others = items.slice(0, -1).reduce((sum, item) => sum + item.per * item.portion, 0)
      let bestPortion = 1
      let bestError = Infinity
      for (const portion of portions) {
        const error =
          Math.abs(others + last.per * portion - target) +
          (portion > 2 ? 3 : 0) +
          (portion < 0.75 ? 2 : 0)
        if (error < bestError) {
          bestError = error
          bestPortion = portion
        }
      }
      last.portion = bestPortion
    }
    if (items.length > 1 && Math.random() < 0.4) {
      const item = items[Math.floor(Math.random() * items.length)]
      item.portion = portions[Math.floor(Math.random() * portions.length)]
    }
    const detailed = items.map((item) => ({
      recipe: item.recipe,
      portion: round1(item.portion),
      kcal: Math.round(item.per * item.portion),
    }))
    const total = detailed.reduce((sum, item) => sum + item.kcal, 0)
    const diff = Math.abs(total - target)
    const categoryCounts = new Map()
    detailed.forEach((item) => {
      const category = recipeCategory(item.recipe)
      categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1)
    })
    const duplicateCategoryPenalty = [...categoryCounts.values()].reduce(
      (sum, count) => sum + Math.max(0, count - 1) * 55,
      0,
    )
    const treatCount = detailed.filter((item) =>
      ['饮品', '零食', '甜点其他'].includes(recipeCategory(item.recipe)),
    ).length
    const treatPenalty = Math.max(0, treatCount - 1) * 75
    const countPenalty =
      Math.abs(detailed.length - idealCount) * 14 + Math.max(0, detailed.length - idealCount) * 4
    const overPenalty = Math.max(0, total - target) * 0.22
    const smallPenalty = detailed.some((item) => item.portion < 1) ? 4 : 0
    candidates.push({
      items: detailed,
      total,
      diff,
      score:
        diff +
        countPenalty +
        duplicateCategoryPenalty +
        treatPenalty +
        overPenalty +
        smallPenalty,
    })
  }
  candidates.sort((a, b) => a.score - b.score)
  const best = candidates[0]
  if (!best) return null
  const close = candidates.filter((candidate) => candidate.score <= best.score + 10).slice(0, 10)
  return close[Math.floor(Math.random() * close.length)] || best
}

function showWheelComboResult(combo, target) {
  const result = document.getElementById('wheel-result')
  if (!result) return
  const mainSpin = document.querySelector('.wheel-spin')
  if (mainSpin) mainSpin.style.display = 'none'
  const diff = combo.total - target
  const diffText =
    diff === 0 ? '刚好达标' : diff > 0 ? `多 ${diff} kcal` : `少 ${Math.abs(diff)} kcal`
  result.innerHTML = `<div class="wheel-combo-card">
      <div class="wheel-combo-head">
        <div><strong>${combo.total} kcal</strong><span>目标 ${target} kcal · ${diffText}</span></div>
        <em>${combo.items.length} 样</em>
      </div>
      <div class="wheel-combo-list">
        ${combo.items
          .map(
            (item) => `<button type="button" class="wheel-combo-item" data-action="view-recipe" data-id="${item.recipe.id}">
              <span class="wheel-combo-thumb">${
                item.recipe.image
                  ? `<img src="${esc(item.recipe.image)}" alt="${esc(item.recipe.name)}" loading="lazy" />`
                  : `<div class="rc-placeholder">${icon('image')}</div>`
              }</span>
              <span class="wheel-combo-info">
                <strong>${esc(item.recipe.name)}</strong>
                <small>${item.portion} 份 · ${item.kcal} kcal · ${esc(recipeCategory(item.recipe))}</small>
              </span>
              ${icon('right')}
            </button>`,
          )
          .join('')}
      </div>
    </div>
    <div class="action-row" style="margin-top:10px">
      <button class="btn btn-soft" data-action="spin-wheel">换一组</button>
      <button class="btn btn-ghost" data-action="close-modal">完成</button>
    </div>`
  requestAnimationFrame(() => result.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
}

function updateWheelTargetUI() {
  const input = document.getElementById('wheel-target')
  if (!input) return
  const target = Math.max(0, Number(input.value) || 0)
  const spin = document.querySelector('.wheel-spin')
  if (spin) spin.textContent = target > 0 ? '按热量配一组' : '开始转'
  document.querySelectorAll('.wheel-target-chips .chip').forEach((chip) => {
    chip.classList.toggle('active', Number(chip.dataset.value) === target)
  })
}

function spinWheel() {
  if (state.wheelSpinning) return
  const recipes = wheelRecipes()
  if (!recipes.length) {
    toast('这个分类还没有菜')
    return
  }
  const canvas = document.getElementById('wheel-canvas')
  if (!canvas) return
  const target = Math.max(0, Math.round(Number(document.getElementById('wheel-target')?.value) || 0))
  state.wheelSpinning = true
  const from = state.wheelRotation || 0
  const extra = Math.PI * 2 * 6 + Math.random() * Math.PI * 2
  const duration = target > 0 ? 1600 : 3200
  const started = performance.now()
  const result = document.getElementById('wheel-result')
  if (result) result.innerHTML = ''

  const tick = (now) => {
    if (!document.getElementById('wheel-canvas')) {
      state.wheelSpinning = false
      return
    }
    const progress = Math.min(1, (now - started) / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    state.wheelRotation = from + extra * eased
    drawWheel()
    if (progress < 1) {
      requestAnimationFrame(tick)
      return
    }
    state.wheelSpinning = false
    if (target > 0) {
      const combo = buildWheelCombo(target)
      if (combo) {
        showWheelComboResult(combo, target)
        return
      }
    }
    const segment = (Math.PI * 2) / recipes.length
    const raw = ((-state.wheelRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    const index = Math.floor(raw / segment) % recipes.length
    showWheelResult(recipes[index])
  }
  requestAnimationFrame(tick)
}

function openRandomPicker(category = '全部') {
  if (!state.recipes.length) {
    toast('还没有菜谱，先添加一道吧')
    return
  }
  const selected = ['全部', ...recipeCategoryLabels()].includes(category) ? category : '全部'
  state.randomCategory = selected
  const pool =
    selected === '全部'
      ? state.recipes
      : state.recipes.filter((recipe) => recipeCategory(recipe) === selected)
  const recipe = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null
  const categories = ['全部', ...recipeCategoryLabels()]

  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">今天吃什么</h2><p class="sheet-sub">选一个类型，随机抽一道</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body">
      <div class="chips category-chips">
        ${categories
          .map((label) => {
            const active = selected === label
            const style =
              active && label !== '全部'
                ? `background:${esc(categoryColor(label))};color:var(--ink)`
                : ''
            return `<button class="chip ${active ? 'active' : ''}" style="${style}" data-action="random-picker" data-category="${esc(label)}">${esc(label)}</button>`
          })
          .join('')}
      </div>
      ${
        recipe
          ? `<div class="random-card">
              <div class="random-img">${
                recipe.image
                  ? `<img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" />`
                  : `<div class="rc-placeholder">${icon('image')}</div>`
              }</div>
              <div class="random-info">
                <h3>${esc(recipe.name)}</h3>
                <div class="rc-meta">
                  <span class="rc-cat" style="background:${esc(categoryColor(recipeCategory(recipe)))};color:var(--ink)">${esc(recipeCategory(recipe))}</span>
                  <span class="rc-kcal">${recipeCalories(recipe)} kcal${recipe.caloriesEstimated ? ' · 参考' : ''}</span>
                </div>
                ${(recipe.tags || []).length ? `<div class="rc-tags">${recipe.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>` : ''}
                ${recipe.note ? `<p class="tiny random-note">${esc(recipe.note)}</p>` : ''}
              </div>
            </div>
            <div class="action-row" style="margin-top:14px">
              <button class="btn btn-soft" data-action="random-picker" data-category="${esc(selected)}">${icon('shuffle')} 换一个</button>
              <button class="btn btn-primary" data-action="view-recipe" data-id="${recipe.id}">查看详情</button>
            </div>`
          : `<div class="empty">
              <div class="empty-icon">${icon('recipes')}</div>
              <h3>「${esc(selected)}」还没有菜</h3>
              <p>换个类型，或者先去添加一道</p>
            </div>`
      }
    </div>
  `)
}
async function compressImage(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
  const image = await new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = dataUrl
  })
  const max = 1200
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}

async function exportData() {
  const keys = await kvKeys('day:')
  const days = {}
  for (const key of keys) {
    days[key.slice(4)] = await kvGet(key)
  }
  const recipes = (await listRecipes()).map(normalizeRecipe)
  const payload = {
    app: 'diet-tracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    days,
    recipes,
    recipeCategories: state.recipeCategories,
    customFoods: state.customFoods,
    hiddenFoods: state.hiddenFoods,
    customExercises: state.customExercises,
    recentFoods: state.recentFoods,
    foodUsage: state.foodUsage,
    photoLibrary: state.photoLibrary,
    heroStyle: state.heroStyle,
    theme: state.theme,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `nio健康饮食备份-${todayKey()}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
  toast('备份已导出')
}

async function importData(file) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    toast('文件格式不正确')
    return
  }
  if (!data || typeof data !== 'object' || !data.days || typeof data.days !== 'object') {
    toast('不是有效的备份文件')
    return
  }
  if (!confirm('导入会覆盖当前全部数据，确定继续吗？')) return
  await clearAll()
  if (data.settings) await kvSet('settings', { ...DEFAULT_SETTINGS, ...data.settings })
  for (const [date, day] of Object.entries(data.days)) {
    await kvSet(`day:${date}`, normalizeDay(day))
  }
  state.recipeCategories = sanitizeCategories(data.recipeCategories || state.recipeCategories)
  await kvSet('recipeCategories', state.recipeCategories)
  for (const recipe of data.recipes || []) {
    const copy = normalizeRecipe({ ...recipe })
    if (copy.id === undefined || copy.id === null) delete copy.id
    await saveRecipe(copy)
  }
  await kvSet('customFoods', Array.isArray(data.customFoods) ? data.customFoods : [])
  await kvSet('hiddenFoods', Array.isArray(data.hiddenFoods) ? data.hiddenFoods : [])
  await kvSet('customExercises', Array.isArray(data.customExercises) ? data.customExercises : [])
  await kvSet('recentFoods', Array.isArray(data.recentFoods) ? data.recentFoods : [])
  await kvSet(
    'foodUsage',
    data.foodUsage && typeof data.foodUsage === 'object' ? data.foodUsage : {},
  )
  await kvSet('photoLibrary', Array.isArray(data.photoLibrary) ? data.photoLibrary : [])
  const storedHero = HERO_STYLES.some((item) => item.key === data.heroStyle)
    ? data.heroStyle
    : 'kitchen'
  state.theme = THEMES.some((item) => item.key === data.theme)
    ? data.theme
    : THEME_HERO_MAP[storedHero] || 'cream'
  state.heroStyle = currentTheme().hero
  await kvSet('theme', state.theme)
  await kvSet('heroStyle', state.heroStyle)

  state.settings = { ...DEFAULT_SETTINGS, ...(await kvGet('settings', {})) }
  applyAppName()
  const savedTheme = await kvGet('theme', state.theme)
  state.theme = THEMES.some((item) => item.key === savedTheme) ? savedTheme : 'cream'
  state.heroStyle = currentTheme().hero
  applyTheme()
  state.customFoods = await kvGet('customFoods', [])
  state.hiddenFoods = await kvGet('hiddenFoods', [])
  state.customExercises = await kvGet('customExercises', [])
  state.recentFoods = await kvGet('recentFoods', [])
  state.foodUsage = await kvGet('foodUsage', {})
  state.photoLibrary = await kvGet('photoLibrary', [])
  state.recipeCategories = sanitizeCategories(await kvGet('recipeCategories', state.recipeCategories))
  state.recipes = (await listRecipes()).map(normalizeRecipe).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  if (!Object.keys(state.foodUsage || {}).length) {
    state.foodUsage = await buildFoodUsageFromHistory()
    await kvSet('foodUsage', state.foodUsage)
  }
  await loadDayAndWeight(todayKey())
  render()
  toast('备份已导入')
}

async function clearData() {
  if (!confirm('确定清空所有记录、菜谱和设置吗？此操作不可恢复。')) return
  await clearAll()
  state.settings = { ...DEFAULT_SETTINGS }
  state.customFoods = []
  state.hiddenFoods = []
  state.customExercises = []
  state.recentFoods = []
  state.foodUsage = {}
  state.photoLibrary = []
  state.theme = 'cream'
  state.heroStyle = 'kitchen'
  state.recipes = []
  state.day = normalizeDay(null)
  state.lastWeight = null
  state.date = todayKey()
  applyTheme()
  render()
  toast('已清空全部数据')
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function handleRecipeImage(file) {
  if (!file || !state.recipeDraft) return
  try {
    captureRecipeFormDraft()
    const dataUrl = await readFileAsDataUrl(file)
    openCropTool(dataUrl, {
      onConfirm: async (cropped) => {
        const draft = state.recipeDraft
        const version = recipeDraftVersion()
        if (!draft || !version) return
        version.images.push(cropped)
        state.recipeFormPhotoIndex = version.images.length - 1
        if (!draft.coverImage) draft.coverImage = cropped
        renderRecipeFormSheet()
        toast('照片已添加')
      },
    })
  } catch {
    toast('图片读取失败，请换一张试试')
  }
}

let cropState = null

function openCropTool(dataUrl, options = {}) {
  const root = document.getElementById('crop-root')
  if (!root) return
  const stickerMode = options.target === 'sticker'
  const viewW = Math.min(window.innerWidth - 48, 360)
  const viewH = Math.round(viewW * 0.75)
  root.innerHTML = `<div class="crop-backdrop">
    <div class="crop-panel">
      <div class="crop-head">
        <div><h3>${stickerMode ? '裁剪菜品' : '调整图片'}</h3><p class="tiny" style="margin:2px 0 0">${stickerMode ? '拖动四角框选范围；框外拖动可移动照片，滑动缩放' : '拖动图片调整位置，滑动缩放'}</p></div>
        <button class="close-btn" data-action="crop-cancel" aria-label="关闭">×</button>
      </div>
      <div class="crop-stage"><canvas id="crop-canvas"></canvas></div>
      <input class="crop-zoom" id="crop-zoom" type="range" min="1" max="3" step="0.01" value="1" />
      <button type="button" class="btn btn-ghost btn-sm" style="width:100%;margin-top:10px" data-action="crop-rotate">${icon('rotate')} 旋转 90°</button>
      <div class="action-row" style="margin-top:12px">
        <button class="btn btn-ghost" data-action="crop-cancel">取消</button>
        <button class="btn btn-primary" data-action="crop-confirm">${icon('check')} ${stickerMode ? '裁剪并重新抠图' : '使用这张'}</button>
      </div>
    </div>
  </div>`
  document.body.classList.add('modal-open')
  const image = new Image()
  image.onload = () => {
    const baseScale = Math.max(viewW / image.naturalWidth, viewH / image.naturalHeight)
    cropState = {
      image,
      viewW,
      viewH,
      baseScale,
      zoom: 1,
      scale: baseScale,
      offsetX: (viewW - image.naturalWidth * baseScale) / 2,
      offsetY: (viewH - image.naturalHeight * baseScale) / 2,
      target: stickerMode ? 'sticker' : 'recipe',
      outWidth: stickerMode ? 900 : 1200,
      crop: stickerMode
        ? { x: 12, y: 12, w: Math.max(40, viewW - 24), h: Math.max(40, viewH - 24) }
        : { x: 0, y: 0, w: viewW, h: viewH },
      onConfirm: options.onConfirm,
    }
    const canvas = document.getElementById('crop-canvas')
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(viewW * dpr)
    canvas.height = Math.round(viewH * dpr)
    canvas.style.width = `${viewW}px`
    canvas.style.height = `${viewH}px`
    cropState.ctx = canvas.getContext('2d')
    cropState.dpr = dpr
    if (stickerMode) {
      bindCropBoxPointer(canvas)
    } else {
      bindCropPointer(canvas)
    }
    const zoom = document.getElementById('crop-zoom')
    if (zoom) {
      zoom.addEventListener('input', () => {
        if (!cropState) return
        const nextZoom = Math.max(1, Math.min(3, Number(zoom.value) || 1))
        const oldScale = cropState.scale
        const newScale = cropState.baseScale * nextZoom
        const centerX = (cropState.viewW / 2 - cropState.offsetX) / oldScale
        const centerY = (cropState.viewH / 2 - cropState.offsetY) / oldScale
        cropState.zoom = nextZoom
        cropState.scale = newScale
        cropState.offsetX = cropState.viewW / 2 - centerX * newScale
        cropState.offsetY = cropState.viewH / 2 - centerY * newScale
        clampCropOffsets()
        drawCrop()
      })
    }
    drawCrop()
  }
  image.onerror = () => {
    closeCropTool()
    toast('图片读取失败，请换一张试试')
  }
  image.src = dataUrl
}

function clampCropOffsets() {
  if (!cropState) return
  const { image, viewW, viewH, scale } = cropState
  cropState.offsetX = Math.min(0, Math.max(viewW - image.naturalWidth * scale, cropState.offsetX))
  cropState.offsetY = Math.min(0, Math.max(viewH - image.naturalHeight * scale, cropState.offsetY))
}

function drawCrop() {
  if (!cropState || !cropState.ctx) return
  const { image, viewW, viewH, scale, offsetX, offsetY, ctx, dpr, target, crop } = cropState
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, viewW, viewH)
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, viewW, viewH)
  ctx.drawImage(image, offsetX, offsetY, image.naturalWidth * scale, image.naturalHeight * scale)
  if (target !== 'sticker' || !crop) return

  const { x, y, w, h } = crop
  ctx.fillStyle = 'rgba(30, 20, 24, 0.52)'
  ctx.fillRect(0, 0, viewW, y)
  ctx.fillRect(0, y + h, viewW, viewH - y - h)
  ctx.fillRect(0, y, x, h)
  ctx.fillRect(x + w, y, viewW - x - w, h)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 1
  for (let index = 1; index <= 2; index += 1) {
    const gx = x + (w * index) / 3
    const gy = y + (h * index) / 3
    ctx.beginPath()
    ctx.moveTo(gx, y + 2)
    ctx.lineTo(gx, y + h - 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x + 2, gy)
    ctx.lineTo(x + w - 2, gy)
    ctx.stroke()
  }

  const handles = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ]
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#e58c9a'
  ctx.lineWidth = 2
  for (const [hx, hy] of handles) {
    const px = Math.min(viewW - 7, Math.max(7, hx))
    const py = Math.min(viewH - 7, Math.max(7, hy))
    ctx.beginPath()
    ctx.arc(px, py, 6.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}

function cropHandleAt(point, crop, viewW, viewH) {
  const radius = 24
  const corners = [
    ['nw', crop.x, crop.y],
    ['ne', crop.x + crop.w, crop.y],
    ['sw', crop.x, crop.y + crop.h],
    ['se', crop.x + crop.w, crop.y + crop.h],
  ]
  for (const [name, x, y] of corners) {
    if (Math.hypot(point.x - x, point.y - y) <= radius) return name
  }
  if (point.x >= crop.x && point.x <= crop.x + crop.w && point.y >= crop.y && point.y <= crop.y + crop.h) {
    return 'move'
  }
  return 'pan'
}

function bindCropBoxPointer(canvas) {
  let dragging = false
  let mode = 'pan'
  let startPoint = { x: 0, y: 0 }
  let startCrop = null
  let startOffsetX = 0
  let startOffsetY = 0
  const pointOf = (event) => {
    if (!cropState) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * cropState.viewW,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * cropState.viewH,
    }
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (!cropState) return
    const point = pointOf(event)
    mode = cropHandleAt(point, cropState.crop, cropState.viewW, cropState.viewH)
    dragging = true
    startPoint = point
    startCrop = { ...cropState.crop }
    startOffsetX = cropState.offsetX
    startOffsetY = cropState.offsetY
    canvas.setPointerCapture(event.pointerId)
    event.preventDefault()
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || !cropState) return
    const point = pointOf(event)
    const { viewW, viewH } = cropState
    if (mode === 'pan') {
      cropState.offsetX = startOffsetX + (point.x - startPoint.x)
      cropState.offsetY = startOffsetY + (point.y - startPoint.y)
      clampCropOffsets()
    } else if (mode === 'move') {
      cropState.crop.x = Math.max(0, Math.min(viewW - startCrop.w, startCrop.x + point.x - startPoint.x))
      cropState.crop.y = Math.max(0, Math.min(viewH - startCrop.h, startCrop.y + point.y - startPoint.y))
    } else {
      const anchor = {
        nw: { x: startCrop.x + startCrop.w, y: startCrop.y + startCrop.h },
        ne: { x: startCrop.x, y: startCrop.y + startCrop.h },
        sw: { x: startCrop.x + startCrop.w, y: startCrop.y },
        se: { x: startCrop.x, y: startCrop.y },
      }[mode]
      if (anchor) {
        const px = Math.max(0, Math.min(viewW, point.x))
        const py = Math.max(0, Math.min(viewH, point.y))
        let left = Math.min(anchor.x, px)
        let right = Math.max(anchor.x, px)
        let top = Math.min(anchor.y, py)
        let bottom = Math.max(anchor.y, py)
        const minSize = 60
        if (right - left < minSize) {
          if (px < anchor.x) left = Math.max(0, right - minSize)
          else right = Math.min(viewW, left + minSize)
        }
        if (bottom - top < minSize) {
          if (py < anchor.y) top = Math.max(0, bottom - minSize)
          else bottom = Math.min(viewH, top + minSize)
        }
        cropState.crop = { x: left, y: top, w: right - left, h: bottom - top }
      }
    }
    drawCrop()
    event.preventDefault()
  })
  const end = (event) => {
    dragging = false
    try {
      canvas.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
}

function bindCropPointer(canvas) {
  let dragging = false
  let startX = 0
  let startY = 0
  let startOffsetX = 0
  let startOffsetY = 0
  canvas.addEventListener('pointerdown', (event) => {
    if (!cropState) return
    dragging = true
    startX = event.clientX
    startY = event.clientY
    startOffsetX = cropState.offsetX
    startOffsetY = cropState.offsetY
    canvas.setPointerCapture(event.pointerId)
    event.preventDefault()
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || !cropState) return
    cropState.offsetX = startOffsetX + (event.clientX - startX)
    cropState.offsetY = startOffsetY + (event.clientY - startY)
    clampCropOffsets()
    drawCrop()
    event.preventDefault()
  })
  const end = (event) => {
    dragging = false
    try {
      canvas.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
}

function closeCropTool() {
  const root = document.getElementById('crop-root')
  if (root) root.innerHTML = ''
  cropState = null
  if (!document.getElementById('modal-root')?.innerHTML) {
    document.body.classList.remove('modal-open')
  }
}

async function confirmCrop() {
  if (!cropState) return
  const { image, viewW, viewH, scale, offsetX, offsetY, target, outWidth, onConfirm } = cropState
  const crop = target === 'sticker' ? cropState.crop : { x: 0, y: 0, w: viewW, h: viewH }
  const outHeight = Math.max(1, Math.round((outWidth * crop.h) / crop.w))
  const canvas = document.createElement('canvas')
  canvas.width = outWidth
  canvas.height = outHeight
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, outWidth, outHeight)
  const sx = (crop.x - offsetX) / scale
  const sy = (crop.y - offsetY) / scale
  const sw = crop.w / scale
  const sh = crop.h / scale
  context.drawImage(image, sx, sy, sw, sh, 0, 0, outWidth, outHeight)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
  closeCropTool()
  if (onConfirm) await onConfirm(dataUrl)
}

function rotateCrop() {
  if (!cropState) return
  const { image, viewW, viewH } = cropState
  const width = image.naturalWidth
  const height = image.naturalHeight
  const canvas = document.createElement('canvas')
  canvas.width = height
  canvas.height = width
  const context = canvas.getContext('2d')
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate(Math.PI / 2)
  context.drawImage(image, -width / 2, -height / 2)
  const rotated = new Image()
  rotated.onload = () => {
    if (!cropState) return
    const baseScale = Math.max(viewW / rotated.naturalWidth, viewH / rotated.naturalHeight)
    cropState.image = rotated
    cropState.baseScale = baseScale
    cropState.zoom = 1
    cropState.scale = baseScale
    cropState.offsetX = (viewW - rotated.naturalWidth * baseScale) / 2
    cropState.offsetY = (viewH - rotated.naturalHeight * baseScale) / 2
    const zoom = document.getElementById('crop-zoom')
    if (zoom) zoom.value = '1'
    drawCrop()
  }
  rotated.src = canvas.toDataURL('image/png')
}

let brushState = null
const brushMaskCache = new Map()

function cachedBrushMask(source) {
  return source ? brushMaskCache.get(source) || null : null
}

function rememberBrushMask(source, maskData) {
  if (!source || !maskData?.mask) return
  maskData.source = source
  brushMaskCache.set(source, maskData)
  while (brushMaskCache.size > 6) {
    brushMaskCache.delete(brushMaskCache.keys().next().value)
  }
}

function openBrushTool(maskData, options = {}) {
  const root = document.getElementById('brush-root')
  if (!root || !maskData?.mask) return
  const width = Math.max(1, Math.round(maskData.width))
  const height = Math.max(1, Math.round(maskData.height))
  const viewW = Math.min(window.innerWidth - 48, 360)
  const viewH = Math.max(1, Math.round((viewW * height) / width))
  root.innerHTML = `<div class="crop-backdrop">
    <div class="crop-panel">
      <div class="crop-head">
        <div><h3>涂抹修改</h3><p class="tiny" style="margin:2px 0 0">红色是要去掉的部分，涂回菜品或擦掉背景</p></div>
        <button class="close-btn" data-action="brush-cancel" aria-label="关闭">×</button>
      </div>
      <div class="brush-stage"><canvas id="brush-canvas"></canvas></div>
      <button type="button" class="btn btn-soft btn-block brush-auto" data-action="brush-auto">${icon('sparkle')} 智能识别菜品区域</button>
      <div class="brush-tools">
        <button class="chip" data-action="brush-mode" data-mode="keep">保留涂抹</button>
        <button class="chip active" data-action="brush-mode" data-mode="erase">擦除</button>
        <button class="chip" data-action="brush-undo">${icon('rotate')} 撤销</button>
      </div>
      <label class="brush-size">笔刷大小
        <input id="brush-size" type="range" min="12" max="100" step="1" value="46" />
      </label>
      <p class="brush-hint">已自动识别菜品区域，红色是要去掉的部分；可点「智能识别」重新识别，或手动补涂/擦除。完成后会重新生成白边贴纸。</p>
      <div class="action-row" style="margin-top:12px">
        <button class="btn btn-ghost" data-action="brush-cancel">取消</button>
        <button class="btn btn-primary" data-action="brush-confirm">${icon('check')} 完成涂抹</button>
      </div>
    </div>
  </div>`
  document.body.classList.add('modal-open')

  const image = new Image()
  image.onload = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const canvas = document.getElementById('brush-canvas')
    canvas.width = Math.round(viewW * dpr)
    canvas.height = Math.round(viewH * dpr)
    canvas.style.width = `${viewW}px`
    canvas.style.height = `${viewH}px`
    const ctx = canvas.getContext('2d')
    const overlay = document.createElement('canvas')
    overlay.width = width
    overlay.height = height
    const overlayCtx = overlay.getContext('2d')
    const alpha = new Uint8Array(width * height)
    for (let i = 0; i < alpha.length; i += 1) {
      alpha[i] = Math.max(0, Math.min(255, Number(maskData.mask[i]) || 0))
    }
    brushState = {
      image,
      preview: maskData.preview,
      source: maskData.source || '',
      mask: alpha,
      width,
      height,
      viewW,
      viewH,
      dpr,
      canvas,
      ctx,
      overlay,
      overlayCtx,
      mode: 'erase',
      brushSize: 46,
      dragging: false,
      history: [],
      token: options.token ?? state.photoToken,
      onDone: options.onDone || null,
    }
    rememberBrushMask(brushState.source, brushState)
    bindBrushPointer(canvas)
    const size = document.getElementById('brush-size')
    if (size) {
      size.addEventListener('input', () => {
        if (brushState) brushState.brushSize = Math.max(12, Math.min(100, Number(size.value) || 46))
      })
    }
    refreshBrushOverlay()
  }
  image.onerror = () => {
    closeBrushTool()
    toast('图片读取失败，请换一张试试')
  }
  image.src = maskData.preview
}

function drawBrush() {
  if (!brushState) return
  const { image, viewW, viewH, ctx, dpr, overlay } = brushState
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, viewW, viewH)
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, viewW, viewH)
  ctx.drawImage(image, 0, 0, viewW, viewH)
  ctx.drawImage(overlay, 0, 0, viewW, viewH)
}

function brushFalloff(distance, radius) {
  const inner = radius * 0.62
  if (distance <= inner) return 1
  if (distance >= radius) return 0
  const t = (radius - distance) / (radius - inner)
  return t * t * (3 - 2 * t)
}

function refreshBrushOverlay() {
  if (!brushState) return
  const { mask, width, height, overlayCtx } = brushState
  const overlayData = overlayCtx.createImageData(width, height)
  for (let i = 0; i < mask.length; i += 1) {
    const cover = 1 - mask[i] / 255
    if (cover > 0.01) {
      overlayData.data[i * 4] = 229
      overlayData.data[i * 4 + 1] = 140
      overlayData.data[i * 4 + 2] = 154
      overlayData.data[i * 4 + 3] = Math.round(cover * 96)
    }
  }
  overlayCtx.putImageData(overlayData, 0, 0)
  drawBrush()
}

function paintBrush(clientX, clientY) {
  if (!brushState) return
  const { canvas, mask, width, height, overlayCtx, mode, brushSize } = brushState
  const rect = canvas.getBoundingClientRect()
  const x = ((clientX - rect.left) / Math.max(1, rect.width)) * width
  const y = ((clientY - rect.top) / Math.max(1, rect.height)) * height
  const radius = Math.max(1, brushSize / 2)
  const minX = Math.max(0, Math.floor(x - radius))
  const maxX = Math.min(width - 1, Math.ceil(x + radius))
  const minY = Math.max(0, Math.floor(y - radius))
  const maxY = Math.min(height - 1, Math.ceil(y + radius))
  const keep = mode === 'keep'
  for (let py = minY; py <= maxY; py += 1) {
    const dy = py - y
    for (let px = minX; px <= maxX; px += 1) {
      const dx = px - x
      const distance = Math.sqrt(dx * dx + dy * dy)
      if (distance > radius) continue
      const coverage = brushFalloff(distance, radius)
      const index = py * width + px
      if (keep) {
        mask[index] = Math.max(mask[index], Math.round(coverage * 255))
      } else {
        mask[index] = Math.min(mask[index], Math.round((1 - coverage) * 255))
      }
    }
  }
  overlayCtx.save()
  const gradient = overlayCtx.createRadialGradient(x, y, 0, x, y, radius)
  if (keep) {
    overlayCtx.globalCompositeOperation = 'destination-out'
    gradient.addColorStop(0, 'rgba(0,0,0,1)')
    gradient.addColorStop(0.62, 'rgba(0,0,0,0.9)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
  } else {
    overlayCtx.globalCompositeOperation = 'source-over'
    gradient.addColorStop(0, 'rgba(229,140,154,0.4)')
    gradient.addColorStop(0.62, 'rgba(229,140,154,0.32)')
    gradient.addColorStop(1, 'rgba(229,140,154,0)')
  }
  overlayCtx.fillStyle = gradient
  overlayCtx.beginPath()
  overlayCtx.arc(x, y, radius, 0, Math.PI * 2)
  overlayCtx.fill()
  overlayCtx.restore()
  drawBrush()
}

function resizeMask(mask, sourceWidth, sourceHeight, targetWidth, targetHeight) {
  const out = new Uint8Array(targetWidth * targetHeight)
  for (let y = 0; y < targetHeight; y += 1) {
    const sourceY = Math.min(sourceHeight - 1, Math.floor(((y + 0.5) * sourceHeight) / targetHeight))
    for (let x = 0; x < targetWidth; x += 1) {
      const sourceX = Math.min(sourceWidth - 1, Math.floor(((x + 0.5) * sourceWidth) / targetWidth))
      out[y * targetWidth + x] = mask[sourceY * sourceWidth + sourceX] || 0
    }
  }
  return out
}

async function autoBrushMask() {
  if (!brushState) return
  if (brushState.history.length) {
    const overwrite = confirm('重新智能识别会覆盖当前涂抹，继续吗？')
    if (!overwrite) return
  }
  const source = brushState.source || brushState.preview
  if (!source) {
    toast('没有可识别的图片')
    return
  }
  toast('正在识别菜品区域…')
  const auto = await makeFoodSticker(source)
  if (!brushState) return
  if (!auto.ok || !auto.mask) {
    toast('自动识别没成功，请手动涂抹')
    return
  }
  const mask =
    auto.width === brushState.width && auto.height === brushState.height
      ? auto.mask
      : resizeMask(auto.mask, auto.width, auto.height, brushState.width, brushState.height)
  brushState.history.push(Uint8Array.from(brushState.mask))
  if (brushState.history.length > 24) brushState.history.shift()
  brushState.mask = Uint8Array.from(mask)
  refreshBrushOverlay()
  toast('已自动识别菜品区域')
}

function undoBrush() {
  if (!brushState) return
  const snapshot = brushState.history.pop()
  if (!snapshot) {
    toast('没有可撤销的操作')
    return
  }
  brushState.mask.set(snapshot)
  refreshBrushOverlay()
}

function bindBrushPointer(canvas) {
  canvas.addEventListener('pointerdown', (event) => {
    if (!brushState) return
    brushState.history.push(Uint8Array.from(brushState.mask))
    if (brushState.history.length > 24) brushState.history.shift()
    brushState.dragging = true
    canvas.setPointerCapture(event.pointerId)
    paintBrush(event.clientX, event.clientY)
    event.preventDefault()
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!brushState?.dragging) return
    paintBrush(event.clientX, event.clientY)
    event.preventDefault()
  })
  const end = (event) => {
    if (brushState) brushState.dragging = false
    try {
      canvas.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
}

function closeBrushTool() {
  const root = document.getElementById('brush-root')
  if (root) root.innerHTML = ''
  brushState = null
  if (!document.getElementById('modal-root')?.innerHTML) {
    document.body.classList.remove('modal-open')
  }
}

async function confirmBrush() {
  if (!brushState) return
  const { preview, mask, width, height, token, onDone, source } = brushState
  closeBrushTool()
  openSheet(`
    <div class="sheet-head">
      <div><h2 class="sheet-title">生成贴纸</h2><p class="sheet-sub">正在按涂抹范围重新生成白边</p></div>
      <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
    </div>
    <div class="sheet-body"><div class="loading">正在生成贴纸…</div></div>
  `)
  const result = await buildFoodSticker(preview, mask, width, height)
  if (onDone) {
    await onDone({
      ok: result.ok,
      dataUrl: result.ok ? result.dataUrl : '',
      mask: Uint8Array.from(mask),
      width,
      height,
      preview,
      source,
    })
    return
  }
  if (token !== state.photoToken) return
  if (result.ok) {
    state.pendingSharedPhotoSticker = result.dataUrl
    state.pendingSharedPhotoMode = 'sticker'
    state.pendingSharedPhoto = result.dataUrl
    state.pendingStickerMask = {
      mask: Uint8Array.from(mask),
      width,
      height,
      preview,
      source,
    }
    rememberBrushMask(source, state.pendingStickerMask)
  } else {
    state.pendingSharedPhotoSticker = ''
    state.pendingSharedPhotoMode = 'photo'
    state.pendingSharedPhoto = state.pendingSharedPhotoOriginal
    state.pendingStickerMask = null
  }
  openSharedPhotoSheet(state.pendingSharedPhotoItem)
  if (!result.ok) toast('涂抹后没有保留区域，请重新调整')
}

async function openPendingStickerBrush() {
  const source = state.pendingSharedPhotoOriginal
  if (!source) return
  const token = state.photoToken
  let maskData = cachedBrushMask(source)
  if (!maskData?.mask && state.pendingStickerMask?.source === source) {
    maskData = state.pendingStickerMask
  }
  if (!maskData?.mask) {
    toast('正在准备涂抹…')
    const auto = await makeFoodSticker(source)
    if (token !== state.photoToken) return
    if (auto.ok && auto.mask) {
      maskData = {
        mask: auto.mask,
        width: auto.maskWidth,
        height: auto.maskHeight,
        preview: auto.preview,
        source,
      }
    } else {
      maskData = await buildFallbackBrushData(source)
    }
    if (!maskData) {
      toast('这张图片读取失败，可以先用裁剪调整')
      return
    }
    rememberBrushMask(source, maskData)
    state.pendingStickerMask = maskData
    if (!auto.ok) toast('自动抠图没成功，已打开手动涂抹模式')
  }
  openBrushTool(maskData)
}

async function buildFallbackBrushData(source) {
  const image = await loadPosterImageSafe(source)
  if (!image) return null
  const max = 560
  const scale = Math.min(1, max / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height))
  const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale))
  const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height).data
  const mask = new Uint8Array(width * height)
  let opaque = 0
  for (let i = 0; i < mask.length; i += 1) {
    if (pixels[i * 4 + 3] > 128) {
      mask[i] = 255
      opaque += 1
    }
  }
  const total = width * height
  const useAlpha = opaque > total * 0.01 && opaque < total * 0.985
  if (!useAlpha) {
    const cx = width / 2
    const cy = height / 2
    const rx = width * 0.43
    const ry = height * 0.43
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const dx = (x - cx) / rx
        const dy = (y - cy) / ry
        mask[y * width + x] = dx * dx + dy * dy <= 1 ? 255 : 0
      }
    }
  }
  const previewCanvas = document.createElement('canvas')
  previewCanvas.width = width
  previewCanvas.height = height
  const previewCtx = previewCanvas.getContext('2d')
  previewCtx.fillStyle = '#f7f0e6'
  previewCtx.fillRect(0, 0, width, height)
  previewCtx.drawImage(image, 0, 0, width, height)
  return {
    mask,
    width,
    height,
    preview: previewCanvas.toDataURL('image/jpeg', 0.86),
    source,
  }
}

function moveToTab(tab) {
  if (!TAB_KEYS.includes(tab)) tab = 'today'
  state.summaryOpen = false
  if (state.tab === tab) {
    render()
    window.scrollTo(0, 0)
    return
  }
  state.tab = tab
  render()
  window.scrollTo(0, 0)
}

document.addEventListener('click', async (event) => {
  const el = event.target.closest('[data-action]')
  if (!el) return
  const action = el.dataset.action

  if (action === 'close-modal') {
    if (el.classList.contains('modal-backdrop') && event.target.closest('.sheet')) return
    if (state.dayPoster) await saveDayPosterLayout()
    closeSheet()
    return
  }

  if (action === 'crop-cancel') {
    closeCropTool()
    return
  }

  if (action === 'crop-confirm') {
    await confirmCrop()
    return
  }

  if (action === 'crop-rotate') {
    rotateCrop()
    return
  }

  if (action === 'brush-auto') {
    await autoBrushMask()
    return
  }

  if (action === 'brush-mode') {
    if (!brushState) return
    brushState.mode = el.dataset.mode === 'keep' ? 'keep' : 'erase'
    document.querySelectorAll('[data-action="brush-mode"]').forEach((button) => {
      button.classList.toggle('active', button.dataset.mode === brushState.mode)
    })
    return
  }

  if (action === 'brush-undo') {
    undoBrush()
    return
  }

  if (action === 'brush-cancel') {
    closeBrushTool()
    return
  }

  if (action === 'brush-confirm') {
    await confirmBrush()
    return
  }

  if (action === 'choose-recipe-image') {
    if (state.recipeDraft) captureRecipeFormDraft()
    document.getElementById('recipe-image')?.click()
    return
  }

  if (action === 'form-switch-version') {
    switchRecipeFormVersion(el.dataset.version)
    return
  }

  if (action === 'form-add-version') {
    addRecipeFormVersion()
    return
  }

  if (action === 'form-delete-version') {
    deleteRecipeFormVersion()
    return
  }

  if (action === 'form-select-photo') {
    selectRecipeFormPhoto(Number(el.dataset.index))
    return
  }

  if (action === 'form-set-cover') {
    setRecipeFormCover()
    return
  }

  if (action === 'form-remove-photo') {
    removeRecipeFormPhoto()
    return
  }

  if (action === 'form-recrop-photo') {
    recropRecipeFormPhoto()
    return
  }

  if (action === 'tab') {
    moveToTab(el.dataset.tab)
    return
  }

  if (action === 'theme-picker' || action === 'hero-picker') {
    openThemePicker()
    return
  }

  if (action === 'theme-select') {
    await selectTheme(el.dataset.theme)
    return
  }

  if (action === 'hero-select') {
    const style = HERO_STYLES.find((item) => item.key === el.dataset.style)
    if (!style) return
    state.heroStyle = style.key
    await kvSet('heroStyle', style.key)
    closeSheet()
    if (state.tab === 'today' && !state.summaryOpen) {
      const art = document.querySelector('.home-hero-art')
      if (art) {
        art.classList.toggle('is-photo', PHOTO_HERO_STYLES.has(style.key))
        art.innerHTML = homeHeroArt()
      }
    } else {
      render()
    }
    toast(`已换成「${style.name}」`)
    return
  }

  if (action === 'open-summary') {
    state.summaryOpen = true
    state.summaryView = 'timeline'
    state.summaryReturnView = 'timeline'
    state.summaryStart = shiftDate(todayKey(), -6)
    state.summaryEnd = todayKey()
    state.summarySelecting = false
    state.summarySelected = []
    state.summaryRangeCustom = false
    state.summaryToken += 1
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'close-summary') {
    if (state.summaryView === 'day') {
      state.summaryView = state.summaryReturnView === 'calendar' ? 'calendar' : 'timeline'
      state.summarySelecting = false
      state.summarySelected = []
      render()
      window.scrollTo(0, 0)
      return
    }
    state.summaryOpen = false
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-row' || action === 'summary-row-day') {
    if (!state.summarySelecting) {
      const date = el.dataset.date
      if (!date) return
      state.summaryReturnView = 'timeline'
      await setDate(date)
      state.summaryView = 'day'
      render()
      window.scrollTo(0, 0)
      return
    }
    if (action === 'summary-row') {
      const ids = String(el.dataset.ids || el.dataset.id || '')
        .split(',')
        .filter(Boolean)
      const selected = new Set(state.summarySelected)
      const all = ids.every((id) => selected.has(id))
      if (all) {
        state.summarySelected = state.summarySelected.filter((id) => !ids.includes(id))
      } else {
        ids.forEach((id) => {
          if (!selected.has(id)) state.summarySelected.push(id)
        })
      }
    } else {
      const entry = state.summaryDays.find((item) => item.date === el.dataset.date)
      if (!entry) return
      const ids = entry.day.meals.map((item) => String(item.id))
      const selected = new Set(state.summarySelected)
      const all = ids.every((id) => selected.has(id))
      if (all) {
        state.summarySelected = state.summarySelected.filter((id) => !ids.includes(id))
      } else {
        ids.forEach((id) => {
          if (!selected.has(id)) state.summarySelected.push(id)
        })
      }
    }
    updateSummarySelectionUI()
    return
  }

  if (action === 'summary-mode') {
    const mode = el.dataset.mode === 'calendar' ? 'calendar' : 'timeline'
    if (mode === 'calendar') {
      const anchor = parseDateKey(state.summaryEnd || todayKey())
      state.summaryCalYear = anchor.getFullYear()
      state.summaryCalMonth = anchor.getMonth()
    }
    state.summaryView = mode
    state.summarySelecting = false
    state.summarySelected = []
    state.summaryToken += 1
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-calendar-prev' || action === 'summary-calendar-next') {
    let year = Number(state.summaryCalYear) || parseDateKey(todayKey()).getFullYear()
    let month = Number.isInteger(state.summaryCalMonth) ? state.summaryCalMonth : parseDateKey(todayKey()).getMonth()
    month += action === 'summary-calendar-next' ? 1 : -1
    if (month < 0) {
      month = 11
      year -= 1
    } else if (month > 11) {
      month = 0
      year += 1
    }
    state.summaryCalYear = year
    state.summaryCalMonth = month
    state.summaryToken += 1
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-calendar-today') {
    const now = parseDateKey(todayKey())
    state.summaryCalYear = now.getFullYear()
    state.summaryCalMonth = now.getMonth()
    state.summaryToken += 1
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-calendar-day') {
    const date = el.dataset.date
    if (!date || date > todayKey()) return
    state.summaryReturnView = 'calendar'
    await setDate(date)
    state.summaryView = 'day'
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-range-shift') {
    const startTime = parseDateKey(state.summaryStart).getTime()
    const endTime = parseDateKey(state.summaryEnd).getTime()
    const span = Math.max(1, Math.round((endTime - startTime) / 86400000) + 1)
    const dir = Number(el.dataset.dir) || 0
    let nextStart = shiftDate(state.summaryStart, dir * span)
    let nextEnd = shiftDate(state.summaryEnd, dir * span)
    if (nextEnd > todayKey()) {
      nextEnd = todayKey()
      nextStart = shiftDate(nextEnd, -(span - 1))
    }
    state.summaryStart = nextStart
    state.summaryEnd = nextEnd
    state.summaryRangeCustom = true
    state.summarySelecting = false
    state.summarySelected = []
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'weekly-report') {
    await openWeeklyReport()
    return
  }

  if (action === 'weekly-export') {
    await exportWeeklyImage()
    return
  }

  if (action === 'summary-filter') {
    openSummaryFilter()
    return
  }

  if (action === 'summary-cal-prev' || action === 'summary-cal-next') {
    let year = state.summaryCalYear
    let month = state.summaryCalMonth + (action === 'summary-cal-next' ? 1 : -1)
    if (month < 0) {
      month = 11
      year -= 1
    } else if (month > 11) {
      month = 0
      year += 1
    }
    state.summaryCalYear = year
    state.summaryCalMonth = month
    refreshSummaryCalendar()
    return
  }

  if (action === 'summary-cal-day') {
    const date = el.dataset.date
    if (!date) return
    const start = state.summaryPendingStart
    const end = state.summaryPendingEnd
    if (!start || end) {
      state.summaryPendingStart = date
      state.summaryPendingEnd = ''
    } else if (date < start) {
      state.summaryPendingStart = date
      state.summaryPendingEnd = start
    } else {
      state.summaryPendingEnd = date
    }
    refreshSummaryCalendar()
    return
  }

  if (action === 'summary-quick') {
    let start = ''
    let end = ''
    const today = todayKey()
    if (el.dataset.week) {
      const weekday = (parseDateKey(today).getDay() + 6) % 7
      const monday = shiftDate(today, -weekday)
      if (el.dataset.week === 'last') {
        start = shiftDate(monday, -7)
        end = shiftDate(monday, -1)
      } else {
        start = monday
        end = shiftDate(monday, 6)
      }
    } else {
      const days = Math.max(1, Number(el.dataset.days) || 7)
      end = today
      start = shiftDate(end, -(days - 1))
    }
    state.summaryPendingStart = start
    state.summaryPendingEnd = end
    const base = parseDateKey(end)
    state.summaryCalYear = base.getFullYear()
    state.summaryCalMonth = base.getMonth()
    refreshSummaryCalendar()
    return
  }

  if (action === 'summary-apply-filter') {
    const start = state.summaryPendingStart
    const end = state.summaryPendingEnd || state.summaryPendingStart
    if (!start) {
      toast('先选一个开始日期')
      return
    }
    if (start > end) {
      toast('开始日期不能晚于结束日期')
      return
    }
    if (start > todayKey()) {
      toast('不能查看未来的日期')
      return
    }
    const span = Math.round((parseDateKey(end) - parseDateKey(start)) / 86400000) + 1
    if (span > 180) {
      toast('一次最多查看 180 天')
      return
    }
    state.summaryStart = start
    state.summaryEnd = end
    state.summaryRangeCustom = true
    state.summarySelecting = false
    state.summarySelected = []
    closeSheet()
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'summary-toggle-select') {
    state.summarySelecting = !state.summarySelecting
    if (!state.summarySelecting) state.summarySelected = []
    const page = document.querySelector('.summary-timeline')
    if (page) page.classList.toggle('selecting', state.summarySelecting)
    const toggle = document.querySelector('[data-action="summary-toggle-select"]')
    if (toggle) toggle.textContent = state.summarySelecting ? '取消' : '选择'
    updateSummarySelectionUI()
    return
  }

  if (action === 'summary-export-selected') {
    await exportSelectedSummary()
    return
  }

  if (action === 'summary-item-photo') {
    pickSummaryItemPhoto(
      el.dataset.id,
      el.dataset.group ? el.dataset.group.split(',') : [],
    )
    return
  }

  if (action === 'stickify-day-photos') {
    const targets = state.day.meals.filter(summaryItemHasLegacyPhoto)
    if (!targets.length) return
    openSheet(`
      <div class="sheet-head">
        <div><h2 class="sheet-title">整理照片</h2><p class="sheet-sub">自动去掉背景，只保留菜品并加白边</p></div>
        <button class="close-btn" data-action="close-modal" aria-label="关闭">×</button>
      </div>
      <div class="sheet-body"><div class="loading" id="sticker-progress">正在整理 1 / ${targets.length} 张…</div></div>
    `)
    let done = 0
    let index = 0
    for (const item of targets) {
      index += 1
      const progress = document.getElementById('sticker-progress')
      if (progress) progress.textContent = `正在整理 ${index} / ${targets.length} 张…`
      const source = item.image || summaryRecipeImage(item)
      if (!source) continue
      const result = await makeFoodSticker(source)
      if (result.ok) {
        if (item.image) item.imageOriginal = item.image
        else item.imageSourceRecipe = true
        item.image = result.dataUrl
        item.imageSticker = true
        done += 1
      }
    }
    await saveCurrentDay()
    closeSheet()
    render()
    toast(done ? `已把 ${done} 张照片变成贴纸` : '自动抠图没成功，已保留原图')
    return
  }

  if (action === 'restore-day-photos') {
    let count = 0
    state.day.meals.forEach((item) => {
      if (item.imageOriginal) {
        item.image = item.imageOriginal
        delete item.imageOriginal
        item.imageSticker = false
        count += 1
      } else if (item.imageSourceRecipe) {
        delete item.image
        delete item.imageSourceRecipe
        item.imageSticker = false
        count += 1
      }
    })
    if (!count) return
    await saveCurrentDay()
    render()
    toast(`已恢复 ${count} 张原图`)
    return
  }

  if (action === 'photo-adjust') {
    const item = state.day.meals.find((entry) => String(entry.id) === String(el.dataset.id))
    const currentImage = item ? summaryItemImage(item) : ''
    if (!item || !currentImage) return
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(item.id)]
    state.pendingSharedPhotoOriginal = item.imageOriginal || currentImage
    state.pendingSharedPhotoSticker = item.imageSticker ? currentImage : ''
    state.pendingSharedPhotoMode = item.imageSticker ? 'sticker' : 'photo'
    state.pendingSharedPhoto = item.imageSticker && item.image ? item.image : (item.imageOriginal || currentImage)
    state.pendingSharedPhotoItem = String(item.id)
    state.pendingSharedPhotoGroup = group
    openPendingStickerCrop()
    return
  }

  if (action === 'photo-replace' || action === 'photo-upload') {
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(el.dataset.id)]
    pickSummaryItemPhotoFile(el.dataset.id, group)
    return
  }

  if (action === 'photo-library') {
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(el.dataset.id)]
    openPhotoLibrarySheet(el.dataset.id, group)
    return
  }

  if (action === 'photo-library-pick') {
    const entry = photoLibraryEntries().find((item) => String(item.id) === String(el.dataset.libraryId))
    const item = state.day.meals.find((entryItem) => String(entryItem.id) === String(el.dataset.id))
    if (!entry || !item) return
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(item.id)]
    state.pendingSharedPhotoOriginal = entry.imageOriginal || entry.image
    state.pendingSharedPhotoSticker = entry.imageSticker ? entry.image : ''
    state.pendingSharedPhotoMode = entry.imageSticker ? 'sticker' : 'photo'
    state.pendingSharedPhoto = entry.image
    state.pendingSharedPhotoItem = String(item.id)
    state.pendingSharedPhotoGroup = group
    state.pendingStickerMask = null
    openSharedPhotoSheet(item.id)
    return
  }

  if (action === 'photo-library-manage' || action === 'photo-library-open') {
    openPhotoLibraryManager()
    return
  }

  if (action === 'photo-library-delete') {
    if (!confirm('删除这张图库照片？已经用在记录里的照片不会受影响。')) return
    await removePhotoFromLibrary(el.dataset.id)
    openPhotoLibraryManager()
    return
  }

  if (action === 'photo-library-edit') {
    openPhotoLibraryEntrySheet(el.dataset.id)
    return
  }

  if (action === 'photo-library-entry-crop') {
    await startLibraryCrop(el.dataset.id)
    return
  }

  if (action === 'photo-library-entry-brush') {
    await startLibraryBrush(el.dataset.id)
    return
  }

  if (action === 'photo-library-entry-delete') {
    if (!confirm('删除这张图库照片？已经用在记录里的照片不会受影响。')) return
    await removePhotoFromLibrary(el.dataset.id)
    openPhotoLibraryManager()
    return
  }

  if (action === 'photo-save-library') {
    const item = state.day.meals.find((entry) => String(entry.id) === String(el.dataset.id))
    const image = item ? summaryItemImage(item) : ''
    if (!item || !image) return
    if (photoLibraryEntries().some((entry) => entry.image === image)) {
      toast('这张已经在图库里')
      return
    }
    await rememberPhotoInLibrary({
      name: item.name,
      image,
      imageOriginal: item.imageOriginal || '',
      imageSticker: summaryItemIsSticker(item),
    })
    toast('已保存到照片图库')
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(item.id)]
    openPhotoOptionsSheet(item, group)
    return
  }

  if (action === 'photo-brush') {
    const item = state.day.meals.find((entry) => String(entry.id) === String(el.dataset.id))
    const currentImage = item ? summaryItemImage(item) : ''
    if (!item || !currentImage) return
    const group = el.dataset.group
      ? el.dataset.group.split(',').filter(Boolean)
      : [String(item.id)]
    const source = item.imageOriginal || currentImage
    state.pendingSharedPhotoOriginal = source
    state.pendingSharedPhotoSticker = item.imageSticker ? currentImage : ''
    state.pendingSharedPhotoMode = item.imageSticker ? 'sticker' : 'photo'
    state.pendingSharedPhoto = item.imageSticker && item.image ? item.image : source
    state.pendingSharedPhotoItem = String(item.id)
    state.pendingSharedPhotoGroup = group
    if (state.pendingStickerMask?.source !== source) state.pendingStickerMask = null
    await openPendingStickerBrush()
    return
  }

  if (action === 'shared-photo-brush') {
    await openPendingStickerBrush()
    return
  }

  if (action === 'shared-photo-crop') {
    openPendingStickerCrop()
    return
  }

  if (action === 'shared-photo-mode') {
    const mode = el.dataset.mode === 'photo' ? 'photo' : 'sticker'
    state.pendingSharedPhotoMode = mode
    state.pendingSharedPhoto =
      mode === 'sticker' && state.pendingSharedPhotoSticker
        ? state.pendingSharedPhotoSticker
        : state.pendingSharedPhotoOriginal
    openSharedPhotoSheet(state.pendingSharedPhotoItem)
    return
  }

  if (action === 'shared-photo-apply') {
    const ids = [...document.querySelectorAll('[data-photo-item]:checked')].map((input) =>
      String(input.dataset.photoItem),
    )
    if (!state.pendingSharedPhoto) {
      closeSheet()
      return
    }
    if (!ids.length) {
      toast('至少选一道菜')
      return
    }
    const cutout = state.pendingSharedPhotoMode === 'sticker' && Boolean(state.pendingSharedPhotoSticker)
    let count = 0
    state.day.meals.forEach((item) => {
      if (ids.includes(String(item.id))) {
        item.image = state.pendingSharedPhoto
        item.imageSticker = cutout
        if (cutout && state.pendingSharedPhotoOriginal) {
          item.imageOriginal = state.pendingSharedPhotoOriginal
        } else {
          delete item.imageOriginal
        }
        delete item.imageSourceRecipe
        count += 1
      }
    })
    await saveCurrentDay()
    const saveToLibrary = Boolean(document.getElementById('save-photo-library')?.checked)
    if (saveToLibrary) {
      const firstItem = state.day.meals.find((item) => ids.includes(String(item.id)))
      await rememberPhotoInLibrary({
        name: firstItem?.name || '菜品照片',
        image: state.pendingSharedPhoto,
        imageOriginal: state.pendingSharedPhotoOriginal,
        imageSticker: cutout,
      })
    }
    closeSheet()
    render()
    toast(`已给 ${count} 道菜使用同一张图片`)
    return
  }

  if (action === 'export-day') {
    openDayPosterEditor()
    return
  }

  if (action === 'poster-close') {
    await saveDayPosterLayout()
    closeSheet()
    return
  }

  if (action === 'poster-add-icon') {
    addPosterIcon(el.dataset.src)
    return
  }

  if (action === 'poster-remove-icon') {
    removePosterIcon(el.dataset.id)
    return
  }

  if (action === 'poster-reset') {
    resetPosterEditor()
    return
  }

  if (action === 'poster-export') {
    await exportPosterEditor()
    return
  }

  if (action === 'date-prev' || action === 'date-next') {
    const delta = action === 'date-prev' ? -1 : 1
    await setDate(shiftDate(state.date, delta))
    render()
    return
  }

  if (action === 'date-today') {
    await setDate(todayKey())
    moveToTab('today')
    return
  }

  if (action === 'add-record') {
    openMealChooser()
    return
  }

  if (action === 'pick-meal') {
    state.modalMeal = el.dataset.meal
    openFoodModal(el.dataset.meal)
    return
  }

  if (action === 'copy-previous-meal') {
    await openCopyMealPicker()
    return
  }

  if (action === 'copy-meal') {
    await copyMealFrom(el.dataset.date, el.dataset.meal)
    return
  }

  if (action === 'add-meal') {
    openFoodModal(el.dataset.meal)
    return
  }

  if (action === 'food-source') {
    state.foodSource = el.dataset.source === 'recipe' ? 'recipe' : 'food'
    refreshFoodPanel()
    return
  }

  if (action === 'pick-food') {
    openFoodServingEditor(el.dataset.name)
    return
  }

  if (action === 'food-serving-quick') {
    const input = document.getElementById('food-serving-qty')
    if (input) {
      input.value = el.dataset.value
      updateFoodServingTotal()
    }
    return
  }

  if (action === 'add-food-serving') {
    await addFoodServing(el.dataset.name)
    return
  }

  if (action === 'pick-recipe') {
    openRecipeServingEditor(el.dataset.id)
    return
  }

  if (action === 'recipe-serving-quick') {
    const input = document.getElementById('recipe-serving-qty')
    if (input) {
      input.value = el.dataset.value
      updateRecipeServingTotal()
    }
    return
  }

  if (action === 'add-recipe-serving') {
    await addRecipeServing(el.dataset.id)
    return
  }

  if (action === 'edit-food-kcal') {
    state.foodQuery = document.getElementById('food-search')?.value || ''
    openCustomFood(el.dataset.name)
    return
  }

  if (action === 'custom-food') {
    openCustomFood()
    return
  }

  if (action === 'force-update') {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        await Promise.all(registrations.map((registration) => registration.unregister()))
      }
      if (window.caches) {
        const keys = await caches.keys()
        await Promise.all(keys.map((key) => caches.delete(key)))
      }
    } catch {
      /* ignore */
    }
    location.replace(`${location.pathname}?v=${APP_VERSION}&t=${Date.now()}`)
    return
  }

  if (action === 'reset-food-library') {
    if (!confirm('恢复所有被删除的内置食物？')) return
    state.hiddenFoods = []
    await kvSet('hiddenFoods', state.hiddenFoods)
    toast('已恢复默认食物库')
    return
  }

  if (action === 'save-custom-food') {
    await saveCustomFood()
    return
  }

  if (action === 'meal-qty') {
    const item = state.day.meals.find((meal) => String(meal.id) === String(el.dataset.id))
    if (!item) return
    item.qty = round1(clamp((Number(item.qty) || 1) + Number(el.dataset.delta || 0), 0.1, 99))
    await saveCurrentDay()
    render()
    return
  }

  if (action === 'edit-qty') {
    openQtyEditor(el.dataset.id)
    return
  }

  if (action === 'qty-quick') {
    const input = document.getElementById('edit-qty-input')
    if (input) {
      input.value = el.dataset.value
      input.focus()
      input.select()
    }
    return
  }

  if (action === 'save-qty-edit') {
    await saveQtyEdit(el.dataset.id)
    return
  }

  if (action === 'remove-meal') {
    state.day.meals = state.day.meals.filter((meal) => String(meal.id) !== String(el.dataset.id))
    await saveCurrentDay()
    render()
    toast('已删除记录')
    return
  }

  if (action === 'edit-meal') {
    openMealEdit(el.dataset.id)
    return
  }

  if (action === 'save-meal-edit') {
    await saveMealEdit(el.dataset.id)
    return
  }

  if (action === 'water-add') {
    state.day.water = (Number(state.day.water) || 0) + Number(el.dataset.ml || 0)
    await saveCurrentDay()
    render()
    return
  }

  if (action === 'water-minus') {
    state.day.water = Math.max(0, (Number(state.day.water) || 0) - 250)
    await saveCurrentDay()
    render()
    return
  }

  if (action === 'water-custom') {
    openWaterCustom()
    return
  }

  if (action === 'water-quick') {
    const input = document.getElementById('water-custom-ml')
    if (input) input.value = el.dataset.ml
    return
  }

  if (action === 'water-custom-add' || action === 'water-custom-set') {
    await applyWaterCustom(action === 'water-custom-set' ? 'set' : 'add')
    return
  }

  if (action === 'goal-forecast') {
    await openGoalForecastSheet()
    return
  }

  if (action === 'add-poop') {
    openPoopEditor()
    return
  }

  if (action === 'edit-poop') {
    openPoopEditor(el.dataset.id)
    return
  }

  if (action === 'poop-type') {
    const next = POOP_TYPES.find((item) => item.key === el.dataset.type)
    if (!next) return
    state.poopType = next.key
    document.querySelectorAll('[data-action="poop-type"]').forEach((button) => {
      button.classList.toggle('active', button.dataset.type === next.key)
    })
    return
  }

  if (action === 'poop-amount') {
    const next = poopAmountInfo(el.dataset.amount)
    state.poopAmount = next.key
    document.querySelectorAll('[data-action="poop-amount"]').forEach((button) => {
      button.classList.toggle('active', button.dataset.amount === next.key)
    })
    return
  }

  if (action === 'save-poop') {
    await savePoop()
    return
  }

  if (action === 'remove-poop') {
    await removePoop(el.dataset.id)
    return
  }

  if (action === 'goal-forecast-settings') {
    closeSheet()
    moveToTab('settings')
    return
  }

  if (action === 'goal-forecast-today') {
    closeSheet()
    moveToTab('today')
    return
  }

  if (action === 'save-weight') {
    await saveWeight()
    return
  }

  if (action === 'add-exercise') {
    openExerciseModal()
    return
  }

  if (action === 'pick-exercise') {
    openExerciseDetail(el.dataset.name)
    return
  }

  if (action === 'save-exercise') {
    await saveExercise(el.dataset.name)
    return
  }

  if (action === 'custom-exercise') {
    openCustomExercise()
    return
  }

  if (action === 'save-custom-exercise') {
    await saveCustomExercise()
    return
  }

  if (action === 'remove-exercise') {
    state.day.exercises = state.day.exercises.filter((item) => String(item.id) !== String(el.dataset.id))
    await saveCurrentDay()
    render()
    toast('已删除运动记录')
    return
  }

  if (action === 'edit-exercise') {
    openExerciseEdit(el.dataset.id)
    return
  }

  if (action === 'save-exercise-edit') {
    await saveExerciseEdit(el.dataset.id)
    return
  }

  if (action === 'trend-range') {
    state.trendRange = Number(el.dataset.range) === 30 ? 30 : 7
    render()
    return
  }

  if (action === 'go-date') {
    await setDate(el.dataset.date)
    state.tab = 'today'
    render()
    window.scrollTo(0, 0)
    return
  }

  if (action === 'manage-categories') {
    openCategoryManager()
    return
  }

  if (action === 'add-category') {
    openCategoryForm()
    return
  }

  if (action === 'edit-category') {
    openCategoryForm(el.dataset.label)
    return
  }

  if (action === 'move-category') {
    await moveCategory(el.dataset.label, el.dataset.dir)
    return
  }

  if (action === 'save-category') {
    await saveCategory()
    return
  }

  if (action === 'delete-category') {
    await deleteCategory(el.dataset.label)
    return
  }

  if (action === 'recipe-add') {
    openRecipeForm()
    return
  }

  if (action === 'add-ingredient') {
    const list = document.getElementById('ingredient-list')
    if (list) {
      list.insertAdjacentHTML('beforeend', ingredientRowMarkup())
      const inputs = list.querySelectorAll('.ing-name')
      inputs[inputs.length - 1]?.focus()
      updateRecipePriceTotal()
    }
    return
  }

  if (action === 'remove-ingredient') {
    el.closest('.ingredient-row')?.remove()
    updateRecipePriceTotal()
    return
  }

  if (action === 'view-recipe') {
    openRecipeDetail(el.dataset.id)
    return
  }

  if (action === 'recipe-detail-version') {
    selectRecipeDetailVersion(el.dataset.recipeId, el.dataset.version)
    return
  }

  if (action === 'recipe-gallery-prev' || action === 'recipe-gallery-next') {
    const gallery = el.closest('[data-gallery]')
    const track = gallery?.querySelector('[data-gallery-track]')
    if (track) {
      track.scrollBy({
        left: (action === 'recipe-gallery-prev' ? -1 : 1) * track.clientWidth,
        behavior: 'smooth',
      })
    }
    return
  }

  if (action === 'recipe-gallery-dot') {
    const gallery = el.closest('[data-gallery]')
    const track = gallery?.querySelector('[data-gallery-track]')
    if (track) {
      track.scrollTo({
        left: (Number(el.dataset.index) || 0) * track.clientWidth,
        behavior: 'smooth',
      })
    }
    return
  }

  if (action === 'set-recipe-cover') {
    await setRecipeDetailCover(el.dataset.recipeId)
    return
  }

  if (action === 'set-primary-version') {
    await setRecipePrimaryVersion(el.dataset.id, state.recipeDetailVersionId)
    return
  }

  if (action === 'add-recipe-version') {
    openRecipeForm(el.dataset.id, state.recipeDetailVersionId, { addVersion: true })
    return
  }

  if (action === 'edit-recipe') {
    openRecipeForm(el.dataset.id, state.recipeDetailVersionId)
    return
  }

  if (action === 'delete-recipe') {
    await deleteRecipe(el.dataset.id)
    return
  }

  if (action === 'save-recipe') {
    await saveRecipeFromForm()
    return
  }

  if (action === 'share-all-recipes') {
    await openShareAllRecipes()
    return
  }

  if (action === 'share-recipe') {
    await openShareRecipe(el.dataset.id)
    return
  }

  if (action === 'share-poster') {
    await shareRecipePoster()
    return
  }

  if (action === 'save-poster') {
    saveRecipePoster()
    return
  }

  if (action === 'random-picker') {
    openWheelPicker(el.dataset.category || '全部')
    return
  }

  if (action === 'wheel-category') {
    state.wheelCategory = el.dataset.category || '全部'
    state.wheelRotation = 0
    state.wheelSpinning = false
    const result = document.getElementById('wheel-result')
    if (result) result.innerHTML = ''
    const mainSpin = document.querySelector('.wheel-spin')
    if (mainSpin) mainSpin.style.display = ''
    document.querySelectorAll('.wheel-tabs .chip').forEach((button) => {
      button.classList.toggle('active', button.dataset.category === state.wheelCategory)
    })
    drawWheel()
    updateWheelTargetUI()
    return
  }

  if (action === 'wheel-target-quick') {
    const input = document.getElementById('wheel-target')
    if (input) {
      input.value = el.dataset.value || ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    return
  }

  if (action === 'spin-wheel') {
    spinWheel()
    return
  }

  if (action === 'recipe-category') {
    state.recipeCategory = el.dataset.category || '全部'
    render()
    return
  }

  if (action === 'apply-kcal-goal') {
    const kcal = Number(el.dataset.kcal)
    if (kcal >= 500) {
      state.settings.kcalGoal = Math.round(kcal)
      await kvSet('settings', state.settings)
      render()
      toast(`每日目标已设为 ${Math.round(kcal)} kcal`)
    }
    return
  }

  if (action === 'save-settings') {
    await saveSettings()
    return
  }

  if (action === 'export-data') {
    await exportData()
    return
  }

  if (action === 'import-data') {
    document.getElementById('import-file')?.click()
    return
  }

  if (action === 'clear-data') {
    await clearData()
    return
  }

  if (action === 'install-app') {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      await deferredPrompt.userChoice
      deferredPrompt = null
    } else {
      toast('iPhone：Safari 分享 → 添加到主屏幕')
    }
  }
})

document.addEventListener('change', async (event) => {
  if (event.target.id === 'date-input') {
    await setDate(event.target.value)
    render()
    return
  }
  if (event.target.id === 'recipe-category') {
    state.recipeCategoryTouched = true
    if (!state.recipeCaloriesTouched) {
      const caloriesInput = document.getElementById('recipe-calories')
      if (caloriesInput) caloriesInput.value = categoryDefaultKcal(event.target.value)
      state.recipeCaloriesEstimated = true
      setRecipeKcalHint(true)
    }
    return
  }
  if (event.target.id === 'recipe-serving-version') {
    state.servingRecipeVersionId = event.target.value
    updateRecipeServingTotal()
    return
  }
  if (event.target.id === 'recipe-image') {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await handleRecipeImage(file)
    return
  }
  if (event.target.id === 'import-file') {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await importData(file)
    return
  }
  if (event.target.id === 'save-photo-library') {
    state.pendingSaveToLibrary = Boolean(event.target.checked)
    return
  }
})

document.addEventListener('input', (event) => {
  if (event.target.id === 'wheel-target') {
    updateWheelTargetUI()
    return
  }
  if (event.target.id === 'food-search') {
    state.foodQuery = event.target.value
    refreshFoodList()
    return
  }
  if (event.target.id === 'recipe-search') {
    state.recipeSearch = event.target.value
    const results = document.getElementById('recipe-results')
    if (results) results.innerHTML = recipeResultsHTML()
    return
  }
  if (event.target.id === 'recipe-pick-search') {
    state.recipePickSearch = event.target.value
    const list = document.getElementById('recipe-pick-list')
    if (list) list.innerHTML = recipePickListHTML()
    return
  }
  if (event.target.id === 'recipe-serving-qty') {
    updateRecipeServingTotal()
    return
  }
  if (event.target.id === 'recipe-serving-version') {
    state.servingRecipeVersionId = event.target.value
    updateRecipeServingTotal()
    return
  }
  if (event.target.id === 'food-serving-qty') {
    updateFoodServingTotal()
    return
  }
  if (event.target.id === 'exercise-minutes') {
    const exercise = state.modalExercise
    const input = document.getElementById('exercise-kcal-input')
    if (exercise && input && !state.exerciseKcalManual) {
      const minutes = Number(event.target.value) || 0
      input.value = String(Math.round(((Number(exercise.kcal30) || 0) * minutes) / 30))
    }
  }
  if (event.target.id === 'exercise-kcal-input') {
    state.exerciseKcalManual = true
  }
  if (event.target.id === 'recipe-name') {
    const caloriesInput = document.getElementById('recipe-calories')
    const categorySelect = document.getElementById('recipe-category')
    if (caloriesInput && !state.recipeCaloriesTouched) {
      const reference = findDishReference(event.target.value)
      if (reference) {
        caloriesInput.value = reference.kcal
        if (categorySelect && !state.recipeCategoryTouched) {
          categorySelect.value = reference.category
        }
      } else if (categorySelect) {
        caloriesInput.value = categoryDefaultKcal(categorySelect.value)
      }
      state.recipeCaloriesEstimated = true
      setRecipeKcalHint(true)
    }
  }
  if (event.target.id === 'recipe-calories') {
    state.recipeCaloriesTouched = true
    state.recipeCaloriesEstimated = false
    setRecipeKcalHint(false)
  }
  if (event.target.id === 'recipe-version-label') {
    const tabLabel = document.querySelector('#modal-root .recipe-version-tab.active > span')
    if (tabLabel) tabLabel.textContent = event.target.value.trim() || '做法'
  }
})

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Enter' &&
    (event.target.id === 'weight-morning-input' || event.target.id === 'weight-evening-input')
  ) {
    event.preventDefault()
    saveWeight()
  }
  if (event.key === 'Enter' && event.target.id === 'edit-qty-input') {
    event.preventDefault()
    if (state.editingQtyId) saveQtyEdit(state.editingQtyId)
  }
  if (event.key === 'Enter' && event.target.id === 'recipe-serving-qty') {
    event.preventDefault()
    if (state.servingRecipeId) addRecipeServing(state.servingRecipeId)
  }
  if (event.key === 'Enter' && event.target.id === 'food-serving-qty') {
    event.preventDefault()
    if (state.servingFoodName) addFoodServing(state.servingFoodName)
  }
})

let deferredPrompt = null
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  deferredPrompt = event
})

async function init() {
  const hash = location.hash.replace('#', '')
  state.tab = TAB_KEYS.includes(hash) ? hash : 'today'
  state.settings = { ...DEFAULT_SETTINGS, ...(await kvGet('settings', {})) }
  applyAppName()
  const savedTheme = await kvGet('theme', '')
  const savedHero = (await kvGet('heroStyle', 'kitchen')) || 'kitchen'
  state.theme = THEMES.some((item) => item.key === savedTheme)
    ? savedTheme
    : THEME_HERO_MAP[savedHero] || 'cream'
  state.heroStyle = currentTheme().hero
  applyTheme()
  state.customFoods = await kvGet('customFoods', [])
  state.hiddenFoods = await kvGet('hiddenFoods', [])
  state.customExercises = await kvGet('customExercises', [])
  state.recentFoods = await kvGet('recentFoods', [])
  state.foodUsage = await kvGet('foodUsage', {})
  state.photoLibrary = await kvGet('photoLibrary', [])
  state.recipeCategories = sanitizeCategories(
    await kvGet('recipeCategories', RECIPE_CATEGORIES),
  )
  state.recipes = (await listRecipes()).map(normalizeRecipe).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  await loadDayAndWeight(todayKey())
  state.loading = false
  render()
  if (!Object.keys(state.foodUsage || {}).length) {
    buildFoodUsageFromHistory()
      .then(async (usage) => {
        if (Object.keys(state.foodUsage || {}).length) return
        state.foodUsage = usage
        await kvSet('foodUsage', usage)
        if (document.getElementById('food-panel')) refreshFoodPanel({ focus: false })
      })
      .catch(() => {})
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  }
}

window.addEventListener('hashchange', () => {
  const hash = location.hash.replace('#', '')
  if (TAB_KEYS.includes(hash)) {
    state.tab = hash
    render()
  }
})

init()

