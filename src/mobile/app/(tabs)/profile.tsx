import { Redirect } from "expo-router";
import { useAuth } from "@/contexts/authContext";
import { isVeterinario } from "@/lib/userRole";
import TutorProfile from "./tutor/profile";

export default function ProfileScreen() {
  const { user } = useAuth();

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (isVeterinario(user.role)) {
    return <Redirect href="/vet/profile" />;
  }

  return <TutorProfile />;
}
