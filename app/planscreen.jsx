import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Link } from 'expo-router';

const PlanScreen = () => {
    return (
    <View style={styles.container}>
      <Text style={styles.title}>Kalender / Essensplan</Text>

      <Link style={styles.link} href="/">Back Home</Link>
    </View>
  );
}

export default PlanScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18
    },
    link: {
      marginVertical: 10,
      borderBottomWidth: 1
    }
})