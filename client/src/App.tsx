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

// Manager pages
import ManagerTeam from "@/pages/manager/team";
import ManagerSchedules from "@/pages/manager/schedules";
import ManagerRequests from "@/pages/manager/requests";
import ManagerAnalytics from "@/pages/manager/analytics";

// HR pages
import HREmployees from "@/pages/hr/employees";
import HRPolicies from "@/pages/hr/policies";
import HRAttendance from "@/pages/hr/attendance";
import HRAnalytics from "@/pages/hr/analytics";

// Worker pages
import WorkerSchedule from "@/pages/worker/schedule";
import WorkerRequests from "@/pages/worker/requests";
import WorkerAnalytics from "@/pages/worker/analytics";

// Settings
import SettingsPage from "@/pages/settings";

function AppWithWebSocket() {
  useWebSocket();
  
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Manager routes */}
      <Route path="/manager" component={ManagerDashboard} />
      <Route path="/manager/team" component={ManagerTeam} />
      <Route path="/manager/schedules" component={ManagerSchedules} />
      <Route path="/manager/requests" component={ManagerRequests} />
      <Route path="/manager/analytics" component={ManagerAnalytics} />
      <Route path="/manager/settings" component={SettingsPage} />
      
      {/* HR routes */}
      <Route path="/hr" component={HRDashboard} />
      <Route path="/hr/employees" component={HREmployees} />
      <Route path="/hr/policies" component={HRPolicies} />
      <Route path="/hr/attendance" component={HRAttendance} />
      <Route path="/hr/analytics" component={HRAnalytics} />
      <Route path="/hr/settings" component={SettingsPage} />
      
      {/* Worker routes */}
      <Route path="/worker" component={WorkerDashboard} />
      <Route path="/worker/schedule" component={WorkerSchedule} />
      <Route path="/worker/requests" component={WorkerRequests} />
      <Route path="/worker/analytics" component={WorkerAnalytics} />
      <Route path="/worker/settings" component={SettingsPage} />
      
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
