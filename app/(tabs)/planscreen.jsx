import React, { useMemo, useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { v4 as uuidv4 } from 'uuid'
import ThemedView from '../../components/ThemedView'
import { useAppTheme } from '../../hooks/useAppTheme'
import { useAppData } from '../../context/AppDataContext'
import {
  addMonths,
  monthMatrix,
  toDateKey,
  weekRange,
  parseDateKey,
} from '../../lib/dates'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function PlanScreen() {
  const { theme, scheme } = useAppTheme()
  const { ready, recipes, mealPlan, setDayMeals } = useAppData()
  const [mode, setMode] = useState('month')
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(() => toDateKey(new Date()))
  const [pickerOpen, setPickerOpen] = useState(false)

  const matrix = useMemo(() => monthMatrix(cursor), [cursor])
  const weekDays = useMemo(() => weekRange(parseDateKey(selected)), [selected])

  const meals = mealPlan[selected] ?? []

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: theme.background },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 12,
        },
        monthTitle: { color: theme.title, fontSize: 20, fontWeight: '700' },
        navBtn: {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          backgroundColor: theme.uiBackground,
        },
        navBtnText: { color: theme.title, fontWeight: '600' },
        modeRow: {
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 16,
          marginBottom: 8,
        },
        chip: {
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: theme.uiBackground,
        },
        chipActive: { backgroundColor: scheme === 'dark' ? '#3d3558' : '#cfc6e8' },
        chipText: { color: theme.text, fontWeight: '600', fontSize: 13 },
        chipTextActive: { color: theme.title },
        grid: { paddingHorizontal: 12, paddingBottom: 8 },
        dowRow: { flexDirection: 'row', marginBottom: 4 },
        dowCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
        dowText: { color: theme.iconColour, fontSize: 12, fontWeight: '600' },
        row: { flexDirection: 'row', marginBottom: 6 },
        cell: {
          flex: 1,
          margin: 2,
          aspectRatio: 1,
          maxHeight: 52,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.uiBackground,
        },
        cellMuted: { opacity: 0.35 },
        cellSelected: {
          borderWidth: 2,
          borderColor: scheme === 'dark' ? '#c4b5fd' : '#6849a7',
        },
        cellToday: {
          backgroundColor: scheme === 'dark' ? '#3d3558' : '#e4dff7',
        },
        cellLabel: { color: theme.title, fontWeight: '700' },
        weekStrip: {
          flexDirection: 'row',
          paddingHorizontal: 8,
          paddingBottom: 10,
          gap: 6,
        },
        weekPill: {
          flex: 1,
          paddingVertical: 10,
          borderRadius: 14,
          backgroundColor: theme.uiBackground,
          alignItems: 'center',
        },
        weekPillSelected: {
          backgroundColor: scheme === 'dark' ? '#3d3558' : '#e4dff7',
          borderWidth: 1,
          borderColor: scheme === 'dark' ? '#c4b5fd' : '#6849a7',
        },
        weekDow: { color: theme.iconColour, fontSize: 11, fontWeight: '600' },
        weekNum: { color: theme.title, fontSize: 16, fontWeight: '800', marginTop: 2 },
        section: { paddingHorizontal: 16, paddingTop: 8 },
        sectionTitle: {
          color: theme.title,
          fontSize: 16,
          fontWeight: '700',
          marginBottom: 10,
        },
        mealCard: {
          backgroundColor: theme.uiBackground,
          borderRadius: 16,
          padding: 14,
          marginBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        mealTitle: { color: theme.title, fontSize: 16, fontWeight: '600', flex: 1 },
        mealMeta: { color: theme.text, fontSize: 12, marginTop: 4 },
        ghostBtn: {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          backgroundColor: scheme === 'dark' ? '#3d3558' : '#e4dff7',
        },
        ghostBtnText: { color: theme.title, fontWeight: '700', fontSize: 13 },
        fab: {
          marginTop: 8,
          marginHorizontal: 16,
          marginBottom: 24,
          backgroundColor: '#6849a7',
          paddingVertical: 14,
          borderRadius: 16,
          alignItems: 'center',
        },
        fabText: { color: '#fff', fontWeight: '800', fontSize: 15 },
        modalCard: {
          margin: 20,
          backgroundColor: theme.uiBackground,
          borderRadius: 20,
          padding: 16,
          maxHeight: '80%',
        },
        modalTitle: { color: theme.title, fontSize: 18, fontWeight: '800', marginBottom: 12 },
        recipeRow: {
          paddingVertical: 12,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: scheme === 'dark' ? '#3d3558' : '#c8c4d6',
        },
        recipeRowText: { color: theme.title, fontSize: 16, fontWeight: '600' },
        input: {
          borderRadius: 12,
          padding: 12,
          backgroundColor: theme.background,
          color: theme.title,
          marginTop: 8,
          marginBottom: 12,
        },
        modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
        linkBtn: { paddingVertical: 10, paddingHorizontal: 8 },
        linkBtnText: { color: '#6849a7', fontWeight: '700' },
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

  const todayKey = toDateKey(new Date())

  const labelForMeal = (m) => {
    if (m.recipeId) {
      const r = recipes.find((x) => x.id === m.recipeId)
      return r?.name ?? m.label ?? 'Recipe'
    }
    return m.label ?? 'Meal'
  }

  const addRecipeMeal = (recipeId) => {
    const r = recipes.find((x) => x.id === recipeId)
    const next = [...meals, { id: uuidv4(), recipeId, label: r?.name }]
    setDayMeals(selected, next)
    setPickerOpen(false)
  }

  const addNoteMeal = (text) => {
    const t = text.trim()
    if (!t) return
    setDayMeals(selected, [...meals, { id: uuidv4(), label: t }])
    setPickerOpen(false)
  }

  const removeMeal = (id) => {
    setDayMeals(
      selected,
      meals.filter((m) => m.id !== id),
    )
  }

  const monthTitle = `${cursor.toLocaleString('default', { month: 'long' })} ${cursor.getFullYear()}`

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <ThemedView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Pressable onPress={() => setCursor((d) => addMonths(d, -1))} style={styles.navBtn}>
            <Text style={styles.navBtnText}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>{monthTitle}</Text>
          <Pressable onPress={() => setCursor((d) => addMonths(d, 1))} style={styles.navBtn}>
            <Text style={styles.navBtnText}>›</Text>
          </Pressable>
        </View>

        <View style={styles.modeRow}>
          <Pressable
            onPress={() => setMode('month')}
            style={[styles.chip, mode === 'month' && styles.chipActive]}
          >
            <Text style={[styles.chipText, mode === 'month' && styles.chipTextActive]}>Month</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('week')}
            style={[styles.chip, mode === 'week' && styles.chipActive]}
          >
            <Text style={[styles.chipText, mode === 'week' && styles.chipTextActive]}>Week</Text>
          </Pressable>
        </View>

        {mode === 'month' ? (
          <View style={styles.grid}>
            <View style={styles.dowRow}>
              {WEEKDAYS.map((d, i) => (
                <View key={i} style={styles.dowCell}>
                  <Text style={styles.dowText}>{d}</Text>
                </View>
              ))}
            </View>
            {matrix.map((row, ri) => (
              <View key={ri} style={styles.row}>
                {row.map((cell, ci) => {
                  const key = toDateKey(cell.date)
                  const isSel = key === selected
                  const isToday = key === todayKey
                  return (
                    <Pressable
                      key={ci}
                      onPress={() => {
                        setSelected(key)
                        setCursor(cell.date)
                      }}
                      style={[
                        styles.cell,
                        !cell.inMonth && styles.cellMuted,
                        isSel && styles.cellSelected,
                        isToday && styles.cellToday,
                      ]}
                    >
                      <Text style={styles.cellLabel}>{cell.date.getDate()}</Text>
                    </Pressable>
                  )
                })}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.weekStrip}>
            {weekDays.map((d) => {
              const key = toDateKey(d)
              const isSel = key === selected
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setSelected(key)
                    setCursor(d)
                  }}
                  style={[styles.weekPill, isSel && styles.weekPillSelected]}
                >
                  <Text style={styles.weekDow}>
                    {d.toLocaleString('default', { weekday: 'short' })}
                  </Text>
                  <Text style={styles.weekNum}>{d.getDate()}</Text>
                </Pressable>
              )
            })}
          </View>
        )}

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Meals · {parseDateKey(selected).toDateString()}
            </Text>
            {meals.length === 0 ? (
              <Text style={{ color: theme.text }}>Nothing planned yet. Add a meal.</Text>
            ) : (
              meals.map((m) => (
                <View key={m.id} style={styles.mealCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mealTitle}>{labelForMeal(m)}</Text>
                    {m.recipeId ? (
                      <Text style={styles.mealMeta}>Linked recipe</Text>
                    ) : (
                      <Text style={styles.mealMeta}>Custom entry</Text>
                    )}
                  </View>
                  <Pressable onPress={() => removeMeal(m.id)} style={styles.ghostBtn}>
                    <Text style={styles.ghostBtnText}>Remove</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <Pressable style={styles.fab} onPress={() => setPickerOpen(true)}>
          <Text style={styles.fabText}>Add meal for this day</Text>
        </Pressable>

        <Modal visible={pickerOpen} animationType="slide" transparent>
          <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add meal</Text>
              <Text style={{ color: theme.text, marginBottom: 6 }}>Pick a recipe</Text>
              <ScrollView keyboardShouldPersistTaps="handled">
                {recipes.map((r) => (
                  <Pressable key={r.id} style={styles.recipeRow} onPress={() => addRecipeMeal(r.id)}>
                    <Text style={styles.recipeRowText}>{r.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={{ color: theme.text, marginTop: 12 }}>Or type a quick note</Text>
              <NoteField onSubmit={addNoteMeal} theme={theme} styles={styles} />
              <View style={styles.modalActions}>
                <Pressable onPress={() => setPickerOpen(false)} style={styles.linkBtn}>
                  <Text style={styles.linkBtnText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  )
}

function NoteField({ onSubmit, theme, styles }) {
  const [value, setValue] = useState('')
  return (
    <>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. Pizza night"
        placeholderTextColor={theme.iconColour}
        style={styles.input}
        onSubmitEditing={() => {
          onSubmit(value)
          setValue('')
        }}
      />
      <Pressable
        onPress={() => {
          onSubmit(value)
          setValue('')
        }}
        style={[styles.fab, { marginHorizontal: 0 }]}
      >
        <Text style={styles.fabText}>Add note</Text>
      </Pressable>
    </>
  )
}
