import { useState, useEffect, useMemo } from 'react';

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('created'); // created, priority, status, dueDate
  const [dueDateFilter, setDueDateFilter] = useState('All'); // All, Today, ThisWeek, Overdue
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [newTaskCategory, setNewTaskCategory] = useState('Personal');

  // Define available categories with colors
  const categories = [
    { name: 'Personal', color: '#4a9eff' },
    { name: 'Work', color: '#28a745' },
    { name: 'Health', color: '#dc3545' },
    { name: 'Learning', color: '#ffc107' },
    { name: 'Finance', color: '#6f42c1' },
    { name: 'Travel', color: '#fd7e14' },
    { name: 'Other', color: '#6c757d' }
  ];

  // Load tasks and theme from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('todo-tasks');
    const savedTheme = localStorage.getItem('todo-dark-mode');

    if (savedTasks) {
      let loadedTasks = JSON.parse(savedTasks);
      // Migrate existing tasks to include priority and category if missing
      loadedTasks = loadedTasks.map(task => ({
        ...task,
        priority: task.priority || 'Medium', // Default priority for existing tasks
        category: task.category || 'Personal' // Default category for existing tasks
      }));
      setTasks(loadedTasks);
    }
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('todo-dark-mode', JSON.stringify(darkMode));
  }, [darkMode]);

    // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      const matchesSearch = task.text.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'All' || task.category === categoryFilter;

      // Due date filtering
      let matchesDueDate = true;
      if (dueDateFilter !== 'All') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!task.dueDate) {
          matchesDueDate = false; // No due date doesn't match specific filters
        } else {
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          switch (dueDateFilter) {
            case 'Today':
              matchesDueDate = dueDate.getTime() === today.getTime();
              break;
            case 'ThisWeek':
              const weekFromNow = new Date(today);
              weekFromNow.setDate(today.getDate() + 7);
              matchesDueDate = dueDate >= today && dueDate <= weekFromNow;
              break;
            case 'Overdue':
              matchesDueDate = dueDate < today && task.status !== 'Done';
              break;
          }
        }
      }

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesDueDate;
    });

    // Sort tasks
    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      } else if (sortBy === 'status') {
        const statusOrder = { 'To Do': 1, 'In Progress': 2, 'In Review': 3, 'Done': 4 };
        return statusOrder[a.status] - statusOrder[b.status];
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      } else {
        // created (default) - newer first
        return b.id - a.id;
      }
    });

    return filtered;
  }, [tasks, searchTerm, statusFilter, priorityFilter, categoryFilter, dueDateFilter, sortBy]);

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([...tasks, {
        id: Date.now(),
        text: newTask,
        status: 'To Do',
        priority: 'Medium',
        category: newTaskCategory,
        dueDate: null // No due date by default
      }]);
      setNewTask('');
    }
  };

  const updateStatus = (id, status) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, status } : task));
  };

  const updatePriority = (id, priority) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, priority } : task));
  };

  const updateDueDate = (id, dueDate) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, dueDate } : task));
  };

  const updateCategory = (id, category) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, category } : task));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
    setDueDateFilter('All');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'High': return '🔴';
      case 'Medium': return '🟡';
      case 'Low': return '🟢';
      default: return '⚪';
    }
  };

  const getCategoryColor = (categoryName) => {
    const category = categories.find(cat => cat.name === categoryName);
    return category ? category.color : '#6c757d';
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    return date.toLocaleDateString();
  };

  return (
    <div className={darkMode ? 'dark' : 'light'}>
      <style jsx global>{`
        :root {
          --bg-color: #f5f5f5;
          --text-color: #333;
          --card-bg: white;
          --border-color: #ddd;
          --button-bg: #007bff;
          --button-text: white;
          --input-bg: white;
          --input-border: #ccc;
        }

        .dark {
          --bg-color: #1a1a1a;
          --text-color: #e0e0e0;
          --card-bg: #2d2d2d;
          --border-color: #444;
          --button-bg: #4a9eff;
          --button-text: white;
          --input-bg: #333;
          --input-border: #555;
        }

        body {
          background-color: var(--bg-color);
          color: var(--text-color);
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .toggle-btn {
          background: var(--button-bg);
          color: var(--button-text);
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          transition: background-color 0.3s ease;
        }

        .toggle-btn:hover {
          opacity: 0.8;
        }

        .input-group {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .input-field {
          flex: 1;
          padding: 10px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background-color: var(--input-bg);
          color: var(--text-color);
        }

        .add-btn {
          background: var(--button-bg);
          color: var(--button-text);
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
        }

        .task-list {
          list-style: none;
          padding: 0;
        }

        .task-item {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .task-content {
          flex: 1;
        }

        .task-text {
          margin: 0 0 8px 0;
          font-weight: 500;
        }

        .task-controls {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .status-select {
          padding: 4px 8px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background: var(--input-bg);
          color: var(--text-color);
        }

        .delete-btn {
          background: #dc3545;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
        }

        .filters-section {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
          align-items: center;
          flex-wrap: wrap;
        }

        .search-input {
          flex: 1;
          min-width: 200px;
          padding: 8px 12px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background-color: var(--input-bg);
          color: var(--text-color);
        }

        .filter-select {
          padding: 8px 12px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background: var(--input-bg);
          color: var(--text-color);
        }

        .sort-select {
          padding: 8px 12px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background: var(--input-bg);
          color: var(--text-color);
        }

        .clear-btn {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
        }

        .clear-btn:hover {
          background: #5a6268;
        }

        .results-count {
          font-size: 14px;
          color: var(--text-color);
          opacity: 0.7;
          margin-bottom: 10px;
        }

        .priority-indicator {
          display: inline-block;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-right: 8px;
          vertical-align: middle;
        }

        .category-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: bold;
          margin-left: 8px;
          color: white;
        }

        .due-date {
          font-size: 14px;
          color: var(--text-color);
          opacity: 0.8;
          margin-top: 4px;
        }

        .overdue {
          color: #dc3545 !important;
          font-weight: bold;
        }

        .due-soon {
          color: #fd7e14;
          font-weight: bold;
        }

        .task-item.overdue {
          border-left: 4px solid #dc3545;
          background: rgba(220, 53, 69, 0.1);
        }

        .date-input {
          padding: 4px 8px;
          border: 1px solid var(--input-border);
          border-radius: 4px;
          background: var(--input-bg);
          color: var(--text-color);
          font-size: 14px;
        }
      `}</style>

      <div className="container">
        <div className="header">
          <h1>To-Do App</h1>
          <button className="toggle-btn" onClick={toggleDarkMode}>
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>

        <div className="input-group">
          <input
            type="text"
            className="input-field"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task"
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
          />
          <select
            className="filter-select"
            value={newTaskCategory}
            onChange={(e) => setNewTaskCategory(e.target.value)}
            style={{ minWidth: '120px' }}
          >
            {categories.map(cat => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <button className="add-btn" onClick={addTask}>Add Task</button>
        </div>

        <div className="filters-section">
          <input
            type="text"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="🔍 Search tasks..."
          />
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Done">Done</option>
          </select>
          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(cat => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value)}
          >
            <option value="All">All Dates</option>
            <option value="Today">Due Today</option>
            <option value="ThisWeek">Due This Week</option>
            <option value="Overdue">Overdue</option>
          </select>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="created">Sort: Newest</option>
            <option value="priority">Sort: Priority</option>
            <option value="status">Sort: Status</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>
          {(searchTerm || statusFilter !== 'All' || priorityFilter !== 'All' || categoryFilter !== 'All' || dueDateFilter !== 'All') && (
            <button className="clear-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        <div className="results-count">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>

        <ul className="task-list">
          {filteredTasks.map(task => (
            <li key={task.id} className={`task-item ${isOverdue(task.dueDate) && task.status !== 'Done' ? 'overdue' : ''}`}>
              <div className="task-content">
                <p className="task-text">
                  <span
                    className="priority-indicator"
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                    title={`Priority: ${task.priority}`}
                  ></span>
                  {task.text}
                  <span
                    className="priority-badge"
                    style={{
                      backgroundColor: getPriorityColor(task.priority),
                      color: task.priority === 'Medium' ? '#000' : '#fff'
                    }}
                  >
                    {getPriorityIcon(task.priority)} {task.priority}
                  </span>
                  <span
                    className="category-badge"
                    style={{ backgroundColor: getCategoryColor(task.category) }}
                  >
                    📁 {task.category}
                  </span>
                </p>
                {task.dueDate && (
                  <div className={`due-date ${isOverdue(task.dueDate) && task.status !== 'Done' ? 'overdue' : ''}`}>
                    📅 Due: {formatDueDate(task.dueDate)}
                    {isOverdue(task.dueDate) && task.status !== 'Done' && ' (OVERDUE)'}
                  </div>
                )}
              </div>
              <div className="task-controls">
                <select
                  className="status-select"
                  value={task.status}
                  onChange={(e) => updateStatus(task.id, e.target.value)}
                >
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>In Review</option>
                  <option>Done</option>
                </select>
                <select
                  className="status-select"
                  value={task.priority}
                  onChange={(e) => updatePriority(task.id, e.target.value)}
                  style={{ marginLeft: '8px' }}
                >
                  <option value="High">🔴 High</option>
                  <option value="Medium">🟡 Medium</option>
                  <option value="Low">🟢 Low</option>
                </select>
                <select
                  className="status-select"
                  value={task.category}
                  onChange={(e) => updateCategory(task.id, e.target.value)}
                  style={{ marginLeft: '8px', minWidth: '100px' }}
                >
                  {categories.map(cat => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="date-input"
                  value={task.dueDate || ''}
                  onChange={(e) => updateDueDate(task.id, e.target.value || null)}
                  style={{ marginLeft: '8px' }}
                />
                <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>

        {filteredTasks.length === 0 && tasks.length > 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-color)', opacity: 0.6 }}>
            No tasks match your search. Try adjusting your filters! 🔍
          </p>
        )}

        {tasks.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-color)', opacity: 0.6 }}>
            No tasks yet. Add one above! 📝
          </p>
        )}
      </div>
    </div>
  );
}
