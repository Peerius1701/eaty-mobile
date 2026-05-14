import { Stack } from 'expo-router'
import { useColorScheme } from 'react-native'
import { Colors } from '../../constants/Colors'

export default function ShoppingDetailLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const theme = Colors[scheme]

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.navBackground },
        headerTintColor: theme.title,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
        title: 'Shopping list',
      }}
    />
  )
}
