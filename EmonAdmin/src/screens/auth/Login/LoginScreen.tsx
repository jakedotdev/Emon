import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import LoginForm from './components/LoginForm';
import { useAuth } from '../../../context/AuthContext';
import AuthManager from './managers/AuthManager';

export default function LoginScreen() {
  const { signIn, error } = useAuth();
  const manager = AuthManager({ signIn });
  const navigation = useNavigation();

  return (
    <LinearGradient colors={["#1E3A8A", "#87CEEB"]} locations={[0, 0.85]} style={styles.gradient}>
      <View style={styles.container}>
        <View style={styles.header}> 
          <View style={styles.logoCircle}>
            <Image source={require('../../../assets/admin-logo.png')} style={styles.logoImage} resizeMode="contain" />
          </View>
          <Text style={styles.appName}>EMON Admin</Text>
          <Text style={styles.subtitle}>Administrative Console</Text>
        </View>
        <View style={styles.card}>
          <LoginForm onSubmit={manager.handleSignIn} serverError={error} />
          <TouchableOpacity onPress={() => navigation.navigate('Signup' as never)} style={styles.linkWrap}>
            <Text style={styles.link}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 12 },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  logoImage: { width: 72, height: 72 },
  appName: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#E5E7EB', fontSize: 14, marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  linkWrap: { marginTop: 12, alignItems: 'center' },
  link: { color: '#2563EB', fontWeight: '600' },
});

