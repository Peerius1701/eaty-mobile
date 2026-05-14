import React, { useMemo, useState } from 'react'
import {
  FlatList,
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

export default function RecipeListScreen() {
  const { theme, scheme } = useAppTheme()
  const { ready, recipes } = useAppData()
  const router = useRouter()
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return recipes
    return recipes.filter((r) => r.name.toLowerCase().includes(s))
  }, [recipes, q])

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: theme.background },
        searchWrap: {
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: 16,
          marginVertical: 12,
          paddingHorizontal: 12,
          borderRadius: 14,
          backgroundColor: theme.uiBackground,
          gap: 8,
        },
        search: {
          flex: 1,
          paddingVertical: 12,
          color: theme.title,
          fontSize: 16,
        },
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
        rowTitle: { color: theme.title, fontSize: 17, fontWeight: '700', flex: 1 },
        rowMeta: { color: theme.text, fontSize: 13, marginTop: 4 },
        fab: {
          position: 'absolute',
          right: 18,
          bottom: 28,
          width: 56,
          height: 56,
          borderRadius: 18,
          backgroundColor: '#6849a7',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOpacity: scheme === 'dark' ? 0.35 : 0.2,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        },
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

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <ThemedView style={{ flex: 1 }}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={20} color={theme.iconColour} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search recipes"
            placeholderTextColor={theme.iconColour}
            style={styles.search}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={
            <Text style={{ color: theme.text, marginHorizontal: 16 }}>
              No recipes match your search.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.row}
              onPress={() => router.push(`/recipescreen/${item.id}`)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.name}</Text>
                <Text style={styles.rowMeta}>
                  {item.portions} portions · {item.cookTimeMinutes} min
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.iconColour} />
            </Pressable>
          )}
        />

        <Pressable style={styles.fab} onPress={() => router.push('/recipescreen/new')}>
          <Ionicons name="add" size={28} color="#fff" />
        </Pressable>
      </ThemedView>
    </SafeAreaView>
  )
}
