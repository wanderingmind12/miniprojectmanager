import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface SimpleTask {
  id: string;
  description: string;
  isCompleted: boolean;
}

export default function SimpleTaskManager() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<SimpleTask[]>([]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTask, setEditingTask] = useState<SimpleTask | null>(null);

  const fetchTasks = async () => {
    try {
      const res = await api.get("/simple-tasks");
      setTasks(res.data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load tasks");
      setLoading(false);
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    
    try {
      await api.post("/simple-tasks", { description });
      setDescription("");
      fetchTasks();
    } catch (err) {
      setError("Failed to add task");
    }
  };

  const updateTask = async (id: string, updatedDescription: string, isCompleted: boolean) => {
    try {
      await api.put(`/simple-tasks/${id}`, { description: updatedDescription, isCompleted });
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const toggleTask = async (task: SimpleTask) => {
    try {
      await api.put(`/simple-tasks/${task.id}`, { 
        description: task.description, 
        isCompleted: !task.isCompleted 
      });
      fetchTasks();
    } catch (err) {
      setError("Failed to toggle task");
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await api.delete(`/simple-tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  const startEditing = (task: SimpleTask) => {
    setEditingTask({ ...task });
  };

  const cancelEditing = () => {
    setEditingTask(null);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>📝 Simple Task Manager</h1>
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            🏠 Project Manager
          </button>
          <button 
            onClick={() => navigate('/')}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <p style={{ color: '#666', marginBottom: '30px' }}>
        Assignment 1: Simple task manager with in-memory storage
      </p>

      {/* Add Task Form */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Add New Task</h3>
        <form onSubmit={addTask} style={{ display: 'flex', gap: '10px' }}>
          <input 
            placeholder="Enter task description..." 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            required
          />
          <button 
            type="submit" 
            style={{ padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Add Task
          </button>
        </form>
      </div>

      {/* Tasks List */}
      <div>
        <h3>Tasks ({tasks.length})</h3>
        {tasks.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No tasks yet. Add one above!</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {tasks.map((task) => (
              <li 
                key={task.id} 
                style={{ 
                  padding: '15px', 
                  margin: '10px 0', 
                  border: '1px solid #ddd', 
                  borderRadius: '8px',
                  backgroundColor: task.isCompleted ? '#f8f9fa' : 'white'
                }}
              >
                {editingTask && editingTask.id === task.id ? (
                  // Edit Mode
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      value={editingTask.description}
                      onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                      style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <input
                        type="checkbox"
                        checked={editingTask.isCompleted}
                        onChange={(e) => setEditingTask({...editingTask, isCompleted: e.target.checked})}
                      />
                      Completed
                    </label>
                    <button
                      onClick={() => updateTask(task.id, editingTask.description, editingTask.isCompleted)}
                      style={{ padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      ✅ Save
                    </button>
                    <button
                      onClick={cancelEditing}
                      style={{ padding: '6px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      ❌ Cancel
                    </button>
                  </div>
                ) : (
                  // View Mode
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span
                      style={{ 
                        flex: 1,
                        textDecoration: task.isCompleted ? "line-through" : "none", 
                        cursor: "pointer",
                        color: task.isCompleted ? '#666' : 'black',
                        fontSize: '1.1em'
                      }}
                      onClick={() => toggleTask(task)}
                      title="Click to toggle completion"
                    >
                      {task.isCompleted ? '✅' : '⭕'} {task.description}
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => startEditing(task)}
                        style={{ 
                          padding: '4px 8px', 
                          backgroundColor: '#007bff', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '4px', 
                          cursor: 'pointer',
                          fontSize: '0.9em'
                        }}
                        title="Edit task"
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        onClick={() => deleteTask(task.id)}
                        style={{ 
                          padding: '4px 8px', 
                          backgroundColor: '#dc3545', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '4px', 
                          cursor: 'pointer',
                          fontSize: '0.9em'
                        }}
                        title="Delete task"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
