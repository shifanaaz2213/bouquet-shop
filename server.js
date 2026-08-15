const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");

const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const Product = require("./models/Product");

dotenv.config();

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: "shibah-secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// API Routes
app.use("/api/products", productRoutes);

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* ===========================
   HOME PAGE
=========================== */

app.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.render("index", { products });
  } catch (err) {
    console.log(err);
    res.render("index", { products: [] });
  }
});

/* ===========================
   PRODUCT DETAILS
=========================== */

app.get("/product/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.send("Product not found");
    }

    res.render("product", { product });

  } catch (err) {
    console.log(err);
    res.send("Error loading product.");
  }
});

/* ===========================
   CART
=========================== */

app.get("/cart", (req, res) => {

  const cart = req.session.cart || [];

  let total = 0;

  cart.forEach(product => {
    total += product.price;
  });

  res.render("cart", {
    cart,
    total
  });

});

/* Add To Cart */

app.post("/cart/add/:id", async (req, res) => {

  try {

    const product = await Product.findById(req.params.id);

    if (!req.session.cart) {
      req.session.cart = [];
    }

    req.session.cart.push(product);

    res.redirect("/cart");

  } catch (err) {
    console.log(err);
    res.send("Unable to add product to cart.");
  }

});

/* Remove From Cart */

app.post("/cart/remove/:index", (req, res) => {

  const index = parseInt(req.params.index);

  if (req.session.cart) {
    req.session.cart.splice(index, 1);
  }

  res.redirect("/cart");

});

app.post("/admin/edit/:id", async (req, res) => {

    await Product.findByIdAndUpdate(req.params.id, {

        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
        stock: req.body.stock,
        image: req.body.image

    });

    res.redirect("/admin");

});

/* ===========================
   ADMIN PANEL
=========================== */

/* Admin Dashboard */

app.get("/admin", async (req, res) => {

  try {

    const products = await Product.find();

    res.render("admin", { products });

  } catch (err) {

    console.log(err);

    res.send("Unable to load admin page.");

  }

});

/* Add Product Page */

app.get("/admin/add", (req, res) => {

  res.render("addProduct");

});

/* Save Product */

app.post("/admin/add", async (req, res) => {

  try {

    console.log("Form Data:", req.body);

    const product = new Product({

      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      stock: req.body.stock,
      image: req.body.image

    });

    await product.save();

    console.log("✅ Product Saved Successfully!");

    res.redirect("/admin");

  } catch (err) {

    console.error("❌ Error Saving Product");
    console.error(err);

    res.send(err);

  }

});

/* ===========================
   SERVER
=========================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(`Server running on port ${PORT}`);

});