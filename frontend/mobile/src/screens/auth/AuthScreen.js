import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Button, SegmentedControl, TextField } from '../../components/ui';
import { colors, spacing, typography } from '../../theme';

const emptyRegister = {
  name: '',
  lastName: '',
  email: '',
  rut: '',
  phone: '',
  address: '',
  password: ''
};

export default function AuthScreen() {
  const { apiBaseUrl, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [serverUrl, setServerUrl] = useState(apiBaseUrl);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [submitting, setSubmitting] = useState(false);

  const updateRegister = (field, value) => {
    setRegisterForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async () => {
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login({ email, password, serverUrl });
      } else {
        await register({ ...registerForm, serverUrl });
      }
    } catch (error) {
      Alert.alert('No se pudo continuar', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <View style={styles.brandBlock}>
            <View style={styles.mark}><Text style={styles.markText}>PI</Text></View>
            <Text style={styles.title}>Portal Inmobiliario</Text>
            <Text style={styles.subtitle}>Encuentra, consulta y gestiona propiedades desde tu telefono.</Text>
          </View>

          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'login', label: 'Ingresar' },
              { value: 'register', label: 'Crear cuenta' }
            ]}
          />

          <View style={styles.form}>
            <View style={styles.serverBlock}>
              <TextField
                label="Servidor API"
                value={serverUrl}
                onChangeText={setServerUrl}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                selectTextOnFocus
              />
            </View>

            {mode === 'login' ? (
              <>
                <TextField
                  label="Correo electronico"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  placeholder="cliente@portal.cl"
                />
                <TextField
                  label="Contrasena"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  placeholder="Portal1234"
                />
              </>
            ) : (
              <>
                <View style={styles.row}>
                  <TextField style={styles.flex} label="Nombre" value={registerForm.name} onChangeText={(value) => updateRegister('name', value)} />
                  <TextField style={styles.flex} label="Apellido" value={registerForm.lastName} onChangeText={(value) => updateRegister('lastName', value)} />
                </View>
                <TextField label="Correo electronico" value={registerForm.email} onChangeText={(value) => updateRegister('email', value)} autoCapitalize="none" keyboardType="email-address" />
                <TextField label="RUT" value={registerForm.rut} onChangeText={(value) => updateRegister('rut', value)} autoCapitalize="characters" placeholder="123456785" />
                <TextField label="Telefono" value={registerForm.phone} onChangeText={(value) => updateRegister('phone', value)} keyboardType="phone-pad" />
                <TextField label="Direccion" value={registerForm.address} onChangeText={(value) => updateRegister('address', value)} />
                <TextField label="Contrasena" value={registerForm.password} onChangeText={(value) => updateRegister('password', value)} secureTextEntry autoComplete="new-password" />
              </>
            )}

            <Button
              title={submitting ? 'Procesando...' : mode === 'login' ? 'Iniciar sesion' : 'Crear cuenta cliente'}
              icon={mode === 'login' ? 'log-in-outline' : 'person-add-outline'}
              disabled={submitting}
              onPress={submit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.canvas },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl },
  brandBlock: { alignItems: 'flex-start', marginBottom: spacing.lg },
  mark: { width: 52, height: 52, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand, marginBottom: spacing.md },
  markText: { color: colors.surface, fontSize: 20, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 30, fontWeight: '900', letterSpacing: 0 },
  subtitle: { color: colors.muted, fontSize: typography.body, lineHeight: 21, marginTop: spacing.sm, maxWidth: 330 },
  form: { gap: 14, marginTop: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.sm },
  serverBlock: {
    borderWidth: 1,
    borderColor: '#bed5e1',
    borderRadius: 6,
    padding: spacing.sm,
    backgroundColor: colors.softBlue
  }
});
