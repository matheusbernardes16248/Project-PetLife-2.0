import { HapticTab } from '@/components/haptic-tab';
import { Colors, FontFamily } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { isTutor, isVeterinario } from '@/lib/userRole';
import { Redirect, Tabs, usePathname } from "expo-router";
import { Calendar, Home, Search, User, Plus } from '@/lib/lucide';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isVetView = isVeterinario(user?.role);
  const isTutorView = isTutor(user?.role);
  // A aba Agenda fica laranja também na visão Mês e no formulário da agenda.
  const pathname = usePathname();
  const naAgenda = pathname.startsWith("/monthly-calendar") || pathname.startsWith("/add-evento");

  // Ao sair da conta (ou sessão expirada) o usuário vira null e todas as abas do tutor
  // e do vet somem. Sem isso, as abas pulavam para a primeira tela que sobrava
  // (Adicionar Evento). Sem usuário, volta para a tela inicial.
  if (!user) {
    return <Redirect href="/" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.orangeMedium,
        tabBarInactiveTintColor: "#9ca3af",
        tabBarShowLabel: true,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopColor: "#e5e7eb",
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingHorizontal: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: FontFamily.secondary,
          fontWeight: "600",
          marginBottom: 0,
        },
        tabBarItemStyle: {
          borderRadius: 14,
          marginHorizontal: 4,
          paddingVertical: 4,
        },
        tabBarIconStyle: {
          marginBottom: 1,
        },
        tabBarActiveBackgroundColor: "#fde9de",
        tabBarButton: HapticTab,
      }}
      >
      {/* Tutor */}
      <Tabs.Screen
        name="tutor"
        options={{
          href: isTutorView ? "/tutor" : null,
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <Home size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          href: isTutorView ? "/search" : null,
          title: "Buscar",
          tabBarIcon: ({ color, focused }) => (
            <Search size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          href: isTutorView ? "/calendar" : null,
          title: "Agenda",
          tabBarInactiveTintColor: naAgenda ? Colors.orangeMedium : "#9ca3af",
          tabBarItemStyle: {
            borderRadius: 14,
            marginHorizontal: 4,
            paddingVertical: 4,
            backgroundColor: naAgenda ? "#fde9de" : undefined,
          },
          tabBarIcon: ({ color, focused }) => (
            <Calendar size={22} color={color} strokeWidth={focused || naAgenda ? 2.5 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          href: isTutorView ? "/profile" : null,
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <User size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      {/* Vet */}
      <Tabs.Screen
        name="vet/index"
        options={{
          href: isVetView ? "/vet" : null,
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <Home size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      <Tabs.Screen
        name="vet/add-patient"
        options={{
          href: isVetView ? "/vet/add-patient" : null,
          title: "Adicionar",
          tabBarIcon: ({ color, focused }) => (
            <Plus size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      <Tabs.Screen
        name="vet/agenda"
        options={{
          href: isVetView ? "/vet/agenda" : null,
          title: "Agenda",
          tabBarIcon: ({ color, focused }) => (
            <Calendar size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      <Tabs.Screen
        name="vet/profile"
        options={{
          href: isVetView ? "/vet/profile" : null,
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <User size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />

      {/*
      <Tabs.Screen name="tutor/pets/add-pet" options={{ href: null }} />
      <Tabs.Screen name="tutor/pets/[petId]/index" options={{ href: null }} />
      <Tabs.Screen name="tutor/pets/[petId]/share-profile" options={{ href: null }} />
      <Tabs.Screen name="tutor/pets/[petId]/diary/index" options={{ href: null }} />
      <Tabs.Screen name="tutor/pets/[petId]/diary/add" options={{ href: null }} />
      <Tabs.Screen name="tutor/pets/[petId]/diary/pet-diary" options={{ href: null }} />
      */}

      <Tabs.Screen
        name="vet/patients/[petId]"
        options={{
          tabBarItemStyle: { display: "none" },
          title: "Paciente",
        }}
      />
      
      {/*

      <Tabs.Screen
        name="vaccines"
        options={{
          href: null,
          title: "Vacinas",
        }}
      />
      <Tabs.Screen
       name="share-profile"
       options={{
         href: null,
         title: "Compartilhamento",
        }}
      />
      <Tabs.Screen
       name="treatments"
       options={{
         href: null,
         title: 'Tratamentos',
        }} 
      />

      <Tabs.Screen
       name="add-treatment"
       options={{
         href: null,
         title: 'Adicionar Tratamento',
        }} 
      />

     <Tabs.Screen
       name="profile-tutor"
       options={{
         href: null,
         title: 'Perfil do Tutor',
        }} 
      />

     <Tabs.Screen
       name="profile-vet"
       options={{
         href: null,
         title: 'Perfil do Veterinário',
        }} 
      /> 
      
      */}

      <Tabs.Screen
        name="add-evento"
        options={{
          tabBarItemStyle: { display: "none" }, // escondida da barra, mas pode ser aberta (agenda)
          title: 'Adicionar Evento',
          }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          tabBarItemStyle: { display: "none" }, // escondida da barra, mas pode ser aberta (agenda)
          title: 'Notificações'
          }}
      />
            <Tabs.Screen
              name="monthly-calendar"
              options={{
                tabBarItemStyle: { display: "none" }, // escondida da barra, mas pode ser aberta (agenda)
                title: 'Agenda do mês'
                }}
            />

    </Tabs>
  );
}
