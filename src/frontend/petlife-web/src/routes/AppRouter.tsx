import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import RegisterPage from "../pages/RegisterPage";
import RegisterRole from "../pages/RegisterRole";
import TutorHomePage from "../pages/tutor/TutorHomePage";
import VetHomePage from "../pages/vet/VetHomePage";
import LoginPage from "../pages/LoginPage";
import AuthHandler from "../components/AuthHandler";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthHandler>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register-role" element={<RegisterRole />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/tutor" element={<TutorHomePage />} />
          <Route path="/tutor/*" element={<TutorHomePage />} />
          <Route path="/vet" element={<VetHomePage />} />
          <Route path="/vet/*" element={<VetHomePage />} />
        </Routes>
      </AuthHandler>
    </BrowserRouter>
  );
}
