import { useEffect, useState } from 'react';

const API_URL = `${import.meta.env.VITE_API_URL}/api/todos`;

const MainPanel = () => {
    const [todos, setTodos] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [filter, setFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchTodos = async () => {
            setIsLoading(true);
            setError('');

            try {
                const res = await fetch(`${API_URL}?filter=${filter}`, {
                    signal: controller.signal,
                });
                if (!res.ok) throw new Error('Failed to load todos.');
                const data = await res.json();
                setTodos(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Could not reach the backend.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        fetchTodos();
        return () => controller.abort();
    }, [filter]);

    const handleAddTodo = async (e) => {
        e.preventDefault();
        const trimmed = inputValue.trim();
        if (!trimmed) return;

        setError('');
        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: trimmed }),
            });
            if (!res.ok) throw new Error('Failed to add todo.');

            const created = await res.json();
            if (filter !== 'completed') {
                setTodos((prev) => [created, ...prev]);
            }
            setInputValue('');
        } catch (err) {
            setError(err.message || 'Could not add todo.');
        }
    };

    const handleToggleTodo = async (todo) => {
        setError('');
        try {
            const res = await fetch(`${API_URL}/${todo.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !todo.completed }),
            });
            if (!res.ok) throw new Error('Failed to update todo.');

            const updated = await res.json();
            setTodos((prev) => {
                if (filter === 'active' && updated.completed) {
                    return prev.filter((item) => item.id !== todo.id);
                }
                if (filter === 'completed' && !updated.completed) {
                    return prev.filter((item) => item.id !== todo.id);
                }
                return prev.map((item) => (item.id === todo.id ? updated : item));
            });
        } catch (err) {
            setError(err.message || 'Could not update todo.');
        }
    };

    const handleDeleteTodo = async (id) => {
        setError('');
        try {
            const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete todo.');

            setTodos((prev) => prev.filter((todo) => todo.id !== id));
        } catch (err) {
            setError(err.message || 'Could not delete todo.');
        }
    };

    const handleClearCompleted = async () => {
        setError('');
        try {
            const res = await fetch(API_URL, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to clear completed todos.');

            const remaining = await res.json();
            setTodos(
                filter === 'active'
                    ? remaining.filter((todo) => !todo.completed)
                    : filter === 'completed'
                        ? []
                        : remaining
            );
        } catch (err) {
            setError(err.message || 'Could not clear completed todos.');
        }
    };

    const activeCount = todos.filter((todo) => !todo.completed).length;

    return (
        <div className="min-h-screen py-10 px-4 flex justify-center items-start">
            <div className="w-full max-w-md rounded-2xl border border-current/15 shadow-lg p-6">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    Todo List
                </h1>

                {error && (
                    <div className="mb-4 px-3 py-2 text-sm rounded-lg border border-current/30 bg-current/10">
                        {error}
                    </div>
                )}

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
                    {isLoading ? (
                        <li className="text-center py-6 opacity-50 text-sm">
                            Loading tasks...
                        </li>
                    ) : todos.length === 0 ? (
                        <li className="text-center py-6 opacity-50 text-sm">
                            No tasks found.
                        </li>
                    ) : (
                        todos.map((todo) => (
                            <li
                                key={todo.id}
                                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-current/15 hover:border-current/30 transition-colors"
                            >
                                <label className="flex items-center gap-3 flex-1 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={todo.completed}
                                        onChange={() => handleToggleTodo(todo)}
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