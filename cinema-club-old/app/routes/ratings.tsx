import type { Route } from "./+types/home";
import { Toolbar } from "~/components/toolbar";
import { RatingsPage } from "~/components/pages/ratings-page";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cinema Club" },
    { name: "description", content: "Absolute Cinema" },
  ];
}

export default function RatingsRoute() {
  return <RatingsPage />;
}
