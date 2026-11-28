import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { CheckIcon } from '../icons';
import { Card } from '@/components/ui/card';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Button } from '@/components/ui/button';
import { FontFamily } from '@/constants/theme'


type VetCardProps = {
  name: string;
  crmv?: string;
  clinic?: string;
  avatar: ImageSourcePropType;
  hasAccess: boolean;
  statusText?: string;
  permissionText?: string;
  actionText?: string;
  busy?: boolean;
  onActionPress?: () => void;
  onCardPress?: () => void;
};

export function VetCard({
  name,
  crmv,
  clinic,
  avatar,
  hasAccess,
  statusText,
  permissionText,
  actionText,
  busy = false,
  onActionPress,
  onCardPress,
}: VetCardProps) {
  const subtitle = clinic ?? crmv ?? 'CRMV não informado';
  const computedStatusText = statusText ?? (hasAccess ? 'Ativo' : 'Compartilhar');
  const computedPermissionText = permissionText ?? '✓ Permissão concedida';
  const computedActionText = actionText ?? (hasAccess ? 'Revogar' : 'Compartilhar');
  const busyStatusText = busy ? 'Aguarde...' : computedStatusText;
  const busyActionText = busy ? 'Aguarde...' : computedActionText;

  return (
   <Card style={styles.vetCard}>
      <View style={styles.inner}>
        <View style={styles.vetTopRow}>
          <Pressable style={styles.vetIdentity} onPress={onCardPress}>
            <Image source={avatar} style={styles.vetAvatar} />

            <View style={styles.vetInfo}>
              <Text style={styles.vetName}>{name}</Text>
              <Text style={styles.vetClinic}>{subtitle}</Text>
            </View>
          </Pressable>

          <Button
            title={busyStatusText}
            onPress={onActionPress}
            disabled={busy}
            variant={hasAccess ? 'successOutline' : 'info'}
            size="sm"
            leftIcon={hasAccess ? <CheckIcon /> : undefined}
            fullWidth={false}
          />
        </View>

        {hasAccess && (
          <View style={styles.vetFooter}>
            <Text style={styles.permissionText}>{computedPermissionText}</Text>

             <Button
              title={busyActionText}
              onPress={onActionPress}
              disabled={busy}
              variant="default"
              size="sm"
              fullWidth={false}
            />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  vetCard: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    marginHorizontal: Spacing.lg,
  },

  inner: {
    padding: Spacing.lg,
  },

  vetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  vetAvatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    marginRight: Spacing.md,
  },

  vetInfo: {
    flex: 1,
  },

  vetName: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    color: Colors.light.text,
  },

  vetClinic: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },

  vetIdentity: {
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
  marginRight: Spacing.md,
},

  vetFooter: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  permissionText: {
    fontFamily: FontFamily.secondary,
    color: Colors.success,
    fontSize: Typography.xs + 1,
    fontWeight: '500',
  },
});