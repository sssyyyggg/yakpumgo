import { AuthProvider } from "@/providers/AuthProvider";
import { TemperatureAlertProvider } from "@/providers/TemperatureAlertProvider";
import { SseProvider } from "@/providers/SseProvider";
import { Router } from "@/providers/Router";
import { Toaster } from "@/components/common/ui/sonner";

function App() {
  return (
    <AuthProvider>
      <TemperatureAlertProvider>
        <SseProvider>
          <Toaster />
          <Router />
        </SseProvider>
      </TemperatureAlertProvider>
    </AuthProvider>
  );
}

export default App;
