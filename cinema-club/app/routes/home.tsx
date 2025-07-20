import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { MainPage } from "../components/main-page";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cinema Club" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function Home() {
  return <MainPage />;
}
