import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq, and, desc } from "drizzle-orm";
import type { HonoContext } from "../types";
import { categories, menuItems } from "../db/schema";
import { requireAdmin } from "../middleware/auth";

export const menuRoutes = new Hono<HonoContext>()
  .get("/categories", async (c) => {
    const db = c.get("db");
    const allCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(categories.displayOrder);
    return c.json({ categories: allCategories });
  })
  
  .get("/categories/:slug/items", async (c) => {
    const db = c.get("db");
    const slug = c.req.param("slug");
    
    const category = await db
      .select()
      .from(categories)
      .where(and(eq(categories.slug, slug), eq(categories.isActive, true)))
      .limit(1);
    
    if (!category.length) {
      return c.json({ error: "Category not found" }, 404);
    }
    
    const items = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.categoryId, category[0].id))
      .orderBy(menuItems.displayOrder);
    
    return c.json({ items });
  })
  
  .get("/items", async (c) => {
    const db = c.get("db");
    const items = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.isAvailable, true))
      .orderBy(desc(menuItems.createdAt));
    return c.json({ items });
  })
  
  .get("/items/:id", async (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    
    const item = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.id, id))
      .limit(1);
    
    if (!item.length) {
      return c.json({ error: "Item not found" }, 404);
    }
    
    return c.json({ item: item[0] });
  })
  
  .post(
    "/admin/categories",
    requireAdmin,
    zValidator(
      "json",
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        slug: z.string().min(1),
        displayOrder: z.number().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const data = c.req.valid("json");
      
      const result = await db.insert(categories).values(data).returning();
      return c.json({ category: result[0] });
    }
  )
  
  .put(
    "/admin/categories/:id",
    requireAdmin,
    zValidator(
      "json",
      z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        slug: z.string().min(1).optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const id = c.req.param("id");
      const data = c.req.valid("json");
      
      const result = await db
        .update(categories)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(categories.id, id))
        .returning();
      
      if (!result.length) {
        return c.json({ error: "Category not found" }, 404);
      }
      
      return c.json({ category: result[0] });
    }
  )
  
  .delete("/admin/categories/:id", requireAdmin, async (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    
    await db.delete(categories).where(eq(categories.id, id));
    return c.json({ success: true });
  })
  
  .post(
    "/admin/items",
    requireAdmin,
    zValidator(
      "json",
      z.object({
        categoryId: z.string(),
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.number().positive(),
        image: z.string().optional(),
        preparationTime: z.number().optional(),
        isSpicy: z.boolean().optional(),
        calories: z.number().optional(),
        displayOrder: z.number().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const data = c.req.valid("json");
      
      const result = await db.insert(menuItems).values(data).returning();
      return c.json({ item: result[0] });
    }
  )
  
  .put(
    "/admin/items/:id",
    requireAdmin,
    zValidator(
      "json",
      z.object({
        categoryId: z.string().optional(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        price: z.number().positive().optional(),
        image: z.string().optional(),
        isAvailable: z.boolean().optional(),
        preparationTime: z.number().optional(),
        isSpicy: z.boolean().optional(),
        calories: z.number().optional(),
        displayOrder: z.number().optional(),
      })
    ),
    async (c) => {
      const db = c.get("db");
      const id = c.req.param("id");
      const data = c.req.valid("json");
      
      const result = await db
        .update(menuItems)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(menuItems.id, id))
        .returning();
      
      if (!result.length) {
        return c.json({ error: "Item not found" }, 404);
      }
      
      return c.json({ item: result[0] });
    }
  )
  
  .delete("/admin/items/:id", requireAdmin, async (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    
    await db.delete(menuItems).where(eq(menuItems.id, id));
    return c.json({ success: true });
  });
