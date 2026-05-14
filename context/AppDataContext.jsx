import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { v4 as uuidv4 } from 'uuid'
import { mergeShoppingItems } from '../lib/ingredients'

const STORAGE_KEY = '@eaty/app_state_v1'

const defaultRecipes = [
  {
    id: 'seed-1',
    name: 'Greek salad',
    portions: 2,
    cookTimeMinutes: 15,
    instructions:
      'Chop vegetables, combine in a bowl, dress with olive oil and lemon, season.',
    ingredients: [
      { id: 'i1', name: 'Cucumber', quantity: 1, unit: '' },
      { id: 'i2', name: 'Tomatoes', quantity: 3, unit: '' },
      { id: 'i3', name: 'Feta', quantity: 150, unit: 'g' },
    ],
  },
  {
    id: 'seed-2',
    name: 'Pasta aglio e olio',
    portions: 4,
    cookTimeMinutes: 20,
    instructions: 'Cook pasta. Gently heat garlic in oil, toss with pasta and parsley.',
    ingredients: [
      { id: 'i1', name: 'Spaghetti', quantity: 400, unit: 'g' },
      { id: 'i2', name: 'Garlic', quantity: 4, unit: 'cloves' },
      { id: 'i3', name: 'Olive oil', quantity: 4, unit: 'tbsp' },
    ],
  },
]

function emptyState() {
  const listId = uuidv4()
  return {
    recipes: defaultRecipes,
    mealPlan: {},
    shoppingLists: [
      {
        id: listId,
        name: 'Main list',
        items: [],
        updatedAt: Date.now(),
      },
    ],
  }
}

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [recipes, setRecipes] = useState([])
  const [mealPlan, setMealPlan] = useState({})
  const [shoppingLists, setShoppingLists] = useState([])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY)
        if (cancelled) return
        if (raw) {
          const parsed = JSON.parse(raw)
          setRecipes(parsed.recipes ?? [])
          setMealPlan(parsed.mealPlan ?? {})
          setShoppingLists(parsed.shoppingLists ?? [])
        } else {
          const seed = emptyState()
          setRecipes(seed.recipes)
          setMealPlan(seed.mealPlan)
          setShoppingLists(seed.shoppingLists)
        }
      } catch {
        const seed = emptyState()
        if (!cancelled) {
          setRecipes(seed.recipes)
          setMealPlan(seed.mealPlan)
          setShoppingLists(seed.shoppingLists)
        }
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    const payload = JSON.stringify({ recipes, mealPlan, shoppingLists })
    AsyncStorage.setItem(STORAGE_KEY, payload).catch(() => {})
  }, [ready, recipes, mealPlan, shoppingLists])

  const upsertRecipe = useCallback((recipe) => {
    setRecipes((prev) => {
      const idx = prev.findIndex((r) => r.id === recipe.id)
      if (idx === -1) return [...prev, recipe]
      const next = [...prev]
      next[idx] = recipe
      return next
    })
  }, [])

  const deleteRecipe = useCallback((id) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const setDayMeals = useCallback((dateKey, meals) => {
    setMealPlan((prev) => ({ ...prev, [dateKey]: meals }))
  }, [])

  const createShoppingList = useCallback((name) => {
    const id = uuidv4()
    const list = { id, name: name || 'New list', items: [], updatedAt: Date.now() }
    setShoppingLists((prev) => [list, ...prev])
    return id
  }, [])

  const deleteShoppingList = useCallback((id) => {
    setShoppingLists((prev) => prev.filter((l) => l.id !== id))
  }, [])

  const renameShoppingList = useCallback((id, name) => {
    setShoppingLists((prev) =>
      prev.map((l) => (l.id === id ? { ...l, name, updatedAt: Date.now() } : l)),
    )
  }, [])

  const addRecipeToShoppingList = useCallback(
    (listId, recipeId) => {
      const recipe = recipes.find((r) => r.id === recipeId)
      if (!recipe) return
      setShoppingLists((lists) =>
        lists.map((list) => {
          if (list.id !== listId) return list
          const incoming = (recipe.ingredients ?? []).map((ing) => ({
            id: uuidv4(),
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit ?? '',
          }))
          const merged = mergeShoppingItems(list.items ?? [], incoming)
          return { ...list, items: merged, updatedAt: Date.now() }
        }),
      )
    },
    [recipes],
  )

  const toggleShoppingItemDone = useCallback((listId, itemId) => {
    setShoppingLists((prev) =>
      prev.map((list) => {
        if (list.id !== listId) return list
        return {
          ...list,
          updatedAt: Date.now(),
          items: list.items.map((it) =>
            it.id === itemId ? { ...it, done: !it.done } : it,
          ),
        }
      }),
    )
  }, [])

  const removeShoppingItem = useCallback((listId, itemId) => {
    setShoppingLists((prev) =>
      prev.map((list) => {
        if (list.id !== listId) return list
        return {
          ...list,
          updatedAt: Date.now(),
          items: list.items.filter((it) => it.id !== itemId),
        }
      }),
    )
  }, [])

  const value = useMemo(
    () => ({
      ready,
      recipes,
      mealPlan,
      shoppingLists,
      upsertRecipe,
      deleteRecipe,
      setDayMeals,
      createShoppingList,
      deleteShoppingList,
      renameShoppingList,
      addRecipeToShoppingList,
      toggleShoppingItemDone,
      removeShoppingItem,
    }),
    [
      ready,
      recipes,
      mealPlan,
      shoppingLists,
      upsertRecipe,
      deleteRecipe,
      setDayMeals,
      createShoppingList,
      deleteShoppingList,
      renameShoppingList,
      addRecipeToShoppingList,
      toggleShoppingItemDone,
      removeShoppingItem,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
