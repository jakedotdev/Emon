import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from '../styles/styles';
import { validateEmail, validateRequired } from '../../shared/utils/validators';

export type LoginFormProps = {
  onSubmit: (email: string, password: string) => Promise<void>;
  serverError?: string | null;
};

export default function LoginForm({ onSubmit, serverError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const emailErr = validateEmail(email);
    const passErr = validateRequired(password, 'Password');
    if (emailErr || passErr) {
      setError(emailErr || passErr);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      await onSubmit(email.trim(), password);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <Text style={styles.title}>Admin Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
      </TouchableOpacity>
    </View>
  );
}
