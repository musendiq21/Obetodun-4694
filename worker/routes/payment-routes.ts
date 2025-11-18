import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import type { HonoContext } from "../types";
import { orders } from "../db/schema";
import { authenticatedOnly } from "../middleware/auth";

export const paymentRoutes = new Hono<HonoContext>()
  .use("*", authenticatedOnly)
  
  .post(
    "/initialize",
    zValidator(
      "json",
      z.object({
        orderId: z.string(),
        provider: z.enum(["paystack", "flutterwave"]),
        email: z.string().email(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const user = c.get("user")!;
      const data = c.req.valid("json");
      
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, data.orderId))
        .limit(1);
      
      if (!order.length || order[0].userId !== user.id) {
        return c.json({ error: "Order not found" }, 404);
      }
      
      if (order[0].paymentStatus === "paid") {
        return c.json({ error: "Order already paid" }, 400);
      }
      
      if (data.provider === "paystack") {
        const paystackSecretKey = c.env.PAYSTACK_SECRET_KEY;
        
        if (!paystackSecretKey) {
          return c.json({ error: "Payment provider not configured" }, 500);
        }
        
        const response = await fetch("https://api.paystack.co/transaction/initialize", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${paystackSecretKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: data.email,
            amount: Math.round(order[0].total * 100),
            reference: order[0].orderNumber,
            callback_url: `${c.env.APP_URL}/orders/${order[0].id}`,
            metadata: {
              order_id: order[0].id,
              user_id: user.id,
            },
          }),
        });
        
        const result = await response.json() as any;
        
        if (result.status) {
          await db
            .update(orders)
            .set({
              paymentReference: result.data.reference,
              paymentMethod: "paystack",
            })
            .where(eq(orders.id, data.orderId));
          
          return c.json({
            provider: "paystack",
            authorizationUrl: result.data.authorization_url,
            reference: result.data.reference,
          });
        }
        
        return c.json({ error: "Payment initialization failed" }, 500);
      }
      
      if (data.provider === "flutterwave") {
        const flutterwaveSecretKey = c.env.FLUTTERWAVE_SECRET_KEY;
        
        if (!flutterwaveSecretKey) {
          return c.json({ error: "Payment provider not configured" }, 500);
        }
        
        const response = await fetch("https://api.flutterwave.com/v3/payments", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${flutterwaveSecretKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tx_ref: order[0].orderNumber,
            amount: order[0].total,
            currency: "NGN",
            redirect_url: `${c.env.APP_URL}/orders/${order[0].id}`,
            customer: {
              email: data.email,
              name: user.name || user.email,
            },
            customizations: {
              title: "Naija Bites",
              description: `Payment for order ${order[0].orderNumber}`,
            },
            meta: {
              order_id: order[0].id,
              user_id: user.id,
            },
          }),
        });
        
        const result = await response.json() as any;
        
        if (result.status === "success") {
          await db
            .update(orders)
            .set({
              paymentReference: result.data.tx_ref,
              paymentMethod: "flutterwave",
            })
            .where(eq(orders.id, data.orderId));
          
          return c.json({
            provider: "flutterwave",
            authorizationUrl: result.data.link,
            reference: result.data.tx_ref,
          });
        }
        
        return c.json({ error: "Payment initialization failed" }, 500);
      }
      
      return c.json({ error: "Invalid payment provider" }, 400);
    }
  )
  
  .post(
    "/verify",
    zValidator(
      "json",
      z.object({
        reference: z.string(),
        provider: z.enum(["paystack", "flutterwave"]),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const data = c.req.valid("json");
      
      if (data.provider === "paystack") {
        const paystackSecretKey = c.env.PAYSTACK_SECRET_KEY;
        
        if (!paystackSecretKey) {
          return c.json({ error: "Payment provider not configured" }, 500);
        }
        
        const response = await fetch(
          `https://api.paystack.co/transaction/verify/${data.reference}`,
          {
            headers: {
              Authorization: `Bearer ${paystackSecretKey}`,
            },
          }
        );
        
        const result = await response.json() as any;
        
        if (result.status && result.data.status === "success") {
          const order = await db
            .select()
            .from(orders)
            .where(eq(orders.paymentReference, data.reference))
            .limit(1);
          
          if (order.length) {
            await db
              .update(orders)
              .set({
                paymentStatus: "paid",
                status: "confirmed",
              })
              .where(eq(orders.id, order[0].id));
            
            return c.json({ success: true, order: order[0] });
          }
        }
        
        return c.json({ error: "Payment verification failed" }, 400);
      }
      
      if (data.provider === "flutterwave") {
        const flutterwaveSecretKey = c.env.FLUTTERWAVE_SECRET_KEY;
        
        if (!flutterwaveSecretKey) {
          return c.json({ error: "Payment provider not configured" }, 500);
        }
        
        const response = await fetch(
          `https://api.flutterwave.com/v3/transactions/${data.reference}/verify`,
          {
            headers: {
              Authorization: `Bearer ${flutterwaveSecretKey}`,
            },
          }
        );
        
        const result = await response.json() as any;
        
        if (result.status === "success" && result.data.status === "successful") {
          const order = await db
            .select()
            .from(orders)
            .where(eq(orders.paymentReference, data.reference))
            .limit(1);
          
          if (order.length) {
            await db
              .update(orders)
              .set({
                paymentStatus: "paid",
                status: "confirmed",
              })
              .where(eq(orders.id, order[0].id));
            
            return c.json({ success: true, order: order[0] });
          }
        }
        
        return c.json({ error: "Payment verification failed" }, 400);
      }
      
      return c.json({ error: "Invalid payment provider" }, 400);
    }
  );
