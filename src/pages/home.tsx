import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, Clock, ShoppingBag, Star, Truck } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const featuredDishes = [
    {
      name: "Jollof Rice",
      description: "Nigerian party rice with rich tomato flavor",
      image: "🍛",
      price: "₦3,500",
    },
    {
      name: "Pounded Yam & Egusi",
      description: "Traditional soup with melon seeds",
      image: "🥘",
      price: "₦4,000",
    },
    {
      name: "Suya",
      description: "Spicy grilled meat skewers",
      image: "🍢",
      price: "₦2,500",
    },
    {
      name: "Pepper Soup",
      description: "Aromatic spicy broth with assorted meat",
      image: "🍲",
      price: "₦3,000",
    },
  ];

  const features = [
    {
      icon: Clock,
      title: "Fast Delivery",
      description: "Hot meals delivered in 45 minutes or less",
    },
    {
      icon: ChefHat,
      title: "Authentic Recipes",
      description: "Traditional Nigerian dishes made with care",
    },
    {
      icon: Star,
      title: "Premium Quality",
      description: "Fresh ingredients sourced daily",
    },
    {
      icon: Truck,
      title: "Island-Wide",
      description: "Delivering across Lagos",
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-b from-green-600 to-green-700 text-white py-20 md:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Authentic Nigerian Cuisine
            </h1>
            <p className="text-lg md:text-xl mb-8 text-green-50">
              Experience the rich flavors of Nigeria delivered fresh to your
              doorstep. From Jollof rice to pounded yam, we bring tradition to
              your table.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-white text-green-700 hover:bg-green-50"
              >
                <Link to="/menu">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  View Menu
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-green-800"
              >
                <Link to="/about">Learn More</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Naija Bites?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                  <feature.icon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Featured Dishes</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover our most popular traditional Nigerian dishes, prepared
              with authentic recipes and the freshest ingredients.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDishes.map((dish, index) => (
              <motion.div
                key={dish.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-lg border overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="aspect-square bg-gradient-to-br from-orange-100 to-green-100 flex items-center justify-center text-7xl">
                  {dish.image}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{dish.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {dish.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-green-600">
                      {dish.price}
                    </span>
                    <Button size="sm" asChild>
                      <Link to="/menu">Order</Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Button asChild size="lg" variant="outline">
              <Link to="/menu">See Full Menu</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-green-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Taste Authentic Nigeria?
          </h2>
          <p className="text-lg mb-8 text-green-50 max-w-2xl mx-auto">
            Order now and get your favorite dishes delivered hot and fresh.
            First-time customers get 10% off!
          </p>
          <Button
            asChild
            size="lg"
            className="bg-white text-green-700 hover:bg-green-50"
          >
            <Link to="/menu">
              <ShoppingBag className="mr-2 h-5 w-5" />
              Start Your Order
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
