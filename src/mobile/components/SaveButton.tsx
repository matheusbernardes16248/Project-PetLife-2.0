import { Button } from './ui/button';
import { Colors } from '@/constants/theme'; 
import React from 'react';
import { View } from 'react-native';

type SaveButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

export function SaveButton({ onPress, disabled }: SaveButtonProps) {
  return (
    <View style={{ flex: 1 }}>
<Button
      title="Salvar" 
      onPress={onPress}
      disabled={disabled} 
      style={{ backgroundColor: Colors.blueMedium }}
      fullWidth={true}
    />
    </View>
  );
}
