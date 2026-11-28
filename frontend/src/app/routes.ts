import { createBrowserRouter, redirect } from "react-router";
import GlobalLayout from "./components/GlobalLayout";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectHistory from "./pages/ProjectHistory";
import ProjectDetail from "./pages/ProjectDetail";
import Tasks from "./pages/Tasks";
import Members from "./pages/Members";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserFind from "./pages/UserFind";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/",
    Component: GlobalLayout,
    loader: () => {
      const token = sessionStorage.getItem("token");
      if (!token) {
        return redirect("/login");
      }
      return null;
    },
    children: [
      {
        index: true,
        Component: Dashboard,
      },
      {
        path: "projects",
        Component: Projects,
      },
      {
        path: "projects/history",
        Component: ProjectHistory,
      },
      {
        path: "projects/:id",
        Component: ProjectDetail,
      },
      {
        path: "tasks",
        Component: Tasks,
      },
      {
        path: "members",
        Component: Members,
      },
      {
        path: "notifications",
        Component: Notifications,
      },
      {
        path: "settings",
        Component: Settings,
      },
      {
        path: "user-find", 
        Component: UserFind,
      },
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);