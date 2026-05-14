import { useColorScheme } from 'react-native'
import { Colors } from '../constants/Colors'

export function useAppTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  return { scheme, theme: Colors[scheme], primary: Colors.primary, warning: Colors.warning }
}
