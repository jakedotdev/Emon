import React, { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, Pressable, ScrollView, Dimensions } from 'react-native';
import { styles } from '../styles/styles';
import { validateEmail, validateRequired } from '../../shared/utils/validators';
import Config from 'react-native-config';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TimezonePicker from './TimezonePicker';

export type SignupFormProps = {
  onSubmit: (
    email: string,
    password: string,
    displayName?: string,
    firstName?: string,
    lastName?: string,
    preferredTimezone?: string
  ) => Promise<void>;
  serverError?: string | null;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
};

export type SignupFormHandle = {
  submit: () => void;
  setAcceptPrivacy: (v: boolean) => void;
  setAcceptTerms: (v: boolean) => void;
  acceptPrivacy: boolean;
  acceptTerms: boolean;
};

const SignupForm = forwardRef<SignupFormHandle, SignupFormProps>(({ onSubmit, serverError, onOpenPrivacy, onOpenTerms }, ref) => {
  const [displayName, setDisplayName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [preferredTimezone, setPreferredTimezone] = useState('UTC');
  const [superCode, setSuperCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const strength = useMemo(() => assessPasswordStrength(password), [password]);

  const handleSubmit = async () => {
    const nameErr = validateRequired(displayName, 'Name');
    const firstErr = validateRequired(firstName, 'First Name');
    const lastErr = validateRequired(lastName, 'Last Name');
    const emailErr = validateEmail(email);
    const passErr = validateRequired(password, 'Password');
    const confirmErr = password !== confirm ? 'Passwords do not match' : null;
    const tzErr = validateRequired(preferredTimezone, 'Preferred Timezone');
    const expectedCode = Config?.SUPER_ADMIN_CODE ?? '';
    const codeErr = expectedCode ? (superCode.trim() !== expectedCode ? 'Invalid super admin code' : null) : null;
    const acceptanceErr = !acceptPrivacy || !acceptTerms ? 'Please accept the Privacy Policy and Terms of Service' : null;
    if (nameErr || firstErr || lastErr || emailErr || passErr || confirmErr || tzErr || codeErr || acceptanceErr) {
      setError(nameErr || firstErr || lastErr || emailErr || passErr || confirmErr || tzErr || codeErr || acceptanceErr);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      await onSubmit(
        email.trim(),
        password,
        displayName.trim(),
        firstName.trim(),
        lastName.trim(),
        preferredTimezone.trim()
      );
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      submit: handleSubmit,
      setAcceptPrivacy: (v: boolean) => setAcceptPrivacy(v),
      setAcceptTerms: (v: boolean) => setAcceptTerms(v),
      acceptPrivacy,
      acceptTerms,
    }),
    [
      email,
      password,
      displayName,
      firstName,
      lastName,
      preferredTimezone,
      confirm,
      superCode,
      loading,
      acceptPrivacy,
      acceptTerms,
    ]
  );

  const maxHeight = Math.min(440, Math.round(Dimensions.get('window').height * 0.5));

  return (
    <View style={{ maxHeight }}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
          <Icon name="account-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Username"
            value={displayName}
            onChangeText={setDisplayName}
            style={{ flex: 1, padding: 0 }}
          />
        </View>
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
          <Icon name="account-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={{ flex: 1, padding: 0 }}
          />
        </View>
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
          <Icon name="account-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Last Name"
            value={lastName}
            onChangeText={setLastName}
            style={{ flex: 1, padding: 0 }}
          />
        </View>
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
          <Icon name="email-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={{ flex: 1, padding: 0 }}
          />
        </View>
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center', paddingRight: 44, position: 'relative' }]}> 
          <Icon name="lock-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            style={{ flex: 1, padding: 0 }}
          />
          <Pressable onPress={() => setShowPassword((v) => !v)} style={{ position: 'absolute', right: 10, top: 10 }}>
            <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#6B7280" />
          </Pressable>
        </View>
        <View style={{ marginTop: 6, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', gap: 6, flex: 1, marginRight: 10 }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <View
                  key={i}
                  style={{ height: 6, flex: 1, borderRadius: 4, backgroundColor: i < strength.score ? strength.color : '#E5E7EB' }}
                />
              ))}
            </View>
            <Text style={{ fontSize: 12, fontWeight: '600', color: strength.color }}>{strength.label}</Text>
          </View>
        </View>
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center', paddingRight: 44, position: 'relative' }]}> 
          <Icon name="lock-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Confirm Password"
            secureTextEntry={!showConfirm}
            value={confirm}
            onChangeText={setConfirm}
            style={{ flex: 1, padding: 0 }}
          />
          <Pressable onPress={() => setShowConfirm((v) => !v)} style={{ position: 'absolute', right: 10, top: 10 }}>
            <Icon name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={22} color="#6B7280" />
          </Pressable>
        </View>
        <TimezonePicker value={preferredTimezone} onChange={setPreferredTimezone} />
        <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}> 
          <Icon name="shield-key-outline" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Super Admin Code"
            secureTextEntry
            value={superCode}
            onChangeText={setSuperCode}
            style={{ flex: 1, padding: 0 }}
          />
        </View>
        <View style={{ marginTop: 8, gap: 10 }}>
          <Pressable onPress={() => setAcceptPrivacy((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[cb.box, acceptPrivacy && cb.boxChecked]}>
              {acceptPrivacy ? <Text style={cb.mark}>✓</Text> : null}
            </View>
            <Text>
              I accept the
              <Text style={linkStyles.link} onPress={onOpenPrivacy}> Privacy Policy</Text>
            </Text>
          </Pressable>
          <Pressable onPress={() => setAcceptTerms((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[cb.box, acceptTerms && cb.boxChecked]}>
              {acceptTerms ? <Text style={cb.mark}>✓</Text> : null}
            </View>
            <Text>
              I accept the
              <Text style={linkStyles.link} onPress={onOpenTerms}> Terms of Service</Text>
            </Text>
          </Pressable>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
        {loading ? (
          <View style={{ marginTop: 8, alignItems: 'center' }}>
            <ActivityIndicator />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
});

function assessPasswordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  const checks = {
    min: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const satisfied = Object.values(checks).filter(Boolean).length;
  let score: 0 | 1 | 2 | 3 | 4 = 0;
  if (satisfied <= 1) score = 0; else if (satisfied === 2) score = 1; else if (satisfied === 3) score = 2; else if (satisfied === 4) score = 3; else score = 4;
  const labelMap: Record<typeof score, string> = { 0: 'Very weak', 1: 'Weak', 2: 'Medium', 3: 'Strong', 4: 'Very strong' };
  const colorMap: Record<typeof score, string> = { 0: '#DC2626', 1: '#F59E0B', 2: '#FBBF24', 3: '#10B981', 4: '#059669' };
  return { score, label: labelMap[score], color: colorMap[score] };
}

export default SignupForm;

const cb = {
  box: { width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: '#9CA3AF', marginRight: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' } as const,
  boxChecked: { backgroundColor: '#2563EB', borderColor: '#2563EB' } as const,
  mark: { color: '#fff', fontSize: 14, lineHeight: 14, fontWeight: '700' } as const,
};

const linkStyles = {
  link: { color: '#2563EB', fontWeight: '600' } as const,
};
