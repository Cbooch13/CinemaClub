import type { Route } from "./+types/home";
import { MainPage } from "../components/pages/main-page";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Cinema Club" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function HomeRoute() {
  return <MainPage />;
}
