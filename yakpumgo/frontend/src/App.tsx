import { AuthProvider } from '@/providers/AuthProvider';
import { BarcodeScannerProvider } from '@/providers/BarcodeScannerProvider';
import { Router } from '@/providers/Router';
import { Toaster } from "@/components/common/ui/sonner";

function App() {
  return (
    <AuthProvider>
      <BarcodeScannerProvider>
        {/* The Toaster component is for displaying notifications */}
        <Toaster />
        {/* The Router component handles all page rendering and navigation */}
        <Router />
      </BarcodeScannerProvider>
    </AuthProvider>
  );
}

export default App;
