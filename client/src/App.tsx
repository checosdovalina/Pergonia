import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import LandingPage from "@/pages/landing-page";
import Dashboard from "@/pages/dashboard";
import Clients from "@/pages/clients";
import Quotes from "@/pages/quotes";
import Projects from "@/pages/projects";
import Personnel from "@/pages/personnel";
import Reports from "@/pages/reports";
import Subcontractors from "@/pages/subcontractors";
import Calendar from "@/pages/calendar";
import Invoices from "@/pages/invoices";
import Payments from "@/pages/payments";
import Suppliers from "@/pages/suppliers";
import PurchaseOrders from "@/pages/purchase-orders";
import SimpleQuotes from "@/pages/simple-quotes";
import Settings from "@/pages/settings";
import Leads from "@/pages/leads";
import AdminGallery from "@/pages/admin-gallery";
import AdminContent from "@/pages/admin-content";
import AdminUsers from "@/pages/admin-users";
import AdminServices from "@/pages/admin-services";
import WarrantyLetters from "@/pages/warranty-letters";

const FULL_ACCESS = ["admin", "superadmin", "user"];

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/dashboard" component={Dashboard} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/clients" component={Clients} />
      <ProtectedRoute path="/dashboard/quotes" component={Quotes} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/simple-quotes" component={SimpleQuotes} />
      <ProtectedRoute path="/dashboard/warranty-letters" component={WarrantyLetters} />
      <ProtectedRoute path="/dashboard/projects/:id" component={Projects} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/projects" component={Projects} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/calendar" component={Calendar} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/personnel" component={Personnel} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/subcontractors" component={Subcontractors} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/suppliers" component={Suppliers} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/purchase-orders" component={PurchaseOrders} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/invoices" component={Invoices} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/payments" component={Payments} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/reports" component={Reports} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/settings" component={Settings} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/leads" component={Leads} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/gallery" component={AdminGallery} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/content" component={AdminContent} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/users" component={AdminUsers} allowedRoles={FULL_ACCESS} />
      <ProtectedRoute path="/dashboard/services" component={AdminServices} allowedRoles={FULL_ACCESS} />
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
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
