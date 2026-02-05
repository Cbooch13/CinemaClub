import type { Route } from "./+types/home";
import { LoginPage } from "../components/pages/login-page";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Login Page" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function LoginRoute() {
  return <LoginPage />;
}
