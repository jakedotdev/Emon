import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from '../styles/styles';
import { validateEmail, validateRequired } from '../../shared/utils/validators';

export type SignupFormProps = {
  onSubmit: (email: string, password: string, displayName?: string) => Promise<void>;
  serverError?: string | null;
};

export default function SignupForm({ onSubmit, serverError }: SignupFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const nameErr = validateRequired(displayName, 'Name');
    const emailErr = validateEmail(email);
    const passErr = validateRequired(password, 'Password');
    const confirmErr = password !== confirm ? 'Passwords do not match' : null;
    if (nameErr || emailErr || passErr || confirmErr) {
      setError(nameErr || emailErr || passErr || confirmErr);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      await onSubmit(email.trim(), password, displayName.trim());
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <Text style={styles.title}>Create Admin Account</Text>
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={displayName}
        onChangeText={setDisplayName}
      />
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
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
      </TouchableOpacity>
    </View>
  );
}
