import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { portalApi } from '../../api/client';
import { AppHeader, Button, TextField } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';

export default function ProfileScreen() {
  const { session, apiBaseUrl, logout, setApiBaseUrl } = useAuth();
  const [serverUrl, setServerUrl] = useState(apiBaseUrl);
  const [reason, setReason] = useState('');

  const saveServer = async () => {
    try {
      await setApiBaseUrl(serverUrl);
      Alert.alert('Servidor actualizado');
    } catch (error) {
      Alert.alert('URL no válida', error.message);
    }
  };

  const deactivate = () => {
    Alert.alert(
      'Desactivar mi cuenta',
      'Se cerrara tu sesion y no podras volver a ingresar hasta que administracion reactive la cuenta.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desactivar',
          style: 'destructive',
          onPress: async () => {
            try {
              await portalApi.users.deactivateMe(apiBaseUrl, session.token, reason.trim());
              await logout();
            } catch (error) {
              Alert.alert('No se pudo desactivar la cuenta', error.message);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow={session.role === 'Agent' ? 'Agente' : 'Cliente'} title="Mi cuenta" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{session.user.name?.[0]}{session.user.lastName?.[0]}</Text>
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.name}>{session.user.name} {session.user.lastName}</Text>
            <Text style={styles.email}>{session.user.email}</Text>
            <Text style={styles.role}>{session.role}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conexion</Text>
          <TextField label="Servidor API" value={serverUrl} onChangeText={setServerUrl} autoCapitalize="none" autoCorrect={false} />
          <Button title="Guardar servidor" icon="server-outline" variant="ghost" onPress={saveServer} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sesion</Text>
          <Button title="Cerrar sesion" icon="log-out-outline" variant="ghost" onPress={logout} />
        </View>

        <View style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>Desregistro</Text>
          <TextField label="Motivo opcional" multiline value={reason} onChangeText={setReason} />
          <Button title="Desactivar mi cuenta" icon="person-remove-outline" variant="danger" onPress={deactivate} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  avatar: { width: 62, height: 62, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  avatarText: { color: colors.surface, fontSize: 20, fontWeight: '900' },
  profileCopy: { flex: 1 },
  name: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  email: { color: colors.muted, fontSize: 14, marginTop: 3 },
  role: { color: colors.brand, fontSize: 12, fontWeight: '800', marginTop: 5 },
  section: { gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 6, padding: spacing.md },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  dangerSection: { gap: 12, backgroundColor: colors.softRed, borderWidth: 1, borderColor: '#e8c4bd', borderRadius: 6, padding: spacing.md },
  dangerTitle: { color: colors.danger, fontSize: 17, fontWeight: '800' }
});
