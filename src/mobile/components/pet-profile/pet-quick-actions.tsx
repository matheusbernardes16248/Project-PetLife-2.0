import { Colors } from '@/constants/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type PetQuickActionItem = Readonly<{
  id: string;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  badgeCount?: number;
  badgeColor?: 'blue' | 'pink' | 'orange';
}>;

type PetQuickActionsProps = Readonly<{
  items: PetQuickActionItem[];
}>;

export function PetQuickActions({ items }: PetQuickActionsProps) {
  return (
    <View style={styles.quickRow}>
      {items.map((item) => {
        let badgeStyle = styles.quickBadgeBlue;
        if (item.badgeColor === 'pink') {
          badgeStyle = styles.quickBadgePink;
        } else if (item.badgeColor === 'orange') {
          badgeStyle = styles.quickBadgeOrange;
        }

        return (
          <Pressable key={item.id} style={styles.quickCard} onPress={item.onPress}>
            <View style={styles.quickIconWrap}>{item.icon}</View>
            <Text style={styles.quickLabel}>{item.label}</Text>
            {typeof item.badgeCount === 'number' ? (
              <View style={[styles.quickBadge, badgeStyle]}>
                <Text style={styles.quickBadgeText}>{item.badgeCount}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 4,
    marginBottom: 20,
  },
  quickCard: {
    flexGrow: 1,
    flexBasis: '28%',
    maxWidth: '31%',
    minWidth: 0,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  quickIconWrap: {
    marginBottom: 6,
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  quickBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  quickBadgeBlue: {
    backgroundColor: Colors.blueMedium,
  },
  quickBadgePink: {
    backgroundColor: Colors.pinkMedium,
  },
  quickBadgeOrange: {
    backgroundColor: '#fb923c',
  },
  quickBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});
