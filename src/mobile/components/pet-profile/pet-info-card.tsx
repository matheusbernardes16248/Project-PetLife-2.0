import { StyleSheet, Text, View } from 'react-native';

type InfoRow = Readonly<{
  label: string;
  value: string;
  mono?: boolean;
}>;

type PetInfoCardProps = Readonly<{
  title: string;
  rows?: InfoRow[];
  children?: React.ReactNode;
}>;

export function PetInfoCard({ title, rows = [], children }: PetInfoCardProps) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      {rows.map((row) => (
        <View key={`${row.label}-${row.value}`} style={styles.kvRow}>
          <Text style={styles.kvLabel}>{row.label}</Text>
          <Text style={[styles.kvValue, row.mono && styles.kvMono]}>{row.value}</Text>
        </View>
      ))}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
    marginBottom: 14,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  kvLabel: {
    fontSize: 14,
    color: '#6b7280',
    flexShrink: 0,
  },
  kvValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
    textAlign: 'right',
    flex: 1,
  },
  kvMono: {
    fontWeight: '500',
  },
});
