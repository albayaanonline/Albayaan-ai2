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
    </QueryClientProvider>
  );
}

export default App;
