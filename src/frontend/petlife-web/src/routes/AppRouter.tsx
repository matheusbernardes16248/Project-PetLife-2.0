import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import TutorHomePage from "../pages/tutor/TutorHomePage";
import VetHomePage from "../pages/vet/VetHomePage";
import TreatmentsPage from "../pages/prontuario/TreatmentsPage";
import TreatmentFormPage from "../pages/prontuario/TreatmentFormPage";


export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tutor/pets/:petId/tratamentos" element={<TreatmentsPage />} />
        <Route path="/tutor/pets/:petId/tratamentos/novo" element={<TreatmentFormPage />} />
        <Route path="/tutor" element={<TutorHomePage />} />
        <Route path="/tutor/*" element={<TutorHomePage />} />
        <Route path="/vet/pacientes/:petId/tratamentos" element={<TreatmentsPage />} />
        <Route path="/vet/pacientes/:petId/tratamentos/novo" element={<TreatmentFormPage />} />
        <Route path="/vet" element={<VetHomePage />} />
        <Route path="/vet/*" element={<VetHomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
