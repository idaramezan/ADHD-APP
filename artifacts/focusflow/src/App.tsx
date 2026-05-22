import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileLayout } from "@/components/layout/MobileLayout";
import { useAuth } from "@/store/useAuth";

// Pages
import AuthPage from "@/pages/AuthPage";
import Dashboard from "@/pages/Dashboard";
import PlanView from "@/pages/PlanView";
import Settings from "@/pages/Settings";
import Checkin from "@/pages/Checkin";
import OnboardingChat from "@/pages/OnboardingChat";
import GoalSetupChat from "@/pages/GoalSetupChat";

import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, hideNav = false, ...rest }: any) {
  const user = useAuth((state) => state.user);
  
  if (!user) {
    return <AuthPage />;
  }
  
  return (
    <MobileLayout hideNav={hideNav}>
      <Component {...rest} />
    </MobileLayout>
  );
}

function Router() {
  const user = useAuth((state) => state.user);

  return (
    <Switch>
      <Route path="/">
        {!user ? <AuthPage /> : (user.hasCompletedOnboarding ? <ProtectedRoute component={Dashboard} /> : <ProtectedRoute component={OnboardingChat} hideNav />)}
      </Route>
      <Route path="/onboarding">
        <ProtectedRoute component={OnboardingChat} hideNav />
      </Route>
      <Route path="/onboarding/goals">
        <ProtectedRoute component={GoalSetupChat} hideNav />
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/plan">
        <ProtectedRoute component={PlanView} />
      </Route>
      <Route path="/checkin">
        <ProtectedRoute component={Checkin} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route>
        <MobileLayout hideNav>
          <NotFound />
        </MobileLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
