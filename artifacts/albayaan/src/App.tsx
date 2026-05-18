
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Plans from "@/pages/Plans";
import PaymentPage from "@/pages/PaymentPage";
import PaymentPending from "@/pages/PaymentPending";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentFailed from "@/pages/PaymentFailed";
import Transactions from "@/pages/Transactions";
import InvoicePage from "@/pages/InvoicePage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminPayments from "@/pages/admin/AdminPayments";
import AdminStudents from "@/pages/admin/AdminStudents";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Import pages (we will create these)
import Landing from "@/pages/landing";
import Login from "@/pages/auth/login";
import Signup from "@/pages/auth/signup";
import ForgotPassword from "@/pages/auth/forgot-password";
import OnboardingLanguage from "@/pages/onboarding/language";
import OnboardingTeacher from "@/pages/onboarding/teacher";
import OnboardingMethod from "@/pages/onboarding/method";
import Dashboard from "@/pages/dashboard";
import Courses from "@/pages/courses";
import Teachers from "@/pages/teachers";
import Classroom from "@/pages/classroom";
import Admin from "@/pages/admin";
import Pricing from "@/pages/pricing";
import AiTutor from "@/pages/ai-tutor";
import AiLessons from "@/pages/ai-lessons";
import AiStudyPlan from "@/pages/ai-study-plan";
import AiHomework from "@/pages/ai-homework";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, adminOnly = false }: { component: any, adminOnly?: boolean }) {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    const userStr = localStorage.getItem("albayaan_user");
    if (!userStr) {
      setLocation("/auth/login");
      return;
    }
    
    try {
      const user = JSON.parse(userStr);
      if (adminOnly && user.email !== "admin@albayaanonline.com") {
        setLocation("/dashboard");
      }
    } catch (e) {
      setLocation("/auth/login");
    }
  }, [setLocation, adminOnly]);

  return <Component />;
}


function Router() {
  return (
    <Switch>

      <Route path="/" component={Home} />
      <Route path="/plans" component={Plans} />
      <Route path="/pay/:planId" component={PaymentPage} />
      <Route path="/payment/pending/:transactionId" component={PaymentPending} />
      <Route path="/payment/success/:transactionId" component={PaymentSuccess} />
      <Route path="/payment/failed/:transactionId" component={PaymentFailed} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/invoice/:transactionId" component={InvoicePage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/students" component={AdminStudents} />

      <Route path="/" component={Landing} />
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/signup" component={Signup} />
      <Route path="/auth/forgot-password" component={ForgotPassword} />
      
      <Route path="/onboarding/language" component={OnboardingLanguage} />
      <Route path="/onboarding/teacher" component={OnboardingTeacher} />
      <Route path="/onboarding/method" component={OnboardingMethod} />
      
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/courses" component={Courses} />
      <Route path="/teachers" component={Teachers} />
      <Route path="/classroom"><ProtectedRoute component={Classroom} /></Route>
      <Route path="/admin"><ProtectedRoute component={Admin} adminOnly={true} /></Route>
      
      {/* AI Features */}
      <Route path="/ai-tutor"><ProtectedRoute component={AiTutor} /></Route>
      <Route path="/ai-lessons"><ProtectedRoute component={AiLessons} /></Route>
      <Route path="/ai-study-plan"><ProtectedRoute component={AiStudyPlan} /></Route>
      <Route path="/ai-homework"><ProtectedRoute component={AiHomework} /></Route>

      <Route path="/pricing" component={Pricing} />
      
 
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
      <Toaster richColors position="top-right" />

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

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
