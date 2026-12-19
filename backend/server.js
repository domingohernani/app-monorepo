import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

let todos = [
    { id: 1, text: 'Learn React arrow functions', completed: true },
    { id: 2, text: 'Style components with Tailwind CSS', completed: false },
];

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Get all todos
app.get('/api/todos', (req, res) => {
    const { filter = 'all' } = req.query;

    if (filter === 'active') {
        return res.json(todos.filter((t) => !t.completed));
    }
    if (filter === 'completed') {
        return res.json(todos.filter((t) => t.completed));
    }
    res.json(todos);
});

// Create a todo
app.post('/api/todos', (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
        return res.status(400).json({ error: 'Todo text is required.' });
    }

    const newTodo = {
        id: Date.now(),
        text,
        completed: false,
    };

    todos = [newTodo, ...todos];
    res.status(201).json(newTodo);
});

// Toggle or update a todo
app.patch('/api/todos/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = todos.find((t) => t.id === id);

    if (!existing) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    if (typeof req.body?.text === 'string') {
        const trimmed = req.body.text.trim();
        if (!trimmed) {
            return res.status(400).json({ error: 'Todo text cannot be empty.' });
        }
        existing.text = trimmed;
    }

    if (typeof req.body?.completed === 'boolean') {
        existing.completed = req.body.completed;
    }

    res.json(existing);
});

// Delete a todo
app.delete('/api/todos/:id', (req, res) => {
    const id = Number(req.params.id);
    const beforeCount = todos.length;
    todos = todos.filter((t) => t.id !== id);

    if (todos.length === beforeCount) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    res.status(204).send();
});

// Clear completed todos
app.delete('/api/todos', (req, res) => {
    todos = todos.filter((t) => !t.completed);
    res.json(todos);
});

app.listen(PORT, () => {
    console.log(`Todo API running on http://localhost:${PORT}`);
});