import { Routes, Route, Navigate, useParams } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

export default function App() {
  return (
    <Routes>
      <Route path="/s/:slug" element={<Dashboard />} />
      <Route path="/s/:slug/alumni/:id" element={<Profile />} />
      <Route path="/" element={<DefaultRedirect />} />
    </Routes>
  );
}

function DefaultRedirect() {
  // For local dev convenience, redirect to the first tenant slug
  return <Navigate to="/s/zpss-mupparam-kalan" replace />;
}