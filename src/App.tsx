import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminProvider } from "@/contexts/AdminContext";

// Public Pages
import Index from "./pages/Index";
import LabWorkPage from "./pages/LabWorkPage";
import NotesPyqsPage from "./pages/NotesPyqsPage";
import GroupsPage from "./pages/GroupsPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminDashboardLayout from "./pages/admin/AdminDashboardLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLabWork from "./pages/admin/AdminLabWork";
import AdminNotesPyqs from "./pages/admin/AdminNotesPyqs";
import AdminGroups from "./pages/admin/AdminGroups";
import AdminSettings from "./pages/admin/AdminSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AdminProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/lab-work" element={<LabWorkPage />} />
            <Route path="/notes-pyqs" element={<NotesPyqsPage />} />
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/admin" element={<AdminLoginPage />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminDashboardLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="lab-work" element={<AdminLabWork />} />
              <Route path="notes-pyqs" element={<AdminNotesPyqs />} />
              <Route path="groups" element={<AdminGroups />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AdminProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
