import { Hono } from "hono";
import type { HonoContext } from "../types";
import { categories, menuItems } from "../db/schema";
import { requireAdmin } from "../middleware/auth";

export const seedRoutes = new Hono<HonoContext>()
  .post("/", requireAdmin, async (c) => {
    const db = c.get("db");
    
    const categoryData = [
      { name: "Rice Dishes", slug: "rice-dishes", description: "Delicious Nigerian rice preparations", displayOrder: 1 },
      { name: "Soups & Swallow", slug: "soups-swallow", description: "Traditional Nigerian soups with swallow", displayOrder: 2 },
      { name: "Grills & Suya", slug: "grills-suya", description: "Grilled meats and Nigerian street food", displayOrder: 3 },
      { name: "Sides & Snacks", slug: "sides-snacks", description: "Perfect accompaniments and snacks", displayOrder: 4 },
      { name: "Drinks", slug: "drinks", description: "Refreshing Nigerian beverages", displayOrder: 5 },
    ];
    
    const insertedCategories = await db.insert(categories).values(categoryData).returning();
    
    const riceCategory = insertedCategories.find(c => c.slug === "rice-dishes")!;
    const soupsCategory = insertedCategories.find(c => c.slug === "soups-swallow")!;
    const grillsCategory = insertedCategories.find(c => c.slug === "grills-suya")!;
    const sidesCategory = insertedCategories.find(c => c.slug === "sides-snacks")!;
    const drinksCategory = insertedCategories.find(c => c.slug === "drinks")!;
    
    const menuData = [
      {
        categoryId: riceCategory.id,
        name: "Jollof Rice",
        description: "Nigeria's famous party rice cooked in a rich tomato sauce with spices",
        price: 2500,
        image: "/jollof-rice.png",
        preparationTime: 30,
        isSpicy: true,
        calories: 450,
        displayOrder: 1,
      },
      {
        categoryId: riceCategory.id,
        name: "Fried Rice",
        description: "Colorful mixed rice with vegetables and your choice of protein",
        price: 2500,
        image: "/fried-rice.png",
        preparationTime: 25,
        isSpicy: false,
        calories: 420,
        displayOrder: 2,
      },
      {
        categoryId: soupsCategory.id,
        name: "Egusi Soup with Pounded Yam",
        description: "Rich melon seed soup with assorted meat, served with pounded yam",
        price: 3500,
        image: "/egusi-soup.png",
        preparationTime: 45,
        isSpicy: true,
        calories: 650,
        displayOrder: 1,
      },
      {
        categoryId: soupsCategory.id,
        name: "Pounded Yam",
        description: "Smooth and stretchy Nigerian fufu, perfect with any soup",
        price: 1500,
        image: "/pounded-yam.png",
        preparationTime: 20,
        isSpicy: false,
        calories: 400,
        displayOrder: 2,
      },
      {
        categoryId: soupsCategory.id,
        name: "Amala with Ewedu",
        description: "Dark yam flour swallow served with jute leaf soup and stew",
        price: 3000,
        image: "/amala-ewedu.png",
        preparationTime: 35,
        isSpicy: true,
        calories: 500,
        displayOrder: 3,
      },
      {
        categoryId: grillsCategory.id,
        name: "Suya Skewers",
        description: "Spicy grilled beef skewers with Nigerian suya spice blend",
        price: 3000,
        image: "/suya-skewers.png",
        preparationTime: 25,
        isSpicy: true,
        calories: 380,
        displayOrder: 1,
      },
      {
        categoryId: grillsCategory.id,
        name: "Pepper Soup",
        description: "Hot and spicy Nigerian soup with goat meat and aromatic spices",
        price: 2800,
        image: "/pepper-soup.png",
        preparationTime: 40,
        isSpicy: true,
        calories: 320,
        displayOrder: 2,
      },
      {
        categoryId: sidesCategory.id,
        name: "Moi Moi",
        description: "Steamed bean pudding with eggs and fish",
        price: 1500,
        image: "/moi-moi.png",
        preparationTime: 35,
        isSpicy: false,
        calories: 250,
        displayOrder: 1,
      },
      {
        categoryId: sidesCategory.id,
        name: "Chin Chin",
        description: "Crunchy sweet fried snack, perfect for munching",
        price: 800,
        image: "/chin-chin.png",
        preparationTime: 5,
        isSpicy: false,
        calories: 180,
        displayOrder: 2,
      },
      {
        categoryId: drinksCategory.id,
        name: "Zobo Drink",
        description: "Refreshing hibiscus drink with ginger and pineapple",
        price: 600,
        image: "/zobo-drink.png",
        preparationTime: 5,
        isSpicy: false,
        calories: 80,
        displayOrder: 1,
      },
      {
        categoryId: drinksCategory.id,
        name: "Chapman",
        description: "Nigerian cocktail with mixed fruit juices and bitters",
        price: 800,
        image: "/chapman-drink.png",
        preparationTime: 5,
        isSpicy: false,
        calories: 120,
        displayOrder: 2,
      },
    ];
    
    await db.insert(menuItems).values(menuData);
    
    return c.json({ 
      success: true, 
      message: "Database seeded successfully",
      categoriesCreated: insertedCategories.length,
      menuItemsCreated: menuData.length
    });
  });
