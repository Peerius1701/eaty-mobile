import React from 'react'
import { useColorScheme } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Colors } from '../constants/Colors'
import { AppDataProvider } from '../context/AppDataContext'

export default function RootLayout() {
  const colorScheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const theme = Colors[colorScheme]

  return (
    <AppDataProvider>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.navBackground },
          headerTintColor: theme.title,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="recipescreen" options={{ headerShown: false }} />
        <Stack.Screen name="shoppingscreen" options={{ headerShown: false }} />
      </Stack>
    </AppDataProvider>
  )
}
