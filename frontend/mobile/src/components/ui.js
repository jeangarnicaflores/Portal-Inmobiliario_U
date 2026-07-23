import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { colors, spacing, typography } from '../theme';

const fallbackPropertyImage = require('../../assets/property-placeholder.png');

export const money = (value) => {
  if (!value) return 'Precio a consultar';
  return `$${Number(value).toLocaleString('es-CL')}`;
};

const firstImageUrl = (images) => {
  if (!images) return null;
  if (/^https?:\/\//i.test(images)) return images;
  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) && /^https?:\/\//i.test(parsed[0]) ? parsed[0] : null;
  } catch (error) {
    return null;
  }
};

export const propertyImageSource = (images) => {
  const imageUrl = firstImageUrl(images);
  return imageUrl ? { uri: imageUrl } : fallbackPropertyImage;
};

export function LoadingScreen() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.brand} />
      <Text style={styles.loadingText}>Cargando...</Text>
    </View>
  );
}

export function EmptyState({ icon = 'home-outline', title, message }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={34} color={colors.muted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyText}>{message}</Text> : null}
    </View>
  );
}

export function AppHeader({ eyebrow, title, action }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

export function Button({ title, onPress, icon, variant = 'primary', disabled, compact }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={(event) => {
        event.stopPropagation?.();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        compact && styles.buttonCompact,
        (pressed || disabled) && styles.buttonPressed
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={variant === 'ghost' ? colors.ink : colors.surface} /> : null}
      <Text style={[styles.buttonText, variant === 'ghost' && styles.buttonTextGhost]}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, active, danger }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, active && styles.iconButtonActive, pressed && styles.buttonPressed]}
    >
      <Ionicons name={icon} size={21} color={danger ? colors.danger : active ? colors.brand : colors.ink} />
    </Pressable>
  );
}

export function TextField({ label, multiline, style, ...props }) {
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#8b938f"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.textarea]}
        {...props}
      />
    </View>
  );
}

export function SegmentedControl({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PropertyCard({ property, onPress, rightAction }) {
  return (
    <Pressable style={({ pressed }) => [styles.propertyCard, pressed && styles.cardPressed]} onPress={onPress}>
      <Image source={propertyImageSource(property.images)} style={styles.propertyImage} />
      <View style={styles.propertyBody}>
        <View style={styles.propertyMetaRow}>
          <Text style={styles.pill}>{property.operationType === 'rental' ? 'Arriendo' : 'Venta'}</Text>
          <Text style={styles.propertyType}>{property.type?.name || 'Propiedad'}</Text>
          {rightAction}
        </View>
        <Text numberOfLines={2} style={styles.propertyTitle}>{property.title}</Text>
        <Text numberOfLines={1} style={styles.location}>{[property.county, property.city].filter(Boolean).join(', ')}</Text>
        <Text style={styles.price}>{money(property.price_clp)}</Text>
      </View>
    </Pressable>
  );
}

export function BottomNavigation({ items, active, onChange }) {
  return (
    <View style={styles.bottomNav}>
      {items.map((item) => {
        const selected = item.key === active;
        return (
          <Pressable key={item.key} onPress={() => onChange(item.key)} style={styles.navItem}>
            <Ionicons name={selected ? item.icon : item.iconOutline} size={22} color={selected ? colors.brand : colors.muted} />
            <Text numberOfLines={1} style={[styles.navLabel, selected && styles.navLabelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas },
  loadingText: { marginTop: spacing.sm, color: colors.muted, fontSize: typography.body },
  empty: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: 42 },
  emptyTitle: { color: colors.ink, fontSize: 18, fontWeight: '700', marginTop: spacing.sm, textAlign: 'center' },
  emptyText: { color: colors.muted, fontSize: typography.body, lineHeight: 21, marginTop: spacing.xs, textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerCopy: { flex: 1, paddingRight: spacing.sm },
  eyebrow: { color: colors.brand, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  headerTitle: { color: colors.ink, fontSize: typography.title, fontWeight: '800', letterSpacing: 0 },
  button: { minHeight: 46, borderRadius: 6, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.brand },
  button_primary: { backgroundColor: colors.brand },
  button_secondary: { backgroundColor: colors.green },
  button_danger: { backgroundColor: colors.danger },
  button_ghost: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  buttonCompact: { minHeight: 38, paddingHorizontal: 12 },
  buttonPressed: { opacity: 0.62 },
  buttonText: { color: colors.surface, fontSize: 15, fontWeight: '700' },
  buttonTextGhost: { color: colors.ink },
  iconButton: { width: 42, height: 42, borderRadius: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  iconButtonActive: { borderColor: colors.brand, backgroundColor: colors.softRed },
  field: { gap: 6 },
  label: { color: colors.ink, fontSize: typography.small, fontWeight: '700' },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.line, borderRadius: 6, paddingHorizontal: 12, backgroundColor: colors.surface, color: colors.ink, fontSize: typography.body },
  textarea: { minHeight: 96, paddingTop: 12 },
  segmented: { flexDirection: 'row', padding: 3, backgroundColor: '#e8e9e6', borderRadius: 6 },
  segment: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 4, paddingHorizontal: spacing.sm },
  segmentSelected: { backgroundColor: colors.surface },
  segmentText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  segmentTextSelected: { color: colors.ink, fontWeight: '800' },
  propertyCard: { overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 6, marginHorizontal: spacing.md, marginBottom: 12 },
  cardPressed: { opacity: 0.76 },
  propertyImage: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#e5e7e4' },
  propertyBody: { padding: 14 },
  propertyMetaRow: { minHeight: 26, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pill: { overflow: 'hidden', color: colors.brandDark, backgroundColor: colors.softRed, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, fontSize: 12, fontWeight: '800' },
  propertyType: { flex: 1, color: colors.muted, fontSize: typography.small },
  propertyTitle: { color: colors.ink, fontSize: 18, lineHeight: 23, fontWeight: '800', marginTop: spacing.sm },
  location: { color: colors.muted, fontSize: 14, marginTop: spacing.xs },
  price: { color: colors.green, fontSize: 19, fontWeight: '800', marginTop: spacing.sm },
  bottomNav: { minHeight: 68, flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface, paddingBottom: 4 },
  navItem: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 2 },
  navLabel: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  navLabelActive: { color: colors.brand, fontWeight: '800' }
});
