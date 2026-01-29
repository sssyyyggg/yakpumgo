import { createBrowserRouter, RouterProvider, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";

import { MainLayout } from "@/components/common/layout/MainLayout";
import { HomeScreen } from "@/components/features/home/HomeScreen";
import { CardTaggingScreen } from "@/components/features/auth/CardTaggingScreen";
import { DispensingScreen } from "@/components/features/dispensing/DispensingScreen";
import { InventoryScreen } from "@/components/features/inventory/InventoryScreen";
import { AdminScreen } from "@/components/features/management/AdminScreen";
import { DailyInventoryScreen } from "@/components/features/inventory/DailyInventoryScreen";
import { DispensingSummaryScreen } from "@/components/features/dispensing/DispensingSummaryScreen";
import { DisposalListScreen } from "@/components/features/disposal/DisposalListScreen";
import { ExpiryManagementScreen } from "@/components/features/expiry/ExpiryManagementScreen";
import { HandoverChangeScreen } from "@/components/features/handover/HandoverChangeScreen";
import { HandoverScreen } from "@/components/features/handover/HandoverScreen";
import { ItemEditScreen } from "@/components/features/inventory/ItemEditScreen";
import { LogViewerScreen } from "@/components/features/management/LogViewerScreen";
import { ManagementScreen } from "@/components/features/management/ManagementScreen";
import { NarcoticLockerScreen } from "@/components/features/management/NarcoticLockerScreen";
import { ReceivingScanScreen } from "@/components/features/receiving/ReceivingScanScreen";
import { ReceivingSummaryScreen } from "@/components/features/receiving/ReceivingSummaryScreen";
import { TemperatureDashboardScreen } from "@/components/features/temperature/TemperatureDashboardScreen";
import { TemperatureAlertDetailScreen } from "@/components/features/temperature/TemperatureAlertDetailScreen";

// A component to protect routes that require authentication.
// It checks if the user is "tagged" (logged in) and redirects to the login page if not.
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isTagged } = useAuth();
  if (!isTagged) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/login",
        element: <CardTaggingScreen />,
      },
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <Outlet />
          </ProtectedRoute>
        ),
        // These nested routes will be rendered inside the protected Outlet
        children: [
          {
            path: "",
            element: <HomeScreen />,
          },
          {
            path: "dispensing",
            element: <DispensingScreen />,
          },
          {
            path: "inventory",
            element: <InventoryScreen />,
          },
          {
            path: "admin",
            element: <AdminScreen />,
          },
          {
              path: "daily-inventory",
              element: <DailyInventoryScreen />,
          },
          {
              path: "dispensing-summary",
              element: <DispensingSummaryScreen />,
          },
          {
              path: "disposal-list",
              element: <DisposalListScreen />,
          },
          {
              path: "expiry-management",
              element: <ExpiryManagementScreen />,
          },
          {
              path: "handover",
              element: <HandoverScreen />,
          },
          {
              path: "handover-change",
              element: <HandoverChangeScreen />,
          },
          {
              path: "item-edit",
              element: <ItemEditScreen />,
          },
          {
              path: "logs",
              element: <LogViewerScreen />,
          },
          {
              path: "management",
              element: <ManagementScreen />,
          },
          {
              path: "narcotic-locker",
              element: <NarcoticLockerScreen />,
          },
          {
              path: "receiving-scan",
              element: <ReceivingScanScreen />,
          },
          {
              path: "receiving-summary",
              element: <ReceivingSummaryScreen />,
          },
          {
              path: "temperature-dashboard",
              element: <TemperatureDashboardScreen />,
          },
          {
              path: "temperature-alert",
              element: <TemperatureAlertDetailScreen />,
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/login" replace />,
      },
    ]
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
