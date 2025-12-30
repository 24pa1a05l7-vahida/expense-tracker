require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Expense = require("./models/Expense");
const authMiddleware = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;


// Middlewares
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Test route
app.get("/", (req, res) => {
    res.send("Backend server is running");
});

// ================= AUTH ROUTES =================

// SIGNUP
app.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.json({ message: "Signup successful" });

    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ message: "Server error" });
    }
});


// LOGIN
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.json({ message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// ================= DASHBOARD =================

app.get("/dashboard", authMiddleware, (req, res) => {
    res.json({
        message: "Welcome to your dashboard",
        userId: req.userId
    });
});

// ================= EXPENSE ROUTES (MISSING PART) =================

// ADD EXPENSE
app.post("/expenses", authMiddleware, async (req, res) => {
    console.log("POST /expenses called");
    console.log("User ID:", req.userId);

    const { title, amount, category } = req.body;

    try {
        const newExpense = new Expense({
            title,
            amount,
            category,
            userId: req.userId
        });

        await newExpense.save();
        console.log("Expense saved");

        res.json({ message: "Expense added successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// GET EXPENSES
app.get("/expenses", authMiddleware, async (req, res) => {
    try {
        const expenses = await Expense.find({ userId: req.userId });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// DELETE EXPENSE
app.delete("/expenses/:id", authMiddleware, async (req, res) => {
    try {
        await Expense.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        res.json({ message: "Expense deleted" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE EXPENSE
app.put("/expenses/:id", authMiddleware, async (req, res) => {
    const { title, amount, category } = req.body;

    try {
        await Expense.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { title, amount, category }
        );

        res.json({ message: "Expense updated" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
