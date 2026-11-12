import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, CardContent } from '@/components/ui/card';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { FontFamily } from '@/constants/theme'
import { EyeIcon, PencilIcon, TrashIcon } from '@/components/icons/index';
import { Badge } from '@/components/ui/badge';

type HistoryCardProps = {
  icon: React.ReactNode;
  accentColor: string;
  type: string;
  date: string;
  description?: string;
  authorLabel: string;
  canEditOrDelete: boolean;
  onRead: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function HistoryCard({
  icon,
  accentColor,
  type,
  date,
  description,
  authorLabel,
  canEditOrDelete,
  onRead,
  onEdit,
  onDelete,
}: HistoryCardProps) {
  const isTutor = authorLabel === 'Tutor';

  return (
    <Card style={styles.eventCard}>
      <CardContent style={styles.eventCardContent}>
        <View style={styles.cardRow}>
          <View style={styles.iconBox}>{icon}</View>

          <View style={styles.eventInfo}>

            <View style={styles.titleRow}>
              <Text style={[styles.eventType, { color: accentColor }]}>{type}</Text>
              <Badge
                label={authorLabel}
                variant={'blue'}
              />
            </View>

            <Text style={styles.eventDate}>{date}</Text>

            {!!description && (
                <Text
                  style={styles.eventDescription}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {truncateText(description, 90)}
                </Text>
              )}

            <View style={styles.actionsRow} >
              <Pressable onPress={onRead} style={styles.actionButton} >
                <EyeIcon size={18} color={Colors.textMuted} />
              </Pressable>

              {canEditOrDelete && (
                <>
                  <Pressable onPress={onEdit} style={styles.actionButton}>
                    <PencilIcon size={18} color={Colors.info} />
                  </Pressable>

                  <Pressable onPress={onDelete} style={styles.actionButton}>
                    <TrashIcon size={18} color={Colors.danger} />
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </View>
      </CardContent>
    </Card>
  );
}

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}...`;
}

const styles = StyleSheet.create({
  eventCard: {
    marginBottom: Spacing.md,
  },

  eventCardContent: {
    paddingTop: Spacing.lg,
  },

  cardRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  eventInfo: {
    flex: 1,
  },

  eventType: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    marginBottom: Spacing.xs,
    textTransform: 'capitalize',
  },

  eventTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    color: Colors.light.text,
  },

   titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
},

    badgeWrapper: {
      flexShrink: 0,
      alignSelf: 'flex-start',
    },

  actionsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },

  actionButton: {
    
  },

  eventDate: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs + 1,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },

  eventDescription: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
});