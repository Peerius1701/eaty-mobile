import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router'
import ThemedView from '../../components/ThemedView'
import { useAppTheme } from '../../hooks/useAppTheme'
import { useAppData } from '../../context/AppDataContext'

function formatQty(n) {
  const x = Number(n)
  if (!Number.isFinite(x)) return '0'
  if (Math.abs(x - Math.round(x)) < 1e-6) return String(Math.round(x))
  const t = x.toFixed(2).replace(/\.?0+$/, '')
  return t
}

export default function ShoppingScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const navigation = useNavigation()
  const { theme, scheme } = useAppTheme()
  const { ready, shoppingLists, renameShoppingList, toggleShoppingItemDone, removeShoppingItem } =
    useAppData()

  const list = shoppingLists.find((l) => l.id === id)
  const [title, setTitle] = useState('')

  useEffect(() => {
    if (list) setTitle(list.name)
  }, [list?.name, list?.id])

  useLayoutEffect(() => {
    const t = title.trim()
    navigation.setOptions({ title: t || 'Shopping list' })
  }, [title, navigation])

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.background },
        header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
        titleInput: {
          fontSize: 22,
          fontWeight: '900',
          color: theme.title,
          paddingVertical: 6,
        },
        meta: { color: theme.text, marginTop: 4 },
        row: {
          marginHorizontal: 16,
          marginBottom: 10,
          padding: 14,
          borderRadius: 16,
          backgroundColor: theme.uiBackground,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        },
        check: {
          width: 28,
          height: 28,
          borderRadius: 8,
          borderWidth: 2,
          borderColor: scheme === 'dark' ? '#c4b5fd' : '#6849a7',
          alignItems: 'center',
          justifyContent: 'center',
        },
        checkOn: { backgroundColor: scheme === 'dark' ? '#3d3558' : '#e4dff7' },
        checkMark: { color: theme.title, fontWeight: '900' },
        line: { flex: 1 },
        lineText: { color: theme.title, fontSize: 16, fontWeight: '700' },
        lineTextDone: { textDecorationLine: 'line-through', color: theme.iconColour },
        sub: { color: theme.text, marginTop: 4, fontSize: 13 },
        del: {
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderRadius: 12,
          backgroundColor: scheme === 'dark' ? '#4a1f28' : '#fde2e4',
        },
        delText: { color: scheme === 'dark' ? '#fecdd3' : '#9f1239', fontWeight: '800', fontSize: 12 },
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

  if (!list) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: theme.title, fontSize: 18, fontWeight: '800' }}>List not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: '#6849a7', fontWeight: '800' }}>Go back</Text>
        </Pressable>
      </ThemedView>
    )
  }

  const commitTitle = () => {
    const t = title.trim()
    if (t) renameShoppingList(list.id, t)
  }

  const items = list.items ?? []

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          onEndEditing={commitTitle}
          onBlur={commitTitle}
          style={styles.titleInput}
        />
        <Text style={styles.meta}>
          {items.filter((x) => !x.done).length} open · {items.length} total lines
        </Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        contentContainerStyle={{ paddingVertical: 8, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={{ color: theme.text, marginHorizontal: 16 }}>
            This list is empty. Add ingredients from a recipe.
          </Text>
        }
        renderItem={({ item }) => {
          const unit = item.unit ? ` ${item.unit}` : ''
          const qty = formatQty(item.quantity)
          return (
            <View style={styles.row}>
              <Pressable
                onPress={() => toggleShoppingItemDone(list.id, item.id)}
                style={[styles.check, item.done && styles.checkOn]}
              >
                {item.done ? <Text style={styles.checkMark}>✓</Text> : null}
              </Pressable>
              <View style={styles.line}>
                <Text style={[styles.lineText, item.done && styles.lineTextDone]}>
                  {item.name}
                </Text>
                <Text style={styles.sub}>
                  {qty}
                  {unit}
                </Text>
              </View>
              <Pressable onPress={() => removeShoppingItem(list.id, item.id)} style={styles.del}>
                <Text style={styles.delText}>Remove</Text>
              </Pressable>
            </View>
          )
        }}
      />
    </ThemedView>
  )
}
