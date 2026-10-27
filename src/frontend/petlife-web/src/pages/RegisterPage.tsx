import api, { baseURL } from "../api/client";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    await api
      .post(`${baseURL}/api/users/register`, data)
      .then((data) => {
        login(data.data.user, data.data.token);
        localStorage.setItem("hasPickedRole", JSON.stringify(false));
      })
      .then(() => {
        navigate("/register-role", { replace: true });
      })
      .catch((error) => console.log(error)); // TODO: error handling / loading
  };

  return (
    <form onSubmit={(e) => handleSubmit(e)}>
      <label>
        Nome
        <input name="Name" id="Name" type="Name" />
      </label>
      <label>
        Email
        <input name="Email" id="Email" type="Email" />
      </label>
      <label>
        Senha
        <input name="Password" id="Password" type="Password" />
      </label>
      <label>
        Confirmar senha
        <input
          name="ConfirmPassword"
          id="ConfirmPassword"
          type="ConfirmPassword"
        />
      </label>
      <button type="submit">Cadastrar</button>
    </form>
  );
};

export default RegisterPage;
