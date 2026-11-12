import React from 'react';
import { View } from 'react-native';
import { Button } from './ui/button';
import { Colors } from '@/constants/theme';

type CancelButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

export function CancelButton({ onPress, disabled }: CancelButtonProps) {
  return (
    <View style={{ flex: 1 }}>
      <Button
        title="Cancelar"
        onPress={onPress}
        disabled={disabled}
        variant="outline"
        fullWidth={true}
      />
    </View>
  );
}

