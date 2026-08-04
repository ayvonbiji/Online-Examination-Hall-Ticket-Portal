import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Registration from "./pages/Registration";
import HallTicket from "./pages/HallTicket";
import Instructions from "./pages/Instructions";
import Contact from "./pages/Contact";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import AdminCandidates from "./pages/admin/AdminCandidates";
import AdminExams from "./pages/admin/AdminExams";
import AdminHallTickets from "./pages/admin/AdminHallTickets";
import AdminMessages from "./pages/admin/AdminMessages";
import AdminSettings from "./pages/admin/AdminSettings";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/registration" element={<Registration />} />
        <Route path="/hall-ticket" element={<HallTicket />} />
        <Route path="/instructions" element={<Instructions />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/login" element={<AdminLogin />} />
      </Route>

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="candidates" element={<AdminCandidates />} />
        <Route path="exams" element={<AdminExams />} />
        <Route path="hall-tickets" element={<AdminHallTickets />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
