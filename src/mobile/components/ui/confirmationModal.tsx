import React from 'react';
import { Modal, View, StyleSheet } from 'react-native';
import { Card, CardTitle, CardDescription } from '@/components/ui/card'; 
import { Button } from '@/components/ui/button'; 
import { Spacing } from '@/constants/theme';


type ButtonVariant = React.ComponentProps<typeof Button>['variant'];

type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmVariant?: ButtonVariant; 
};

export function ConfirmationModal({
  visible,
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmVariant = 'default',
}: ConfirmationModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <Card style={styles.modalCard}>
          <CardTitle>{title}</CardTitle>
          <CardDescription style={styles.description}>{description}</CardDescription>
          
          <View style={styles.modalFooter}>
            
            <View style={styles.flex1}>
              <Button 
                title="Cancelar" 
                variant="outline" 
                onPress={onCancel} 
              />
            </View>
            
            <View style={styles.flex1}>
              <Button 
                title={confirmLabel} 
                variant={confirmVariant} 
                onPress={onConfirm} 
              />
            </View>
          </View>
          
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: Spacing.xl 
  },
  modalCard: { 
    width: '100%', 
    padding: Spacing.xl, 
  },
  description: {
    marginTop: Spacing.sm,
  },
  modalFooter: { 
    flexDirection: 'row', 
    gap: Spacing.md, 
    marginTop: Spacing.xl 
  },
  flex1: {
    flex: 1, 
  }
});