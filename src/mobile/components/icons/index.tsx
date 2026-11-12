import { Colors } from "@/constants/theme";
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  Heart,
  Info,
  MapPin,
  QrCode,
  Shield,
  Stethoscope,
  Plus,
  Eye,
  Pencil,
  Trash,
  Hash,
  Clock
} from "lucide-react-native";
import { Asterisk } from "lucide-react-native/icons";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

type IconProps = {
  size?: number;
  color?: string;
  fill?: string;
};

type IconButtonProps = IconProps & {
  onPress?: () => void;
};

export function StethoscopeIcon({ size = 64, color = "white" }: IconProps) {
  return <Stethoscope size={size} color={color} />;
}

export function AsteriskIcon({ size = 64, color = "white" }: IconProps) {
  return <Asterisk size={size} color={color} />;
}

export function HeartIcon({
  size = 64,
  color = Colors.orangeMedium,
  fill = Colors.orangeMedium,
}: IconProps) {
  return <Heart size={size} color={color} fill={fill} />;
}

export function CalendarIcon({ size = 20, color = "white" }: IconProps) {
  return <Calendar size={size} color={color} />;
}

export function BellIcon({ size = 20, color = "white" }: IconProps) {
  return <Bell size={size} color={color} />;
}

export function ActivityIcon({ size = 20, color = "white" }: IconProps) {
  return <Activity size={size} color={color} />;
}

export function ArrowLeftButton({
  onPress,
  size = 20,
  color = "#fff",
}: IconButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.button}>
      <ArrowLeft size={size} color={color} />
    </TouchableOpacity>
  );
}

export function QrCodeIcon({ size = 64, color = "#2563EB" }: IconProps) {
  return <QrCode size={size} color={color} />;
}

export function InfoIcon({ size = 18, color = "#B45309" }: IconProps) {
  return <Info size={size} color={color} />;
}

export function MapPinIcon({ size = 14, color = "#6B7280" }: IconProps) {
  return <MapPin size={size} color={color} />;
}

export function CheckIcon({ size = 16, color = "#16A34A" }: IconProps) {
  return <Check size={size} color={color} />;
}

export function ShieldIcon({ size = 28, color = "#FFFFFF" }: IconProps) {
  return <Shield size={size} color={color} />;
}

export function PlusIcon({ size = 16, color = Colors.orangeMedium }: IconProps) {
  return <Plus size={size} color={color} />;
}

const styles = StyleSheet.create({
  button: {
    padding: 6,
  },
});

export function EyeIcon({ size = 20, color = Colors.textMuted }: IconProps) {
  return <Eye size={size} color={color} />;
}

export function PencilIcon({ size = 20, color = Colors.textMuted }: IconProps) {
  return <Pencil size={size} color={color} />;
}

export function TrashIcon({ size = 20, color = Colors.textMuted }: IconProps) {
  return <Trash size={size} color={color} />;
}

export function HashIcon({ size = 64, color = Colors.blueDark }: IconProps) {
  return <Hash size={size} color={color} />;
}

export function ClockIcon({ size = 64, color = Colors.textMuted }: IconProps) {
  return <Clock size={size} color={color} />;
}
