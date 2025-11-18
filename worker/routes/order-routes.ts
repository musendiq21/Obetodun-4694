import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq, and, desc, sql } from "drizzle-orm";
import type { HonoContext } from "../types";
import { orders, orderItems, cartItems, menuItems, orderStatusHistory } from "../db/schema";
import { authenticatedOnly, requireAdmin } from "../middleware/auth";

function generateOrderNumber() {
  return `ORD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
}

export const orderRoutes = new Hono<HonoContext>()
  .use("*", authenticatedOnly)
  
  .get("/", async (c) => {
    const db = c.get("db");
    const user = c.get("user");
    
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, user.id))
      .orderBy(desc(orders.createdAt));
    
    return c.json({ orders: userOrders });
  })
  
  .get("/:id", async (c) => {
    const db = c.get("db");
    const user = c.get("user");
    const id = c.req.param("id");
    
    const order = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, user.id)))
      .limit(1);
    
    if (!order.length) {
      return c.json({ error: "Order not found" }, 404);
    }
    
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));
    
    const history = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, id))
      .orderBy(orderStatusHistory.createdAt);
    
    return c.json({ order: order[0], items, history });
  })
  
  .post(
    "/",
    zValidator(
      "json",
      z.object({
        deliveryAddress: z.string().min(1),
        deliveryPhone: z.string().min(1),
        deliveryInstructions: z.string().optional(),
        paymentMethod: z.string().optional(),
        promoCode: z.string().optional(),
        notes: z.string().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const user = c.get("user");
      const data = c.req.valid("json");
      
      const cart = await db
        .select({
          cartItem: cartItems,
          menuItem: menuItems,
        })
        .from(cartItems)
        .leftJoin(menuItems, eq(cartItems.menuItemId, menuItems.id))
        .where(eq(cartItems.userId, user.id));
      
      if (!cart.length) {
        return c.json({ error: "Cart is empty" }, 400);
      }
      
      let subtotal = 0;
      for (const item of cart) {
        if (item.menuItem) {
          subtotal += item.menuItem.price * item.cartItem.quantity;
        }
      }
      
      const deliveryFee = 500;
      const tax = subtotal * 0.05;
      const total = subtotal + deliveryFee + tax;
      
      const orderNumber = generateOrderNumber();
      const estimatedDeliveryTime = new Date();
      estimatedDeliveryTime.setMinutes(estimatedDeliveryTime.getMinutes() + 45);
      
      const [order] = await db
        .insert(orders)
        .values({
          userId: user.id,
          orderNumber,
          subtotal,
          deliveryFee,
          tax,
          total,
          deliveryAddress: data.deliveryAddress,
          deliveryPhone: data.deliveryPhone,
          deliveryInstructions: data.deliveryInstructions,
          paymentMethod: data.paymentMethod,
          promoCode: data.promoCode,
          notes: data.notes,
          estimatedDeliveryTime,
        })
        .returning();
      
      for (const item of cart) {
        if (item.menuItem) {
          await db.insert(orderItems).values({
            orderId: order.id,
            menuItemId: item.menuItem.id,
            name: item.menuItem.name,
            price: item.menuItem.price,
            quantity: item.cartItem.quantity,
            specialInstructions: item.cartItem.specialInstructions,
          });
        }
      }
      
      await db.insert(orderStatusHistory).values({
        orderId: order.id,
        status: "pending",
        notes: "Order placed",
        updatedBy: user.id,
      });
      
      await db.delete(cartItems).where(eq(cartItems.userId, user.id));
      
      return c.json({ order });
    }
  )
  
  .get("/admin/all", requireAdmin, async (c) => {
    const db = c.get("db");
    
    const allOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));
    
    return c.json({ orders: allOrders });
  })
  
  .put(
    "/admin/:id/status",
    requireAdmin,
    zValidator(
      "json",
      z.object({
        status: z.enum(["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]),
        notes: z.string().optional(),
        riderId: z.string().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const user = c.get("user");
      const id = c.req.param("id");
      const data = c.req.valid("json");
      
      const updateData: any = {
        status: data.status,
        updatedAt: new Date(),
      };
      
      if (data.riderId) {
        updateData.riderId = data.riderId;
      }
      
      if (data.status === "delivered") {
        updateData.deliveredAt = new Date();
        updateData.paymentStatus = "paid";
      }
      
      const result = await db
        .update(orders)
        .set(updateData)
        .where(eq(orders.id, id))
        .returning();
      
      if (!result.length) {
        return c.json({ error: "Order not found" }, 404);
      }
      
      await db.insert(orderStatusHistory).values({
        orderId: id,
        status: data.status,
        notes: data.notes || `Order status changed to ${data.status}`,
        updatedBy: user.id,
      });
      
      return c.json({ order: result[0] });
    }
  );
