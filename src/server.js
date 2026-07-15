import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key'

mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err))

// User Schema
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, default: "" },
    bio: { type: String, default: "" },
    profilePic: { type: String, default: "https://via.placeholder.com/150" }
})

const UserModel = mongoose.model("users", UserSchema)

// Todo Schema
const TodoSchema = new mongoose.Schema({
    task: String,
    status: {
        type: String,
        enum: ["Pending", "Running", "Completed", "Closed"],
        default: "Pending"
    },

    assignedTo: {
        type: String,
        default: ""
    },

    dueDate: {
        type: String,
        default: () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    },

    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' }
})

const TodoModel = mongoose.model("todos", TodoSchema)

// AUTH ROUTES
app.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = new UserModel({ username, email, password: hashedPassword })
        await newUser.save()
        res.json({ message: "User registered successfully" })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await UserModel.findOne({ email })
        if (!user) return res.status(404).json({ message: "User not found" })

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" })

        const token = jwt.sign({ id: user._id }, JWT_SECRET)
        res.json({ token, user: { id: user._id, username: user.username, email: user.email, name: user.name, bio: user.bio, profilePic: user.profilePic } })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// PROFILE ROUTES
app.get("/profile/:id", async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id)
        res.json(user)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.put("/profile/update/:id", async (req, res) => {
    try {
        const { name, bio, profilePic } = req.body
        const user = await UserModel.findByIdAndUpdate(req.params.id, { name, bio, profilePic }, { new: true })
        res.json(user)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// TODO ROUTES (User Specific)
app.post("/add", async (req, res) => {
    const { task, userId, assignedTo, dueDate } = req.body
    const newTodo = new TodoModel({ 
        task, 
        userId, 
        assignedTo: assignedTo || "Maulik",
        dueDate: dueDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: "Pending" 
    })
    await newTodo.save()
    res.json(newTodo)
})

app.get("/get/:userId", async (req, res) => {
    const todos = await TodoModel.find({ userId: req.params.userId })
    res.json(todos)
})

app.delete("/delete/:id", async (req, res) => {
    await TodoModel.findByIdAndDelete(req.params.id)
    res.json({ message: "Deleted" })
})

app.put("/update/:id", async (req, res) => {
    const { status } = req.body
    await TodoModel.findByIdAndUpdate(req.params.id, { status })
    res.json({ message: "Updated" })
})

app.get('/users', async (req, res) => {
    const users = await UserModel.find({}, 'username name profilePic email')
    res.json(users)
})

app.listen(3000, () => console.log("Server running on port 3000"))
