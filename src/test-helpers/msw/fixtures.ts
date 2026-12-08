import { makeCategory, makeDietaryPreference, makeRecipe, makeSubcategory } from './factories'

export const CATEGORIES = [
  makeCategory({ id: 1, title: 'Desserts', emoji: '🍰', slug: 'desserts' }),
  makeCategory({ id: 2, title: 'Dinner', emoji: '🍽️', slug: 'dinner' }),
]

export const SUBCATEGORIES = [
  makeSubcategory({ id: 10, title: 'Cookies', emoji: '🍪', slug: 'cookies', category_id: 1 }),
  makeSubcategory({ id: 20, title: 'Pasta', emoji: '🍝', slug: 'pasta', category_id: 2 }),
]

export const DIETARY_PREFERENCES = [
  makeDietaryPreference({ id: 1, slug: 'vegan', label: 'Vegan', category: 'diet' }),
]

export const RECIPES = [
  makeRecipe({
    id: 100,
    title: 'Chocolate Chip Cookies',
    slug: 'chocolate-chip-cookies',
    category_id: 1,
    subcategory_id: 10,
    ingredients_md: 'Flour\nSugar\nChocolate chips',
    directions_md: 'Mix and bake',
    dietary_pref: ['vegan'],
    rating: 5,
  }),
  makeRecipe({
    id: 101,
    title: 'Sugar Cookies',
    slug: 'sugar-cookies',
    category_id: 1,
    subcategory_id: 10,
    ingredients_md: 'Flour\nSugar',
    directions_md: 'Roll and bake',
    dietary_pref: [],
    rating: 3,
  }),
  makeRecipe({
    id: 200,
    title: 'Spaghetti',
    slug: 'spaghetti',
    category_id: 2,
    subcategory_id: 20,
    ingredients_md: 'Pasta\nSauce',
    directions_md: 'Boil and serve',
    dietary_pref: [],
    rating: null,
  }),
]
