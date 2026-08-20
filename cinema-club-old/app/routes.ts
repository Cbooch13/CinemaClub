import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("ratings", "routes/ratings.tsx"),
    route("spinner", "routes/spinner.tsx"),
    route("account", "routes/account.tsx"),
    route("signup", "routes/signup.tsx"),
    route("login", "routes/login.tsx")

] satisfies RouteConfig;
