import type { Route } from "./+types/home";
import { SignupPage } from "../components/pages/signup-page";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Signup Page" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function SignupRoute() {
  return <SignupPage />;
}
