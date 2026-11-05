import TutorLayout from "../components/layout/TutorLayout";
import VetLayout from "../components/layout/VetLayout";
import UserForm from "../components/UserForm";
import { useAuth } from "../contexts/AuthContext";

const ProfilePage = () => {
  const { user } = useAuth();

  if (user?.role === "Tutor") {
    return (
      <TutorLayout>
        <UserForm />
      </TutorLayout>
    );
  }

  return (
    <VetLayout>
      <UserForm />
    </VetLayout>
  );
};

export default ProfilePage;
