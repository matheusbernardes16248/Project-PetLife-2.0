import { useAuth } from "../contexts/AuthContext";
import api, { baseURL } from "../api/client";
import { Navigate, useNavigate } from "react-router-dom";

const RegisterRole = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const hasPickedRole = localStorage.getItem("hasPickedRole");
  const parsedHasPickedRole: boolean = hasPickedRole === "true";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const role = submitter?.value;
    await api
      .post(`${baseURL}/api/users/registerrole`, role)
      .then((data) => {
        localStorage.setItem("hasPickedRole", JSON.stringify(true));
        if (role === "Veterinário") {
          login(data.data.user, data.data.token);
        }
      })
      .then(() => {
        const url = role === "Veterinário" ? "/vet" : "/tutor";
        navigate(url, { replace: true });
      })
      .catch((error) => console.log(error)); // TODO: error handling / loading
  };

  if (parsedHasPickedRole) {
    const url = user?.role === "Veterinário" ? "/vet" : "/tutor";
    return <Navigate to={url} />;
  }

  return (
    <div>
      <h1>Olá {user?.name}</h1>
      <form onSubmit={(e) => handleSubmit(e)}>
        <button name="action" type="submit" value="Tutor">
          Tutor
        </button>
        <button name="action" type="submit" value="Veterinário">
          Veterinário
        </button>
      </form>
    </div>
  );
};

export default RegisterRole;
