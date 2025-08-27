import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NotAuthorizedScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Not Authorized</Text>
      <Text>You are signed in but do not have admin permissions.</Text>
      <Text>Please contact your administrator to grant access.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
});
