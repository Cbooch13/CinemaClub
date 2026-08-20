import type { Route } from "./+types/home";
import { AccountPage } from "../components/pages/account-page";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Account Page" },
        { name: "description", content: "User" },
    ];
}


export default function AccountRoute() {
    return <AccountPage />
}
