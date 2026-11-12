import { Image, type ImageSource } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type PatientCardProps = Readonly<{
  name: string;
  species: string;
  breed: string;
  age: string;
  weight: string;
  tutor: string;
  image: ImageSource;
  onPress?: () => void;
}>;

export function PatientCard({
  name,
  species,
  breed,
  age,
  weight,
  tutor,
  image,
  onPress,
}: PatientCardProps) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Abrir paciente ${name}`}
    >
      <Image source={image} style={styles.image} contentFit="cover" />
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.speciesBadge}>
            <Text style={styles.speciesText}>{species}</Text>
          </View>
        </View>
        <View style={styles.details}>
          <Text style={styles.detail}>
            {breed} • {age}
          </Text>
          <Text style={styles.detail}>Peso: {weight}</Text>
          <Text style={styles.tutor}>Tutor: {tutor}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginRight: 16,
  },
  info: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    marginRight: 8,
  },
  speciesBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  speciesText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '600',
  },
  details: {
    gap: 4,
  },
  detail: {
    fontSize: 14,
    color: '#374151',
  },
  tutor: {
    fontSize: 14,
    color: '#6b7280',
  },
});
