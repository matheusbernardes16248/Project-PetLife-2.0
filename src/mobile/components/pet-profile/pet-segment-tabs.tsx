import { Pressable, StyleSheet, Text, View } from 'react-native';

type SegmentItem<T extends string> = Readonly<{
  key: T;
  label: string;
}>;

type PetSegmentTabsProps<T extends string> = Readonly<{
  items: SegmentItem<T>[];
  activeKey: T;
  onChange: (key: T) => void;
}>;

export function PetSegmentTabs<T extends string>({
  items,
  activeKey,
  onChange,
}: PetSegmentTabsProps<T>) {
  return (
    <View style={styles.segmentBar}>
      {items.map(({ key, label }) => (
        <Pressable
          key={key}
          style={[styles.segmentBtn, activeKey === key && styles.segmentBtnActive]}
          onPress={() => onChange(key)}
        >
          <Text
            style={[
              styles.segmentText,
              activeKey === key && styles.segmentTextActive,
            ]}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  segmentBar: {
    flexDirection: 'row',
    backgroundColor: '#e5e7eb',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  segmentBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  segmentTextActive: {
    color: '#111',
  },
});
