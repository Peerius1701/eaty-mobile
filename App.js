import TabNavigator from "./src/navigation/TabNavigator";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
console.log(createBottomTabNavigator);
export default function App() {
  return <TabNavigator />;
}