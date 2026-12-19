import { useState } from 'react';

const MainPanel = () => {
    const [todos, setTodos] = useState([
        { id: 1, text: 'Learn React arrow functions', completed: true },
        { id: 2, text: 'Style components with Tailwind CSS', completed: false },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [filter, setFilter] = useState('all');

    const handleAddTodo = (e) => {
        e.preventDefault();
        const trimmed = inputValue.trim();
        if (!trimmed) return;

        const newTodo = {
            id: Date.now(),
            text: trimmed,
            completed: false,
        };

        setTodos((prev) => [newTodo, ...prev]);
        setInputValue('');
    };

    const handleToggleTodo = (id) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === id ? { ...todo, completed: !todo.completed } : todo
            )
        );
    };

    const handleDeleteTodo = (id) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
    };

    const handleClearCompleted = () => {
        setTodos((prev) => prev.filter((todo) => !todo.completed));
    };

    const filteredTodos = todos.filter((todo) => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
    });

    const activeCount = todos.filter((todo) => !todo.completed).length;

    return (
        <div className="min-h-screen py-10 px-4 flex justify-center items-start">
            <div className="w-full max-w-md rounded-2xl border border-current/15 shadow-lg p-6">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    Todo List
                </h1>

                {/* Input Form */}
                <form onSubmit={handleAddTodo} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="What needs to be done?"
                        className="flex-1 px-4 py-2 bg-transparent border border-current/25 rounded-lg focus:outline-none focus:ring-2 focus:ring-current/30"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 font-medium rounded-lg border border-current/30 bg-current/10 hover:bg-current/20 transition-colors cursor-pointer"
                    >
                        Add
                    </button>
                </form>

                {/* Filter Tabs */}
                <div className="flex justify-between items-center mb-4 border-b border-current/15 pb-3">
                    <div className="flex gap-2">
                        {['all', 'active', 'completed'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setFilter(tab)}
                                className={`px-3 py-1 text-sm font-medium rounded-md capitalize transition-all cursor-pointer ${filter === tab
                                    ? 'bg-current/15 border border-current/20 opacity-100'
                                    : 'opacity-60 hover:opacity-100 border border-transparent'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <span className="text-xs opacity-60">
                        {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
                    </span>
                </div>

                {/* Todo Items */}
                <ul className="space-y-2 mb-4">
                    {filteredTodos.length === 0 ? (
                        <li className="text-center py-6 opacity-50 text-sm">
                            No tasks found.
                        </li>
                    ) : (
                        filteredTodos.map((todo) => (
                            <li
                                key={todo.id}
                                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-current/15 hover:border-current/30 transition-colors"
                            >
                                <label className="flex items-center gap-3 flex-1 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={todo.completed}
                                        onChange={() => handleToggleTodo(todo.id)}
                                        className="w-4 h-4 accent-current cursor-pointer"
                                    />
                                    <span
                                        className={`text-sm break-all ${todo.completed ? 'line-through opacity-50' : ''
                                            }`}
                                    >
                                        {todo.text}
                                    </span>
                                </label>
                                <button
                                    onClick={() => handleDeleteTodo(todo.id)}
                                    className="opacity-60 hover:opacity-100 text-sm font-medium px-2 py-1 rounded hover:bg-current/10 transition-all cursor-pointer"
                                    aria-label="Delete task"
                                >
                                    Delete
                                </button>
                            </li>
                        ))
                    )}
                </ul>

                {/* Footer */}
                {todos.some((todo) => todo.completed) && (
                    <div className="flex justify-end pt-2 border-t border-current/15">
                        <button
                            onClick={handleClearCompleted}
                            className="text-xs opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                        >
                            Clear completed
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MainPanel;