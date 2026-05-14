import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router'
import { v4 as uuidv4 } from 'uuid'
import ThemedView from '../../components/ThemedView'
import { useAppTheme } from '../../hooks/useAppTheme'
import { useAppData } from '../../context/AppDataContext'

export default function RecipeScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const navigation = useNavigation()
  const { theme, scheme } = useAppTheme()
  const {
    ready,
    recipes,
    shoppingLists,
    upsertRecipe,
    deleteRecipe,
    addRecipeToShoppingList,
  } = useAppData()

  const isNew = id === 'new'
  const existing = useMemo(() => recipes.find((r) => r.id === id), [recipes, id])

  const [name, setName] = useState('')
  const [portions, setPortions] = useState('4')
  const [cookTime, setCookTime] = useState('30')
  const [instructions, setInstructions] = useState('')
  const [ingredients, setIngredients] = useState([])
  const [listPicker, setListPicker] = useState(false)

  useEffect(() => {
    if (isNew) {
      setName('')
      setPortions('4')
      setCookTime('30')
      setInstructions('')
      setIngredients([{ id: uuidv4(), name: '', quantity: '1', unit: '' }])
      return
    }
    if (existing) {
      setName(existing.name)
      setPortions(String(existing.portions ?? 4))
      setCookTime(String(existing.cookTimeMinutes ?? 30))
      setInstructions(existing.instructions ?? '')
      setIngredients(
        (existing.ingredients ?? []).map((i) => ({
          id: i.id ?? uuidv4(),
          name: i.name ?? '',
          quantity: String(i.quantity ?? ''),
          unit: i.unit ?? '',
        })),
      )
    }
  }, [isNew, existing, id])

  useLayoutEffect(() => {
    const t = name.trim()
    if (isNew) navigation.setOptions({ title: t || 'New recipe' })
    else navigation.setOptions({ title: t || 'Recipe' })
  }, [name, isNew, navigation])

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.background },
        field: {
          marginHorizontal: 16,
          marginTop: 12,
          backgroundColor: theme.uiBackground,
          borderRadius: 14,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: theme.title,
          fontSize: 16,
        },
        label: {
          marginHorizontal: 16,
          marginTop: 14,
          color: theme.text,
          fontSize: 13,
          fontWeight: '700',
        },
        multiline: { minHeight: 120, textAlignVertical: 'top' },
        ingRow: {
          marginHorizontal: 16,
          marginTop: 8,
          padding: 10,
          borderRadius: 14,
          backgroundColor: theme.uiBackground,
          flexDirection: 'row',
          gap: 8,
          alignItems: 'center',
        },
        ingInput: { flex: 1, color: theme.title, paddingVertical: 6 },
        ingQty: { width: 56, color: theme.title, paddingVertical: 6 },
        ingUnit: { width: 72, color: theme.title, paddingVertical: 6 },
        rowBtn: {
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderRadius: 10,
          backgroundColor: scheme === 'dark' ? '#3d3558' : '#e4dff7',
        },
        rowBtnText: { color: theme.title, fontWeight: '800', fontSize: 12 },
        toolbar: {
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 16,
          paddingVertical: 12,
        },
        primary: {
          flex: 1,
          backgroundColor: '#6849a7',
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
        },
        primaryText: { color: '#fff', fontWeight: '900', fontSize: 15 },
        secondary: {
          flex: 1,
          backgroundColor: theme.uiBackground,
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
        },
        secondaryText: { color: theme.title, fontWeight: '800', fontSize: 15 },
        dangerWrap: { paddingHorizontal: 16, paddingBottom: 24 },
        danger: {
          backgroundColor: scheme === 'dark' ? '#4a1f28' : '#fde2e4',
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
        },
        dangerText: { color: scheme === 'dark' ? '#fecdd3' : '#9f1239', fontWeight: '900' },
        modalBackdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' },
        modalCard: {
          backgroundColor: theme.uiBackground,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: 16,
          maxHeight: '70%',
        },
        modalTitle: { color: theme.title, fontSize: 18, fontWeight: '900', marginBottom: 10 },
        listRow: {
          paddingVertical: 14,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: scheme === 'dark' ? '#3d3558' : '#c8c4d6',
        },
        listRowText: { color: theme.title, fontSize: 16, fontWeight: '700' },
      }),
    [theme, scheme],
  )

  if (!ready) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: theme.text }}>Loading…</Text>
      </ThemedView>
    )
  }

  if (!isNew && !existing) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: theme.title, fontSize: 18, fontWeight: '800' }}>Recipe not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: '#6849a7', fontWeight: '800' }}>Go back</Text>
        </Pressable>
      </ThemedView>
    )
  }

  const save = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      Alert.alert('Missing name', 'Please enter a recipe name.')
      return
    }
    const parsedIngredients = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        id: i.id,
        name: i.name.trim(),
        quantity: Number(String(i.quantity).replace(',', '.')) || 0,
        unit: i.unit.trim(),
      }))
    const recipe = {
      id: isNew ? uuidv4() : existing.id,
      name: trimmed,
      portions: Math.max(1, Math.round(Number(portions) || 1)),
      cookTimeMinutes: Math.max(0, Math.round(Number(cookTime) || 0)),
      instructions: instructions.trim(),
      ingredients: parsedIngredients,
    }
    upsertRecipe(recipe)
    if (isNew) router.replace(`/recipescreen/${recipe.id}`)
  }

  const remove = () => {
    if (!existing) return
    Alert.alert('Delete recipe', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteRecipe(existing.id)
          router.back()
        },
      },
    ])
  }

  const addIng = () => {
    setIngredients((prev) => [...prev, { id: uuidv4(), name: '', quantity: '1', unit: '' }])
  }

  const updateIng = (rowId, patch) => {
    setIngredients((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)))
  }

  const removeIng = (rowId) => {
    setIngredients((prev) => prev.filter((r) => r.id !== rowId))
  }

  const openAddToShopping = () => {
    if (isNew || !existing) {
      Alert.alert('Save first', 'Save the recipe before adding ingredients to a list.')
      return
    }
    if (!shoppingLists.length) {
      Alert.alert('No lists', 'Create a shopping list from the Shopping tab first.')
      return
    }
    setListPicker(true)
  }

  const pickList = (listId) => {
    if (!existing) return
    addRecipeToShoppingList(listId, existing.id)
    setListPicker(false)
    Alert.alert('Added', 'Ingredients were merged into that list.')
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} style={styles.field} placeholder="Recipe name" placeholderTextColor={theme.iconColour} />

        <Text style={styles.label}>Portions</Text>
        <TextInput
          value={portions}
          onChangeText={setPortions}
          style={styles.field}
          keyboardType="number-pad"
          placeholder="4"
          placeholderTextColor={theme.iconColour}
        />

        <Text style={styles.label}>Cooking time (minutes)</Text>
        <TextInput
          value={cookTime}
          onChangeText={setCookTime}
          style={styles.field}
          keyboardType="number-pad"
          placeholder="30"
          placeholderTextColor={theme.iconColour}
        />

        <Text style={styles.label}>Ingredients</Text>
        {ingredients.map((ing) => (
          <View key={ing.id} style={styles.ingRow}>
            <TextInput
              style={[styles.ingInput, { flex: 2.2 }]}
              value={ing.name}
              onChangeText={(t) => updateIng(ing.id, { name: t })}
              placeholder="Ingredient"
              placeholderTextColor={theme.iconColour}
            />
            <TextInput
              style={styles.ingQty}
              value={ing.quantity}
              onChangeText={(t) => updateIng(ing.id, { quantity: t })}
              placeholder="Qty"
              placeholderTextColor={theme.iconColour}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={styles.ingUnit}
              value={ing.unit}
              onChangeText={(t) => updateIng(ing.id, { unit: t })}
              placeholder="Unit"
              placeholderTextColor={theme.iconColour}
            />
            <Pressable onPress={() => removeIng(ing.id)} style={styles.rowBtn}>
              <Text style={styles.rowBtnText}>✕</Text>
            </Pressable>
          </View>
        ))}
        <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
          <Pressable onPress={addIng} style={styles.secondary}>
            <Text style={styles.secondaryText}>Add ingredient row</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Instructions</Text>
        <TextInput
          value={instructions}
          onChangeText={setInstructions}
          style={[styles.field, styles.multiline]}
          placeholder="Step-by-step instructions"
          placeholderTextColor={theme.iconColour}
          multiline
        />

        <View style={styles.toolbar}>
          <Pressable onPress={save} style={styles.primary}>
            <Text style={styles.primaryText}>{isNew ? 'Create recipe' : 'Save changes'}</Text>
          </Pressable>
        </View>

        {!isNew && (
          <View style={{ paddingHorizontal: 16, marginTop: 6 }}>
            <Pressable onPress={openAddToShopping} style={styles.secondary}>
              <Text style={styles.secondaryText}>Add ingredients to shopping list</Text>
            </Pressable>
          </View>
        )}

        {!isNew && (
          <View style={styles.dangerWrap}>
            <Pressable onPress={remove} style={styles.danger}>
              <Text style={styles.dangerText}>Delete recipe</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <Modal visible={listPicker} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Choose a list</Text>
            <ScrollView>
              {shoppingLists.map((l) => (
                <Pressable key={l.id} style={styles.listRow} onPress={() => pickList(l.id)}>
                  <Text style={styles.listRowText}>{l.name}</Text>
                  <Text style={{ color: theme.text, marginTop: 4 }}>
                    {(l.items ?? []).length} lines
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setListPicker(false)} style={{ paddingVertical: 12 }}>
              <Text style={{ color: '#6849a7', fontWeight: '900', textAlign: 'center' }}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ThemedView>
  )
}
