import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import SimpleTaskManager from "./pages/SimpleTaskManager";
import SmartScheduler from "./pages/SmartScheduler";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/project/:id" element={<ProjectDetails />} />
        <Route path="/project/:id/schedule" element={<SmartScheduler />} />
        <Route path="/simple-tasks" element={<SimpleTaskManager />} />
      </Routes>
    </BrowserRouter>
  );
}
