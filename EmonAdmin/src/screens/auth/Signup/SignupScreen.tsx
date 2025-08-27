import React from 'react';
import { View, StyleSheet } from 'react-native';
import SignupForm from './components/SignupForm';
import { useAuth } from '../../../context/AuthContext';
import SignupManager from './managers/SignupManager';

export default function SignupScreen() {
  const { signUp, error } = useAuth();
  const manager = SignupManager({ signUp });

  return (
    <View style={styles.container}>
      <SignupForm onSubmit={manager.handleSignUp} serverError={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
});
