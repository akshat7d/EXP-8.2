// ===============================
// JWT Protected Routes Example
// ===============================

// Import dependencies
const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

// Create Express app
const app = express();
app.use(bodyParser.json());

// Secret key for signing JWT (in real apps, keep in .env file)
const JWT_SECRET = "mysecretkey123";

// Hardcoded sample user for simplicity
const user = {
  username: "admin",
  password: "password123",
};

// -------------------------------
// LOGIN ROUTE — issues JWT token
// -------------------------------
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Basic validation
  if (username === user.username && password === user.password) {
    // Create JWT token
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "Login successful", token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// --------------------------------
// JWT VERIFICATION MIDDLEWARE
// --------------------------------
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token missing or malformed" });
  }

  const token = authHeader.split(" ")[1]; // Extract token
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = decoded; // Attach decoded payload to request
    next();
  });
}

// --------------------------------
// PROTECTED ROUTE
// --------------------------------
app.get("/protected", verifyToken, (req, res) => {
  res.json({
    message: "Welcome to the protected route!",
    user: req.user,
  });
});

// --------------------------------
// PUBLIC ROUTE
// --------------------------------
app.get("/", (req, res) => {
  res.send("Public route — use /login to get a token.");
});

// --------------------------------
// START SERVER
// --------------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
