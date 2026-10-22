import axios from "axios";
import { baseURL } from "../api/client";

const RegisterPage = () => {
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    const response = await axios
      .post(`${baseURL}/api/users/register`, data)
      .catch((error) => console.log(error));
    console.log(response);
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
