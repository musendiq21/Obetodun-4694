import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq, and } from "drizzle-orm";
import type { HonoContext } from "../types";
import { cartItems, menuItems } from "../db/schema";
import { authenticatedOnly } from "../middleware/auth";

export const cartRoutes = new Hono<HonoContext>()
  .use("*", authenticatedOnly)
  
  .get("/", async (c) => {
    const db = c.get("db");
    const user = c.get("user")!;
    
    const items = await db
      .select({
        id: cartItems.id,
        quantity: cartItems.quantity,
        specialInstructions: cartItems.specialInstructions,
        menuItem: menuItems,
      })
      .from(cartItems)
      .leftJoin(menuItems, eq(cartItems.menuItemId, menuItems.id))
      .where(eq(cartItems.userId, user.id));
    
    return c.json({ items });
  })
  
  .post(
    "/",
    zValidator(
      "json",
      z.object({
        menuItemId: z.string(),
        quantity: z.number().int().positive().default(1),
        specialInstructions: z.string().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const user = c.get("user")!;
      const data = c.req.valid("json");
      
      const menuItem = await db
        .select()
        .from(menuItems)
        .where(eq(menuItems.id, data.menuItemId))
        .limit(1);
      
      if (!menuItem.length || !menuItem[0].isAvailable) {
        return c.json({ error: "Menu item not available" }, 400);
      }
      
      const existing = await db
        .select()
        .from(cartItems)
        .where(
          and(
            eq(cartItems.userId, user.id),
            eq(cartItems.menuItemId, data.menuItemId)
          )
        )
        .limit(1);
      
      if (existing.length) {
        const result = await db
          .update(cartItems)
          .set({
            quantity: existing[0].quantity + data.quantity,
            specialInstructions: data.specialInstructions,
            updatedAt: new Date(),
          })
          .where(eq(cartItems.id, existing[0].id))
          .returning();
        
        return c.json({ item: result[0] });
      }
      
      const result = await db
        .insert(cartItems)
        .values({
          userId: user.id,
          menuItemId: data.menuItemId,
          quantity: data.quantity,
          specialInstructions: data.specialInstructions,
        })
        .returning();
      
      return c.json({ item: result[0] });
    }
  )
  
  .put(
    "/:id",
    zValidator(
      "json",
      z.object({
        quantity: z.number().int().positive(),
        specialInstructions: z.string().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const user = c.get("user")!;
      const id = c.req.param("id");
      const data = c.req.valid("json");
      
      const result = await db
        .update(cartItems)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(cartItems.id, id), eq(cartItems.userId, user.id)))
        .returning();
      
      if (!result.length) {
        return c.json({ error: "Cart item not found" }, 404);
      }
      
      return c.json({ item: result[0] });
    }
  )
  
  .delete("/:id", async (c) => {
    const db = c.get("db");
    const user = c.get("user")!;
    const id = c.req.param("id");
    
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, id), eq(cartItems.userId, user.id)));
    
    return c.json({ success: true });
  })
  
  .delete("/", async (c) => {
    const db = c.get("db");
    const user = c.get("user")!;
    
    await db.delete(cartItems).where(eq(cartItems.userId, user.id));
    
    return c.json({ success: true });
  });
