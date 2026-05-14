import React from 'react'
import { Tabs } from 'expo-router'
import { useColorScheme } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../constants/Colors'

function tabIcon(name, focused, color, focusedColor) {
  const c = focused ? focusedColor : color
  const map = {
    planscreen: focused ? 'calendar' : 'calendar-outline',
    recipelistscreen: focused ? 'book' : 'book-outline',
    shoppinglistscreen: focused ? 'cart' : 'cart-outline',
  }
  return <Ionicons name={map[name] || 'ellipse'} size={22} color={c} />
}

export default function TabsLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const theme = Colors[scheme]

  return (
    <Tabs
      initialRouteName="planscreen"
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: theme.navBackground },
        headerTintColor: theme.title,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: theme.navBackground,
          borderTopColor: scheme === 'dark' ? '#2f2b3d' : '#d0ceda',
        },
        tabBarActiveTintColor: theme.iconColourFocused,
        tabBarInactiveTintColor: theme.iconColour,
        tabBarIcon: ({ focused, color }) =>
          tabIcon(route.name, focused, color, theme.iconColourFocused),
      })}
    >
      <Tabs.Screen
        name="planscreen"
        options={{ title: 'Plan', tabBarLabel: 'Plan' }}
      />
      <Tabs.Screen
        name="recipelistscreen"
        options={{ title: 'Recipes', tabBarLabel: 'Recipes' }}
      />
      <Tabs.Screen
        name="shoppinglistscreen"
        options={{ title: 'Shopping', tabBarLabel: 'Shopping' }}
      />
    </Tabs>
  )
}
