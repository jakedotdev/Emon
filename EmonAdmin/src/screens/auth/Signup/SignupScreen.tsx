import React from 'react';
import { View, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import SignupForm from './components/SignupForm';
import { useAuth } from '../../../context/AuthContext';
import SignupManager from './managers/SignupManager';

export default function SignupScreen() {
  const { signUp, error } = useAuth();
  const manager = SignupManager({ signUp });

  return (
    <LinearGradient colors={["#1E3A8A", "#1D4ED8"]} style={styles.gradient}>
      <View style={styles.container}>
        <SignupForm onSubmit={manager.handleSignUp} serverError={error} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, padding: 16, justifyContent: 'center' },
});
