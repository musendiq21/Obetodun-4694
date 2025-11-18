import { Hono } from "hono";
import type { HonoContext } from "../types";
import { adminRoutes } from "./admin-routes";
import { aiRoutes } from "./ai-routes";
import { authRoutes } from "./auth-routes";
import { menuRoutes } from "./menu-routes";
import { cartRoutes } from "./cart-routes";
import { orderRoutes } from "./order-routes";
import { paymentRoutes } from "./payment-routes";
import { seedRoutes } from "./seed-routes";

export const apiRoutes = new Hono<HonoContext>()
.route("/admin", adminRoutes)
.route("/ai", aiRoutes)
.route("/auth", authRoutes)
.route("/menu", menuRoutes)
.route("/cart", cartRoutes)
.route("/orders", orderRoutes)
.route("/payments", paymentRoutes)
.route("/seed", seedRoutes)