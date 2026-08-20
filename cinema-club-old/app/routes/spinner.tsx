import type { Route } from "./+types/home";
import { SpinnerPage } from "../components/pages/spinner-page";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Account Page" },
        { name: "description", content: "User" },
    ];
}


export default function AccountRoute() {
    return <SpinnerPage />
}