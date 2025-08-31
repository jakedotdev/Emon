import React, { useRef, useState } from 'react';
import { View, StyleSheet, Text, Image, TouchableOpacity, Modal, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import SignupForm, { SignupFormHandle } from './components/SignupForm';
import { useAuth } from '../../../context/AuthContext';
import SignupManager from './managers/SignupManager';
import { useNavigation } from '@react-navigation/native';
import PrivacyPolicyScreen from '../../settings/support/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../../settings/support/TermsOfServiceScreen';

export default function SignupScreen() {
  const { signUp, error } = useAuth();
  const manager = SignupManager({ signUp });
  const navigation = useNavigation();
  const formRef = useRef<SignupFormHandle>(null);

  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [modalAcceptPrivacy, setModalAcceptPrivacy] = useState(false);
  const [modalAcceptTerms, setModalAcceptTerms] = useState(false);

  return (
    <LinearGradient colors={["#1E3A8A", "#87CEEB"]} locations={[0, 0.85]} style={styles.gradient}>
      <View style={styles.container}>
        <View style={{ flex: 1 }}>
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Image source={require('../../../assets/admin-logo.png')} style={styles.logoImage} resizeMode="contain" />
            </View>
            <Text style={styles.appName}>EMON Admin</Text>
            <Text style={styles.subtitle}>Manage users and devices at your convenience</Text>
          </View>
          <View style={styles.card}>
            <SignupForm
              ref={formRef}
              onSubmit={manager.handleSignUp}
              serverError={error}
              onOpenPrivacy={() => {
                setModalAcceptPrivacy(!!formRef.current?.acceptPrivacy);
                setShowPrivacy(true);
              }}
              onOpenTerms={() => {
                setModalAcceptTerms(!!formRef.current?.acceptTerms);
                setShowTerms(true);
              }}
            />
          </View>
        </View>
        <View style={styles.footerContainer}>
          <View style={styles.footerDivider} />
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => formRef.current?.submit()}
            >
              <Text style={styles.primaryButtonText}>Sign Up</Text>
            </TouchableOpacity>
            <View style={styles.loginRow}>
              <Text>Already have an account? </Text>
              <Text onPress={() => navigation.navigate('Login' as never)} style={styles.linkBold}>Login</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Privacy Policy Modal */}
      <Modal visible={showPrivacy} animationType="slide" onRequestClose={() => setShowPrivacy(false)}>
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
          <View style={{ flex: 1 }}>
            {/* Use the internal ScrollView of PolicyScreen to avoid nested scrolling */}
            <PrivacyPolicyScreen />
          </View>
          {/* Acceptance Row (not scrollable) */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.modalAcceptRow}
            onPress={() => {
              const next = !modalAcceptPrivacy;
              setModalAcceptPrivacy(next);
              formRef.current?.setAcceptPrivacy?.(next);
            }}
          >
            <View style={[styles.modalCheckbox, modalAcceptPrivacy ? styles.modalCheckboxChecked : null]}>
              {modalAcceptPrivacy ? <Text style={styles.modalCheckboxMark}>✓</Text> : null}
            </View>
            <Text style={styles.modalAcceptText}>I have read and accept the Privacy Policy</Text>
          </TouchableOpacity>
          <View style={styles.modalBottomBar}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowPrivacy(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Terms of Service Modal */}
      <Modal visible={showTerms} animationType="slide" onRequestClose={() => setShowTerms(false)}>
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
          <View style={{ flex: 1 }}>
            {/* Use the internal ScrollView of PolicyScreen to avoid nested scrolling */}
            <TermsOfServiceScreen />
          </View>
          {/* Acceptance Row (not scrollable) */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.modalAcceptRow}
            onPress={() => {
              const next = !modalAcceptTerms;
              setModalAcceptTerms(next);
              formRef.current?.setAcceptTerms?.(next);
            }}
          >
            <View style={[styles.modalCheckbox, modalAcceptTerms ? styles.modalCheckboxChecked : null]}>
              {modalAcceptTerms ? <Text style={styles.modalCheckboxMark}>✓</Text> : null}
            </View>
            <Text style={styles.modalAcceptText}>I have read and accept the Terms of Service</Text>
          </TouchableOpacity>
          <View style={styles.modalBottomBar}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowTerms(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, padding: 20, justifyContent: 'space-between' },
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
  footerContainer: { paddingTop: 6 },
  footerDivider: { height: 1, backgroundColor: '#E5E7EB', marginTop: 8, marginBottom: 8 },
  footer: { gap: 6 },
  acceptRow: { flexDirection: 'row', alignItems: 'center' },
  acceptText: { color: '#111827' },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: '#9CA3AF', marginRight: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  checkboxChecked: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  checkboxMark: { color: '#fff', fontSize: 14, lineHeight: 14, fontWeight: '700' },
  primaryButton: { marginTop: 2, backgroundColor: '#2563EB', borderRadius: 8, alignItems: 'center', paddingVertical: 12 },
  primaryButtonDisabled: { backgroundColor: '#93C5FD' },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 6 },
  link: { color: '#2563EB' },
  linkBold: { color: '#2563EB', fontWeight: '700' },
  modalWrap: { flex: 1, padding: 20, backgroundColor: '#fff' },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  modalText: { fontSize: 14, color: '#1F2937', lineHeight: 20 },
  modalClose: { marginTop: 16, backgroundColor: '#2563EB', borderRadius: 8, alignItems: 'center', paddingVertical: 14 },
  modalCloseText: { color: '#fff', fontWeight: '700' },
  modalAcceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  modalAcceptText: { marginLeft: 10, color: '#111827' },
  modalCheckbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  modalCheckboxChecked: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  modalCheckboxMark: { color: '#fff', fontWeight: '800', fontSize: 12, lineHeight: 12 },
  modalBottomBar: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
});

