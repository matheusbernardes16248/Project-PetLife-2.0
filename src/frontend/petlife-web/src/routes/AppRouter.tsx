import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import TutorHomePage from "../pages/tutor/TutorHomePage";
import VetHomePage from "../pages/vet/VetHomePage";
import CalendarPage from "../pages/tutor/CalendarPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tutor" element={<TutorHomePage />} />
        <Route path="/tutor/*" element={<TutorHomePage />} />
        <Route path="/vet" element={<VetHomePage />} />
        <Route path="/vet/*" element={<VetHomePage />} />
        <Route path="/tutor/calendario" element={<CalendarPage />} />

      </Routes>
    </BrowserRouter>
  );
}
