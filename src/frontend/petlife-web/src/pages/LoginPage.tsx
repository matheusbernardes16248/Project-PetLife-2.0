import { useNavigate } from "react-router-dom";
import api, { baseURL } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    await api
      .post(`${baseURL}/api/users/login`, data)
      .then((data) => {
        login(data.data.user, data.data.token);
        return data.data;
      })
      .then((data) => {
        const hasPickedRole = localStorage.getItem("hasPickedRole");
        const parsedHasPickedRole: boolean = hasPickedRole === "true";
        if (!parsedHasPickedRole) {
          return navigate("/register-role", { replace: true });
        }
        const url = data.user.role === "Tutor" ? "/tutor" : "/vet";
        navigate(url, { replace: true });
      })
      .catch((error) => console.log(error)); // TODO: error handling / loading
  };

  return (
    <form onSubmit={(e) => handleSubmit(e)}>
      <label>
        Email
        <input name="Email" id="Email" type="Email" />
      </label>
      <label>
        Senha
        <input name="Password" id="Password" type="Password" />
      </label>
      <button type="submit">Entrar</button>
    </form>
  );
};

export default LoginPage;
