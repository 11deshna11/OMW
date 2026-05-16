import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';

export default function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* ── LOGO ── */}
        <View style={styles.logoArea}>
          <View style={styles.logoRing}>
            <Text style={styles.logoText}>OMW</Text>
          </View>
          <Text style={styles.tagline}>The city is alive.</Text>
        </View>

        {/* ── MODE TOGGLE ── */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
            onPress={() => setMode('login')}
          >
            <Text style={[styles.modeBtnText, mode === 'login' && styles.modeBtnTextActive]}>
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'signup' && styles.modeBtnActive]}
            onPress={() => setMode('signup')}
          >
            <Text style={[styles.modeBtnText, mode === 'signup' && styles.modeBtnTextActive]}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── FORM ── */}
        <View style={styles.form}>

          {/* Name field — only on signup */}
          {mode === 'signup' && (
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>YOUR NAME</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Deshna"
                placeholderTextColor="rgba(255,255,255,0.2)"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>EMAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="········"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* ── CTA BUTTON ── */}
          <TouchableOpacity style={styles.ctaBtn} onPress={onLogin}>
            <Text style={styles.ctaBtnText}>
              {mode === 'login' ? 'Enter the City →' : 'Create My Account →'}
            </Text>
          </TouchableOpacity>

          {/* ── DIVIDER ── */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* ── SOCIAL LOGIN ── */}
          <TouchableOpacity style={styles.socialBtn}>
            <Text style={styles.socialBtnText}>🍎  Continue with Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.socialBtn, { marginTop: 10 }]}>
            <Text style={styles.socialBtnText}>🌐  Continue with Google</Text>
          </TouchableOpacity>

        </View>

        {/* ── FOOTER ── */}
        <Text style={styles.footer}>
          By continuing you agree to OMW's Terms & Privacy Policy
        </Text>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090B12' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },

  // logo
  logoArea: { alignItems: 'center', paddingTop: 80, marginBottom: 40 },
  logoRing: {
    width: 80, height: 80, borderRadius: 28,
    borderWidth: 1.5, borderColor: 'rgba(59,130,246,0.4)',
    backgroundColor: 'rgba(59,130,246,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 20,
  },
  logoText: { fontSize: 22, fontWeight: '800', color: 'white', letterSpacing: -1 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.3)', letterSpacing: 2 },

  // toggle
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    padding: 4, marginBottom: 32,
  },
  modeBtn: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 11 },
  modeBtnActive: { backgroundColor: '#3B82F6' },
  modeBtnText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.35)' },
  modeBtnTextActive: { color: 'white' },

  // form
  form: { gap: 14 },
  fieldWrap: { gap: 7 },
  fieldLabel: {
    fontSize: 9, fontWeight: '600',
    color: 'rgba(255,255,255,0.28)',
    letterSpacing: 2, textTransform: 'uppercase',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, padding: 15,
    fontSize: 15, color: 'white', fontWeight: '500',
  },

  // cta
  ctaBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 14, padding: 17,
    alignItems: 'center', marginTop: 6,
    shadowColor: '#3B82F6', shadowOpacity: 0.45, shadowRadius: 20,
  },
  ctaBtnText: { fontSize: 16, fontWeight: '700', color: 'white', letterSpacing: -0.3 },

  // divider
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.07)' },
  dividerText: { fontSize: 12, color: 'rgba(255,255,255,0.25)' },

  // social
  socialBtn: {
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 14, padding: 15,
    alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)',
  },
  socialBtnText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },

  // footer
  footer: { textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.15)', marginTop: 32, lineHeight: 18 },
});