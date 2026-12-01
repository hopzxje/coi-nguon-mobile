import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Person } from '@/data/types';
import { colors } from './theme';

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <Text style={[styles.eyebrow, light && { color: '#C9D9CB' }]}>{children}</Text>;
}

export function Avatar({ person, size = 46 }: { person?: Person; size?: number }) {
  const initials = person?.name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase() || '?';
  return (
    <View style={[styles.avatar, {
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: person?.inClan === false ? colors.goldLight : colors.mint,
    }]}>
      {person?.photoUri ? <Image source={{ uri: person.photoUri }} style={{ width: size, height: size, borderRadius: size / 2 }} /> : <Text style={{ color: person?.inClan === false ? colors.gold : colors.forest, fontSize: size * .3, fontWeight: '700' }}>{initials}</Text>}
    </View>
  );
}

export function ActionButton({ label, onPress, icon, subtle = false }: {
  label: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap; subtle?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, subtle && styles.buttonSubtle, pressed && { opacity: .82 }]}>
      {icon && <Ionicons name={icon} size={18} color={subtle ? colors.forest : colors.white} />}
      <Text style={[styles.buttonText, subtle && { color: colors.forest }]}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <View style={styles.sectionHead}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action && onAction && <Pressable accessibilityRole="button" onPress={onAction}><Text style={styles.sectionAction}>{action}  →</Text></Pressable>}
  </View>;
}

export function EmptyState({ icon, title, description }: { icon: keyof typeof Ionicons.glyphMap; title: string; description: string }) {
  return <View style={styles.empty}>
    <View style={styles.emptyIcon}><Ionicons name={icon} size={24} color={colors.leaf} /></View>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyDescription}>{description}</Text>
  </View>;
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  button: { minHeight: 50, paddingHorizontal: 18, borderRadius: 15, backgroundColor: colors.forest, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  buttonSubtle: { backgroundColor: colors.mint },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { fontSize: 21, fontWeight: '800', color: colors.ink, letterSpacing: -.4 },
  sectionAction: { color: colors.leaf, fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 26, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 18 },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { color: colors.ink, fontSize: 16, fontWeight: '700', marginBottom: 5 },
  emptyDescription: { color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
