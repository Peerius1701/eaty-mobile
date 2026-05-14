import React, { useMemo, useState } from 'react'
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import ThemedView from '../../components/ThemedView'
import { useAppTheme } from '../../hooks/useAppTheme'
import { useAppData } from '../../context/AppDataContext'

export default function ShoppingListScreen() {
  const { theme, scheme } = useAppTheme()
  const { ready, shoppingLists, createShoppingList, deleteShoppingList } = useAppData()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  const sorted = useMemo(
    () => [...shoppingLists].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
    [shoppingLists],
  )

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: theme.background },
        row: {
          marginHorizontal: 16,
          marginBottom: 10,
          padding: 16,
          borderRadius: 16,
          backgroundColor: theme.uiBackground,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        rowTitle: { color: theme.title, fontSize: 17, fontWeight: '700' },
        rowMeta: { color: theme.text, fontSize: 13, marginTop: 4 },
        topBar: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 8,
        },
        primaryBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          backgroundColor: '#6849a7',
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 14,
        },
        primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
        modalBackdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 },
        modalCard: {
          backgroundColor: theme.uiBackground,
          borderRadius: 20,
          padding: 16,
        },
        modalTitle: { color: theme.title, fontSize: 18, fontWeight: '800', marginBottom: 10 },
        input: {
          borderRadius: 12,
          padding: 12,
          backgroundColor: theme.background,
          color: theme.title,
          marginBottom: 12,
        },
        danger: {
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 12,
          backgroundColor: scheme === 'dark' ? '#4a1f28' : '#fde2e4',
        },
        dangerText: { color: scheme === 'dark' ? '#fecdd3' : '#9f1239', fontWeight: '700' },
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

  const submitNew = () => {
    const n = name.trim() || 'New list'
    const id = createShoppingList(n)
    setName('')
    setOpen(false)
    router.push(`/shoppingscreen/${id}`)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <ThemedView style={{ flex: 1 }}>
        <View style={styles.topBar}>
          <Text style={{ color: theme.title, fontSize: 22, fontWeight: '800' }}>Lists</Text>
          <Pressable style={styles.primaryBtn} onPress={() => setOpen(true)}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>New list</Text>
          </Pressable>
        </View>

        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 8, paddingBottom: 32 }}
          ListEmptyComponent={
            <Text style={{ color: theme.text, marginHorizontal: 16 }}>
              No shopping lists yet. Create one to collect ingredients.
            </Text>
          }
          renderItem={({ item }) => {
            const openCount = (item.items ?? []).filter((x) => !x.done).length
            return (
              <View style={styles.row}>
                <Pressable
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
                  onPress={() => router.push(`/shoppingscreen/${item.id}`)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{item.name}</Text>
                    <Text style={styles.rowMeta}>
                      {openCount} open · {item.items?.length ?? 0} lines
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color={theme.iconColour} />
                </Pressable>
                <Pressable
                  onPress={() => deleteShoppingList(item.id)}
                  style={styles.danger}
                  hitSlop={8}
                >
                  <Text style={styles.dangerText}>Delete</Text>
                </Pressable>
              </View>
            )
          }}
        />

        <Modal visible={open} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New shopping list</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="List name"
                placeholderTextColor={theme.iconColour}
                style={styles.input}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
                <Pressable onPress={() => setOpen(false)}>
                  <Text style={{ color: theme.text, fontWeight: '700', padding: 10 }}>Cancel</Text>
                </Pressable>
                <Pressable onPress={submitNew}>
                  <Text style={{ color: '#6849a7', fontWeight: '800', padding: 10 }}>Create</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  )
}
