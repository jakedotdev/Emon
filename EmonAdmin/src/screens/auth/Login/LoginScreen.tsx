import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LoginForm from './components/LoginForm';
import { useAuth } from '../../../context/AuthContext';
import AuthManager from './managers/AuthManager';

export default function LoginScreen() {
  const { signIn, error } = useAuth();
  const manager = AuthManager({ signIn });
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <LoginForm onSubmit={manager.handleSignIn} serverError={error} />
      <TouchableOpacity onPress={() => navigation.navigate('Signup' as never)} style={styles.linkWrap}>
        <Text style={styles.link}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  linkWrap: { marginTop: 12, alignItems: 'center' },
  link: { color: '#2563EB', fontWeight: '600' },
});
