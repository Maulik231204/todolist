import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import 'dotenv/config'

const app = express()



app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err))

// Schema
const TodoSchema = new mongoose.Schema({
    task: String,
    enum: ["Pending", "Running", "Completed", "Closed"],
    default: "Pending",
    completed: { type: Boolean, default: false }
})
    

const TodoModel = mongoose.model("todos", TodoSchema)

// CREATE TODO
app.post("/add", async (req, res) => {
    const task = req.body.task

    const newTodo = new TodoModel({
        task: task
    })

    await newTodo.save()

    res.json(newTodo)
})

// GET TODOS
app.get("/get", async (req, res) => {
    const todos = await TodoModel.find()

    res.json(todos)
})

// DELETE TODO
app.delete("/delete/:id", async (req, res) => {
    const id = req.params.id

    await TodoModel.findByIdAndDelete(id)

    res.json({
        message: "Deleted"
    })
})

// UPDATE TODO (mark as completed)
app.put("/update/:id", async (req, res) => {
    const id = req.params.id
    const { completed } = req.body

    await TodoModel.findByIdAndUpdate(id, { completed })

    res.json({
        message: "Updated"
    })
})

app.listen(3000, () => console.log("Server running on port 3000"))

app.listen(5000, () => {
    console.log("Server Running")
})