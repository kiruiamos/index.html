-- ============================================================================
-- ELDO CAKES — MySQL Relational Database Schema & Seed Data
-- Database: eldo_cakes_db
-- Note: In the AI Studio live preview, data is persisted via Firebase Firestore.
-- Use this schema.sql when deploying to a local or self-hosted MySQL 8+ server.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS eldo_cakes_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eldo_cakes_db;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quality_tiers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL,
  price_range_label VARCHAR(60) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cakes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  category_id INT NOT NULL,
  tier_id INT NOT NULL,
  flavor VARCHAR(120) NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cakes_category FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE,
  CONSTRAINT fk_cakes_tier FOREIGN KEY (tier_id) REFERENCES quality_tiers(id) ON UPDATE CASCADE,
  INDEX idx_cakes_category (category_id),
  INDEX idx_cakes_tier (tier_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cake_sizes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cake_id INT NOT NULL,
  size_label VARCHAR(40) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_sizes_cake FOREIGN KEY (cake_id) REFERENCES cakes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  email VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customers_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  customer_id INT NOT NULL,
  delivery_address VARCHAR(300) NOT NULL,
  delivery_date DATE NOT NULL,
  cake_message VARCHAR(150) DEFAULT '',
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Baking', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  cake_id INT NOT NULL,
  size_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_cake FOREIGN KEY (cake_id) REFERENCES cakes(id) ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_size FOREIGN KEY (size_id) REFERENCES cake_sizes(id) ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cake_id INT NOT NULL,
  reviewer_name VARCHAR(80) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_cake FOREIGN KEY (cake_id) REFERENCES cakes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('Unread', 'Read') NOT NULL DEFAULT 'Unread',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed Categories
INSERT INTO categories (id, name, description) VALUES
  (1, 'Birthday', 'Festive celebration cakes crafted for birthdays of every age.'),
  (2, 'Wedding', 'Multi-tiered showpieces tailored for unforgettable receptions.'),
  (3, 'Anniversary', 'Romantic flavors with refined floral and metallic finishes.'),
  (4, 'Cupcakes', 'Boxed gourmet cupcakes piped with signature buttercreams.'),
  (5, 'Chocolate', 'Rich Belgian and dark cocoa sponges layered with ganache.'),
  (6, 'Fruit Cakes', 'Bright tropical and Rift Valley berry cakes with light cream.'),
  (7, 'Custom/Theme Cakes', 'Bespoke sculpted and themed cakes built to your brief.'),
  (8, 'Vegan/Eggless', 'Plant-forward and eggless bakes with zero compromise on texture.');

-- Seed Quality Tiers
INSERT INTO quality_tiers (id, name, description, price_range_label) VALUES
  (1, 'Classic', 'Simple, affordable, good-quality ingredients', 'KES 800 - 1,800'),
  (2, 'Premium', 'Richer flavors, better decoration, premium ingredients', 'KES 2,000 - 4,500'),
  (3, 'Deluxe', 'Multi-layer, fondant or custom design, imported ingredients', 'KES 5,000 - 15,000');

-- Seed 24 Cakes across all categories and tiers
INSERT INTO cakes (id, name, description, category_id, tier_id, flavor, image_url, is_featured, is_available) VALUES
  (1, 'Raspberry Blush Macaron Celebration', 'Moist Madagascar vanilla sponge finished with raspberry-blush buttercream, white chocolate drip, and pastel French macarons.', 1, 2, 'Raspberry & Vanilla Bean', '/images/cake_birthday_confetti.jpg', TRUE, TRUE),
  (2, 'Belgian Truffle Ganache Drip', 'Three-layer dark chocolate fudge cake drenched in glossy 70% Belgian ganache and crowned with hand-rolled cocoa truffles.', 5, 2, 'Dark Belgian Chocolate', '/images/cake_velvet_chocolate.jpg', TRUE, TRUE),
  (3, 'Rift Valley Berry Mascarpone', 'Airy sponge layered with whipped vanilla mascarpone and topped with fresh glazed strawberries, blueberries, and passionfruit.', 6, 2, 'Strawberry & Passionfruit', '/images/cake_berry_fruit.jpg', TRUE, TRUE),
  (4, 'Ivory Rose Three-Tier Wedding', 'Hand-sculpted three-tier ivory fondant masterpiece adorned with cascading blush sugar roses and delicate edible gold leaf.', 2, 3, 'Champagne Vanilla & Lemon Curd', '/images/cake_luxury_wedding.jpg', TRUE, TRUE),
  (5, 'Artisanal Quartet Cupcake Box', 'Assorted gourmet cupcakes swirled with raspberry, soft lavender, mint cream, and sunny lemon frosting topped with fresh berries.', 4, 1, 'Assorted Berry, Lavender & Lemon', '/images/cake_gourmet_cupcakes.jpg', TRUE, TRUE),
  (6, 'Eldo Grand Berry Tiered Centerpiece', 'Our signature celebration centerpiece pairing raspberry cream and vanilla sponge tiers garnished with fresh berries and gold leaf.', 3, 3, 'Raspberry Rose & Vanilla Cream', '/images/hero_eldo_bakery.jpg', TRUE, TRUE),
  (7, 'Classic Vanilla Confetti Sponge', 'Light, cheerful everyday birthday cake folded with rainbow sprinkles and smooth whipped vanilla buttercream.', 1, 1, 'Classic Vanilla Sprinkle', 'svg:birthday-confetti', FALSE, TRUE),
  (8, 'Double Fudge Mocha Loaf', 'Rich espresso-kissed chocolate sponge coated in silky milk chocolate fudge frosting.', 5, 1, 'Chocolate Espresso', 'svg:chocolate-mocha', FALSE, TRUE),
  (9, 'Pineapple Coconut Sunshine', 'Golden sponge infused with sweet coastal pineapple compote and toasted coconut flakes.', 6, 1, 'Pineapple & Coconut', 'svg:fruit-pineapple', FALSE, TRUE),
  (10, 'Classic Red Velvet Cream Cheese', 'Tender crimson cocoa crumb paired with tangy whipped cream cheese icing.', 3, 1, 'Red Velvet', 'svg:anniversary-redvelvet', FALSE, TRUE),
  (11, 'Dozen Vanilla Bean Cupcakes', 'Twelve fluffy vanilla bean cupcakes piped with sunny yellow and blush buttercream rosettes.', 4, 1, 'Madagascar Vanilla', 'svg:cupcakes-sunny', FALSE, TRUE),
  (12, 'Eggless Banana Walnut Spice', 'Wholesome eggless banana cake lightly spiced with cinnamon and studded with roasted walnuts.', 8, 1, 'Spiced Banana & Walnut', 'svg:vegan-banana', FALSE, TRUE),
  (13, 'Salted Caramel Pecan Crunch', 'Brown sugar sponge layered with house-made salted caramel, praline buttercream, and toasted pecans.', 1, 2, 'Salted Caramel & Pecan', 'svg:birthday-caramel', FALSE, TRUE),
  (14, 'Ruby Raspberry Chocolate Mousse', 'Decadent chocolate sponge filled with tart raspberry coulis and airy dark chocolate mousse.', 5, 2, 'Dark Chocolate & Raspberry', 'svg:chocolate-raspberry', FALSE, TRUE),
  (15, 'Mango Passion Velvet Layer', 'Tropical Eldoret mango mousse and tangy passionfruit curd layered inside light chiffon sponge.', 6, 2, 'Mango & Passionfruit', 'svg:fruit-mango', FALSE, TRUE),
  (16, 'Lavender Honey Anniversary', 'Delicate culinary lavender sponge drizzled with highland wildflower honey and mascarpone frosting.', 3, 2, 'Lavender & Wildflower Honey', 'svg:anniversary-lavender', FALSE, TRUE),
  (17, 'Custom Safari Explorer Theme', 'Hand-painted fondant savanna landscape cake customized with edible wildlife toppers for unforgettable kids birthdays.', 7, 2, 'Chocolate & Vanilla Marble', 'svg:custom-safari', FALSE, TRUE),
  (18, 'Vegan Matcha Pistachio Dream', 'Plant-based ceremonial matcha and pistachio sponge frosted with velvety coconut-pistachio whip.', 8, 2, 'Matcha & Roasted Pistachio', 'svg:vegan-matcha', FALSE, TRUE),
  (19, 'Bespoke Two-Tier Galaxy Fondant', 'Hand-airbrushed midnight and lavender watercolor fondant cake with spun sugar crystals and metallic accents.', 7, 3, 'Cookies & Cream Belgian Fudge', 'svg:custom-galaxy', FALSE, TRUE),
  (20, 'Royal Gold Leaf Pearl Wedding', 'Four-tier architectural fondant wedding cake finished with pearl piping, wafer paper florals, and 24k edible gold leaf.', 2, 3, 'Almond Amaretto & White Chocolate', 'svg:wedding-royal', FALSE, TRUE),
  (21, 'Grand Chocolate Ferrero Tower', 'Multi-layer hazelnut praline sponge enrobed in roasted almond chocolate glaze and hazelnut truffles.', 5, 3, 'Hazelnut Praline Chocolate', 'svg:chocolate-ferrero', FALSE, TRUE),
  (22, 'Luxury Macaron Cupcake Tower', 'Twenty-four couture cupcakes arranged on a presentation tier topped with French macarons and gold leaf.', 4, 3, 'Strawberry Champagne & Pistachio', 'svg:cupcakes-tower', FALSE, TRUE),
  (23, 'Couture Sculpted Handbag Cake', 'Custom-carved fondant luxury handbag cake tailored in your chosen colors and monogram.', 7, 3, 'Red Velvet & White Ganache', 'svg:custom-couture', FALSE, TRUE),
  (24, 'Vegan Belgian Berry Symphony', 'Eggless and dairy-free dark chocolate ganache cake layered with organic raspberry compote and berries.', 8, 3, 'Dairy-Free Dark Chocolate & Berry', 'svg:vegan-berry', FALSE, TRUE);

INSERT INTO cake_sizes (cake_id, size_label, price) VALUES
  (1, '1kg', 2600.00), (1, '2kg', 4200.00),
  (2, '1kg', 2500.00), (2, '2kg', 4100.00),
  (3, '1kg', 2400.00), (3, '2kg', 3900.00),
  (4, '3kg', 8500.00), (4, '5kg', 14500.00),
  (5, 'Box of 6', 950.00), (5, 'Box of 12', 1750.00),
  (6, '2kg', 5800.00), (6, '4kg', 11200.00),
  (7, '1kg', 1350.00), (7, '2kg', 1800.00),
  (8, '1kg', 1450.00), (8, '2kg', 1800.00),
  (9, '1kg', 1200.00), (9, '1.5kg', 1650.00),
  (10, '1kg', 1500.00), (10, '2kg', 1800.00),
  (11, 'Box of 6', 800.00), (11, 'Box of 12', 1500.00),
  (12, '1kg', 1400.00), (12, '1.5kg', 1750.00),
  (13, '1kg', 2300.00), (13, '2kg', 3800.00),
  (14, '1kg', 2700.00), (14, '2kg', 4400.00),
  (15, '1kg', 2200.00), (15, '2kg', 3700.00),
  (16, '1kg', 2600.00), (16, '2kg', 4300.00),
  (17, '1.5kg', 3200.00), (17, '2.5kg', 4500.00),
  (18, '1kg', 2500.00), (18, '2kg', 4200.00),
  (19, '2kg', 5400.00), (19, '3kg', 7800.00),
  (20, '4kg', 10500.00), (20, '6kg', 15000.00),
  (21, '2kg', 5200.00), (21, '3kg', 7400.00),
  (22, '24 Cupcakes', 5500.00), (22, '48 Cupcakes', 9800.00),
  (23, '2.5kg', 6800.00), (23, '4kg', 10800.00),
  (24, '2kg', 5000.00), (24, '3kg', 7200.00);
