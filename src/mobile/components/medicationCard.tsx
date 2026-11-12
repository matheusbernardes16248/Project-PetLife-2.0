import React from 'react';
import { View, Text, StyleSheet,TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Spacing } from '@/constants/theme'; 
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Pencil as PencilIcon, Trash as TrashIcon } from "lucide-react-native";



export interface Medication {
  id: string;
  medicamento: string;     
  name?: string;           
  dose: string;             
  dosage?: string;          
  frequencia_horas: string | number; 
  frequency?: string;       
  type?: string;
  data_fim?: string | null; 
  endDate?: string;         
  cycleIndex?: number; 
  totalCycles?: number;
  totalDoses?: number; 
  dosesTaken?: number; 
  rawTreatment?: any;  
  canModify?: boolean;
}

interface Props {
  data: Medication;
  onEdit: () => void; 
  onPress: () => void;
  onDelete: () => void;
  canModify?: boolean;
}

export function MedicationCard({ data, onEdit, onPress, onDelete, canModify = true }: Props) {
  
  const isContinuousTreatment = data.endDate === 'Uso contínuo' || data.endDate === 'Uso Contínuo';
   
  
  const getTagColors = (status: string) => {
    if (status === 'Encerrado') return { bg: '#FFEBEE', text: '#C62828' }; 
    return { bg: '#7091F5', text: '#FFFFFF' }; 
  };

  const progressPercent = data.totalDoses 
    ? Math.min(100, Math.round(((data.dosesTaken || 0) / data.totalDoses) * 100)) 
    : 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Card style={styles.cardContainer}>
        
        <CardHeader>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <CardTitle style={[styles.title, { color: Colors.pinkMedium, fontFamily: 'Nunito_800ExtraBold' }]}>
                {data.medicamento || data.name}
              </CardTitle>
              
            </View>
            
            <View style={styles.rightActions}>
              
              
              <View style={{ 
                backgroundColor: '#7091F5', 
                paddingHorizontal: 10, 
                paddingVertical: 4, 
                borderRadius: 16, 
                marginRight: 8 
              }}>
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontFamily: 'Nunito_800ExtraBold' }}>
                  {data.rawTreatment?.prescrito_por === 'Veterinário' ? 'Veterinário' : 'Tutor'}
                </Text>
              </View>

              
              {canModify && (
                <>
                  {/* Lápis em Azul */}
                  <TouchableOpacity onPress={onEdit} hitSlop={15} style={{ marginRight: 16 }}>
                    <PencilIcon size={18} color={Colors.info} />
                  </TouchableOpacity>

                  {/* Lixeira em Vermelho */}
                  <TouchableOpacity onPress={onDelete} hitSlop={15}>
                    <TrashIcon size={18} color={Colors.danger} />
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
          
          <CardDescription style={{ fontFamily: 'Nunito_600SemiBold' }}>
            {data.dose || data.dosage} • a cada {data.frequencia_horas || data.frequency}h
          </CardDescription>
        </CardHeader>

        <CardFooter style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
          
          
          {data.totalCycles && data.totalCycles > 1 ? (
            <Text style={{ fontSize: 14, color: Colors.pinkMedium, fontFamily: 'Nunito_800ExtraBold', marginBottom: -4 }}>
              Ciclo {data.cycleIndex} de {data.totalCycles}
            </Text>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Feather name="clock" size={14} color={Colors.textMuted} />
            
            
            <Text style={{ marginLeft: 6, color: Colors.textMuted, fontFamily: 'Nunito_600SemiBold' }}>
              {data.endDate ? data.endDate.split(' • ') : ''}
            </Text>
            
          </View>

          <View style={{ alignSelf: 'flex-start', backgroundColor: getTagColors(data.type ?? 'Ativo').bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 }}>
            <Text style={{ color: getTagColors(data.type ?? 'Ativo').text, fontSize: 12, fontWeight: 'bold' }}>
              {data.type || 'Ativo'}
            </Text>
          </View>

          
          {!isContinuousTreatment && !!data.totalDoses && (data.dosesTaken || 0) > 0 && (
            <View style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontSize: 12, color: Colors.textMuted, fontFamily: 'Nunito_600SemiBold' }}>Progresso do ciclo</Text>
                <Text style={{ fontSize: 12, color: Colors.pinkMedium, fontFamily: 'Nunito_800ExtraBold' }}>{progressPercent}%</Text>
              </View>
              <View style={{ height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' }}>
                <View style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: Colors.pinkMedium }} />
              </View>
            </View>
          )}
        </CardFooter>

      </Card>
    </TouchableOpacity>
  );
}



const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    marginRight: Spacing.md, 
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});