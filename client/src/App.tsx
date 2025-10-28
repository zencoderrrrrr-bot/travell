import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { ChatBot } from "@/components/ChatBot";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import Dashboard from "@/pages/Dashboard";
import CreateTripPage from "@/pages/CreateTripPage";
import TripDetailPage from "@/pages/TripDetailPage";
import ProfilePage from "@/pages/ProfilePage";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  return isAuthenticated ? <Component /> : null;
}

function PublicOnlyRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    console.log("📍 PublicOnlyRoute - isAuthenticated:", isAuthenticated);
    if (isAuthenticated) {
      console.log("🔄 Redirecting to dashboard...");
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  return !isAuthenticated ? <Component /> : null;
}

function Router() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/">
          {() => <PublicOnlyRoute component={LandingPage} />}
        </Route>
        <Route path="/login">
          {() => <PublicOnlyRoute component={LoginPage} />}
        </Route>
        <Route path="/register">
          {() => <PublicOnlyRoute component={RegisterPage} />}
        </Route>
        <Route path="/dashboard">
          {() => <ProtectedRoute component={Dashboard} />}
        </Route>
        <Route path="/trips/new">
          {() => <ProtectedRoute component={CreateTripPage} />}
        </Route>
        <Route path="/trips/:id">
          {() => <ProtectedRoute component={TripDetailPage} />}
        </Route>
        <Route path="/profile">
          {() => <ProtectedRoute component={ProfilePage} />}
        </Route>
        <Route component={NotFound} />
      </Switch>
      {isAuthenticated && <ChatBot />}
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
