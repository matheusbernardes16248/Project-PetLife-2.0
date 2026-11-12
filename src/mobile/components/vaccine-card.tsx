import { View, Text, StyleSheet, TouchableOpacity, Pressable }   from "react-native";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction, CardFooter } from '@/components/ui/card';
import { ShieldIcon, PencilIcon, TrashIcon, EyeIcon } from '@/components/icons';
import { Spacing, Radius } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';
import { Feather } from "lucide-react-native/icons";

interface VaccineCardProps {
  data: any;
  onDelete: () => void;
  onEdit: () => void;
  onView: () => void; 
  currentUserId: string | number;
  currentUserProfile: string;
}

const formatarData = (dataString?: string) => {
  if (!dataString) return null;
  const partes = dataString.split('-');
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return dataString;
};

export default function VaccineCard({ data, onDelete, onEdit, onView, currentUserId, currentUserProfile}: VaccineCardProps) {
  console.log("O que tem no data do Card?", data);

   const badgeText = data?.veterinario_id ? 'Veterinário' : 'Tutor';

  let canEdit = false;
  if (data?.veterinario_id) {
    canEdit = String(data.veterinario_id) === String(currentUserId);
  } else {
    canEdit = currentUserProfile === 'tutor';
  }

    return (

      
    <Card style={styles.cardMargin}>
        <CardHeader style={styles.headerRow}>
        <View style={styles.headerTexts}>
           <CardTitle>{data?.tipo || data?.nome_vacina || 'Vacina sem nome'}</CardTitle>
           <CardDescription>Aplicada em {formatarData(data?.data_aplicacao) || 'Data não informada'}</CardDescription>
       </View>

           <CardAction>
       <View style={styles.actionsContainer}>
         
             <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>
    
    
    
  </View>
</CardAction>
      </CardHeader>

<CardContent style={{ paddingTop: Spacing.sm }}>
        <View style={styles.nextDoseBox}>
          <View style={styles.nextDoseTexts}>
            <ThemedText style={styles.nextDoseLabel}>Próxima dose</ThemedText>
            <ThemedText style={styles.nextDoseDate}> {formatarData(data?.data_reforco || data?.data_proxima_dose) || 'Não agendada'}</ThemedText>
          </View>
        </View>

         {(data?.observacao || data?.observacoes) && (
      <ThemedText style={{ marginTop: 8, fontSize: 13, color: '#718096' }}>
       <ThemedText style={{ fontWeight: 'bold' }}>Obs: </ThemedText>
        {data?.observacao || data?.observacoes}
       </ThemedText>
           )}
      </CardContent>

      <CardFooter 
  style={{ 
    paddingTop: Spacing.sm, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  }}
>
  <View>
    <CardDescription>1 Dose - Aplicada</CardDescription>
  </View>

   <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          
         {canEdit ? (
            <>
              {/* Botão de Editar */}
              <Pressable 
                onPress={onEdit} 
                hitSlop={15}
                style={{ padding: 8 }} 
              >
                <PencilIcon size={20} color="#3182CE" />
              </Pressable>

              {/* Botão de Excluir */}
              <Pressable 
                onPress={() => {
                  console.log("CLICOU NA LIXEIRA DA VACINA:", data?.id);
                  onDelete();
                }} 
                hitSlop={15}
                style={{ padding: 8 }}
              >
                <TrashIcon size={20} color="#E53E3E" />
              </Pressable>
            </>
          ) : (
            
            <Pressable 
              onPress={onView} 
              hitSlop={15}
              style={{ padding: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }} 
            >
              <EyeIcon size={20} color="#718096" />
            
          </Pressable>
          )}

        </View>
</CardFooter>

     
         

    </Card>
  );
}


const styles = StyleSheet.create({
  cardMargin: {
    marginBottom: Spacing.md, 
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
 headerTexts: {
    gap: 4, 
  },
  iconContainer: {
    backgroundColor: '#EEF2FF', 
    padding: 8,
    borderRadius: 50, 
  },
  nextDoseBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    borderRadius: Radius.md, // Usando a sua variável global de borda
    borderWidth: 1,
    borderColor: '#FDDCBB',
    padding: 12,
    gap: 10,
  },
 nextDoseTexts: {
    flexDirection: 'column',
  },
nextDoseLabel: {
    fontSize: 12,
    color: '#888888',
  },
  nextDoseDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E07B39',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, 
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    width: '100%',
  },
  observationText: {
    marginTop: Spacing.md,
    fontSize: 13,
    color: '#718096',
    paddingHorizontal: 2,
  },
  observationLabel: {
    fontWeight: 'bold', 
  },
  badgeContainer: {
    backgroundColor: '#EEF2FF', 
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12, 
    borderWidth: 1,
    borderColor: '#D4DBF9',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#3B5BDB',
    textTransform: 'capitalize', // Isso faz a primeira letra ficar maiúscula
  },
  viewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#718096',
  },
});