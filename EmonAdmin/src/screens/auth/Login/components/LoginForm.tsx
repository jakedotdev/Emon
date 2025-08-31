import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from '../styles/styles';
import { validateEmail, validateRequired } from '../../shared/utils/validators';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export type LoginFormProps = {
  onSubmit: (email: string, password: string) => Promise<void>;
  serverError?: string | null;
};

export default function LoginForm({ onSubmit, serverError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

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
      <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
        <Icon name="email-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
        <TextInput
          style={{ flex: 1, padding: 0 }}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </View>
      <View style={[styles.input, { flexDirection: 'row', alignItems: 'center', paddingRight: 44, position: 'relative' }]}> 
        <Icon name="lock-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
        <TextInput
          style={{ flex: 1, padding: 0 }}
          placeholder="Password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity
          onPress={() => setShowPassword((v) => !v)}
          style={{ position: 'absolute', right: 12, top: 12 }}
          activeOpacity={0.7}
        >
          <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
      </TouchableOpacity>
    </View>
  );
}
