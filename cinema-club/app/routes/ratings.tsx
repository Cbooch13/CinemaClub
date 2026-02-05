import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { Toolbar } from "~/components/toolbar";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cinema Club" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function RatingsRoute() {
  return (
  <>
  <Toolbar />
  <div className="h-20" />
    <Welcome />
  </>
  );
}
