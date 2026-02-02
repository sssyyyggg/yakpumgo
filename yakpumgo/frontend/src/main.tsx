import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import App from "./App.tsx";
import "./styles/globals.css";
import { useAuthStore } from "@/store/authStore";
import { useReceivingStore } from "@/store/receivingStore";
import { useTemperatureAlertStore } from "@/store/temperatureAlertStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

if (import.meta.env.DEV) {
  const win = window as Window & {
    __APP_DEBUG__?: {
      auth: typeof useAuthStore;
      receiving: typeof useReceivingStore;
      temperatureAlert: typeof useTemperatureAlertStore;
    };
  };

  win.__APP_DEBUG__ = {
    auth: useAuthStore,
    receiving: useReceivingStore,
    temperatureAlert: useTemperatureAlertStore,
  };
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
    {import.meta.env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
  </QueryClientProvider>
);
