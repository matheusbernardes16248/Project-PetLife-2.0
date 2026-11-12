import { Colors } from "@/constants/theme";
import { Platform } from "react-native";
import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';

export const getEventoStyleMeta = (tipo: string) => {
  switch (tipo?.toLowerCase().trim()) {
    case 'mensal':
      return { accentColor: Colors.purpleMedium, iconBg: '#F3E8FF' };

    case 'semanal':
      return { accentColor: Colors.blueMedium, iconBg: '#E0F2FE' };

    case 'quinzenal':
      return { accentColor: '#0891B2', iconBg: '#CFFAFE' };

    case 'diário':
    case 'diario':
      return { accentColor: '#16A34A', iconBg: '#DCFCE7' };

    case 'único':
    case 'unico':
    case 'sem recorrência':
    case 'sem recorrencia':
      return { accentColor: '#D97706', iconBg: '#FEF3C7' };

    default:
      return { accentColor: Colors.textMuted, iconBg: '#F3F4F6' };
  }
};

export interface CalendarEventPayload {
  pet_id: string | number | null;
  servico: string;
  tipo: string;
  data_hora: string;
  recorrente: boolean;
  intervalo_dias: number | null;
}

export async function getCalendarEventsByPet(petId: string) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(`${base}/eventos_rotina?pet_id=${encodeURIComponent(petId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = await response.json();

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.pet_id) === String(petId),
  );
}

export async function getCalendarEventsByTutor(tutorId: string) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(`${base}/eventos_rotina?tutor_id=${encodeURIComponent(tutorId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}


export async function getCalendarEventById(eventId: string) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(`${base}/eventos_rotina/${encodeURIComponent(eventId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function createCalendarEvent(data: CalendarEventPayload) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(`${base}/eventos_rotina`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}


export async function updateCalendarEvent(
  eventId: string,
  data: CalendarEventPayload,
) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(`${base}/eventos_rotina/${encodeURIComponent(eventId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function deleteCalendarEvent(eventId: string) {
  const base = getJsonServerBaseUrl();
  const response = await fetch(
    `${base}/eventos_rotina/${encodeURIComponent(eventId)}`,
    { method: 'DELETE' },
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}