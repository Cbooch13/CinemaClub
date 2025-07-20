import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("ratings", "routes/ratings.tsx"),
    route("spinner", "routes/spinner.tsx")

] satisfies RouteConfig;
