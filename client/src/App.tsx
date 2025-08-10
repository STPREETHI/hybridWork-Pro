import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/auth-context";
import { useWebSocket } from "@/hooks/use-websocket";

import Login from "@/pages/login";
import ManagerDashboard from "@/pages/manager-dashboard";
import HRDashboard from "@/pages/hr-dashboard";
import WorkerDashboard from "@/pages/worker-dashboard";
import NotFound from "@/pages/not-found";

function AppWithWebSocket() {
  useWebSocket();
  
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/manager" component={ManagerDashboard} />
      <Route path="/hr" component={HRDashboard} />
      <Route path="/worker" component={WorkerDashboard} />
      <Route path="/" component={Login} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <AppWithWebSocket />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
