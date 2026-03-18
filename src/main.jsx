import React from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";

import AppLayout from "./App";
import LoginPage from "./pages/LoginPage";
import ClientsPage from "./pages/ClientsPage";
import ServicesPage from "./pages/ServicesPage";
import DiscountsPage from "./pages/DiscountsPage";
import DealsPage from "./pages/DealsPage";
import CreateDealPage from "./pages/CreateDealPage";
import ReportsPage from "./pages/ReportsPage";

import {
  rootLoader,
  protectedLoader,
  clientsLoader,
  servicesLoader,
  discountsLoader,
  dealsLoader,
  createDealLoader,
  reportsLoader,
} from "./loaders";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    loader: rootLoader,
    children: [
      {
        index: true,
        element: <Navigate to="/clients" replace />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        loader: protectedLoader,
        children: [
          {
            path: "clients",
            loader: clientsLoader,
            element: <ClientsPage />,
          },
          {
            path: "services",
            loader: servicesLoader,
            element: <ServicesPage />,
          },
          {
            path: "discounts",
            loader: discountsLoader,
            element: <DiscountsPage />,
          },
          {
            path: "deals",
            loader: dealsLoader,
            element: <DealsPage />,
          },
          {
            path: "deals/create",
            loader: createDealLoader,
            element: <CreateDealPage />,
          },
          {
            path: "reports",
            loader: reportsLoader,
            element: <ReportsPage />,
          },
        ],
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
