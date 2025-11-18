CREATE TABLE `addresses` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`label` text NOT NULL,
	`full_address` text NOT NULL,
	`phone` text NOT NULL,
	`instructions` text,
	`is_default` integer DEFAULT false,
	`latitude` real,
	`longitude` real,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `cart_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`menu_item_id` text NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`special_instructions` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`slug` text NOT NULL,
	`display_order` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `menu_items` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`price` real NOT NULL,
	`image` text,
	`is_available` integer DEFAULT true,
	`preparation_time` integer DEFAULT 30,
	`is_spicy` integer DEFAULT false,
	`calories` integer,
	`display_order` integer DEFAULT 0,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`menu_item_id` text NOT NULL,
	`name` text NOT NULL,
	`price` real NOT NULL,
	`quantity` integer NOT NULL,
	`special_instructions` text,
	`created_at` integer,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `order_status_history` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`status` text NOT NULL,
	`notes` text,
	`updated_by` text,
	`created_at` integer,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`order_number` text NOT NULL,
	`status` text DEFAULT 'pending',
	`subtotal` real NOT NULL,
	`delivery_fee` real DEFAULT 0,
	`tax` real DEFAULT 0,
	`discount` real DEFAULT 0,
	`total` real NOT NULL,
	`payment_status` text DEFAULT 'pending',
	`payment_method` text,
	`payment_reference` text,
	`delivery_address` text NOT NULL,
	`delivery_phone` text NOT NULL,
	`delivery_instructions` text,
	`estimated_delivery_time` integer,
	`delivered_at` integer,
	`rider_id` text,
	`promo_code` text,
	`notes` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);--> statement-breakpoint
CREATE TABLE `promo_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`description` text,
	`discount_type` text NOT NULL,
	`discount_value` real NOT NULL,
	`min_order_amount` real DEFAULT 0,
	`max_discount` real,
	`usage_limit` integer,
	`used_count` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`valid_from` integer,
	`valid_until` integer,
	`created_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `promo_codes_code_unique` ON `promo_codes` (`code`);--> statement-breakpoint
CREATE TABLE `riders` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text,
	`vehicle_type` text,
	`vehicle_number` text,
	`is_active` integer DEFAULT true,
	`current_latitude` real,
	`current_longitude` real,
	`created_at` integer,
	`updated_at` integer
);
