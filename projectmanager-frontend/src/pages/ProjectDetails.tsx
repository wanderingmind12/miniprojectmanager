import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTask, setEditingTask] = useState<any>(null);

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      setError("Failed to load project");
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/projects/${id}/tasks`);
      setTasks(res.data);
    } catch (err) {
      setError("Failed to load tasks");
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    try {
      const taskData: any = { 
        title, 
        description: description || "", 
        projectId: parseInt(id!)
      };
      
      // Only add dueDate if it's provided
      if (dueDate) {
        taskData.dueDate = new Date(dueDate).toISOString();
      }
      
      await api.post(`/projects/${id}/tasks`, taskData);
      setTitle("");
      setDescription("");
      setDueDate("");
      fetchTasks();
    } catch (err) {
      setError("Failed to add task");
    }
  };

  const updateTask = async (taskId: number, updatedTitle: string, updatedDescription: string, updatedDueDate: string) => {
    try {
      const updateData: any = { 
        title: updatedTitle, 
        description: updatedDescription,
        status: false // Default status, will be preserved by backend
      };
      
      // Only add dueDate if it's provided
      if (updatedDueDate) {
        updateData.dueDate = new Date(updatedDueDate).toISOString();
      }
      
      await api.put(`/tasks/${taskId}`, updateData);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
      console.error("Update error:", err);
    }
  };

  const startEditing = (task: any) => {
    setEditingTask({
      id: task.id,
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : ""
    });
  };

  const cancelEditing = () => {
    setEditingTask(null);
  };

  const toggleTask = async (taskId: number) => {
    try {
      await api.put(`/tasks/${taskId}/toggle`);
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchProject(), fetchTasks()]);
      setLoading(false);
    };
    loadData();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Navigation */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={() => navigate('/dashboard')} 
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
          }}
        >
          ← Back to Dashboard
        </button>
        <button 
          onClick={() => navigate(`/project/${id}/schedule`)} 
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#17a2b8', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
          }}
        >
          🧠 Smart Scheduler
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

      {/* Project Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1>{project?.title || `Project #${id}`}</h1>
        {project?.description && <p style={{ color: '#666', marginBottom: '10px' }}>{project.description}</p>}
        {project?.createdAt && (
          <p style={{ color: '#999', fontSize: '0.9em', margin: '0' }}>
            📅 Created: {new Date(project.createdAt).toLocaleString()}
          </p>
        )}
      </div>

      {/* Add Task Form */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Add New Task</h3>
        <form onSubmit={addTask} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input 
            placeholder="Enter task title..." 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            required
          />
          <textarea 
            placeholder="Enter task description (optional)..." 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '60px', resize: 'vertical' }}
          />
          <input 
            type="date"
            placeholder="Due date (optional)..." 
            value={dueDate} 
            onChange={(e) => setDueDate(e.target.value)}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          <button 
            type="submit" 
            style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', alignSelf: 'flex-start' }}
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
                  backgroundColor: task.status ? '#f8f9fa' : 'white'
                }}
              >
                {editingTask && editingTask.id === task.id ? (
                  // Edit Mode
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input
                      value={editingTask.title}
                      onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                      style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <textarea
                      value={editingTask.description}
                      onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                      style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '60px', resize: 'vertical' }}
                      placeholder="Task description..."
                    />
                    <input
                      type="date"
                      value={editingTask.dueDate}
                      onChange={(e) => setEditingTask({...editingTask, dueDate: e.target.value})}
                      style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => updateTask(task.id, editingTask.title, editingTask.description, editingTask.dueDate)}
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
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span
                        style={{ 
                          flex: 1,
                          textDecoration: task.status ? "line-through" : "none", 
                          cursor: "pointer",
                          color: task.status ? '#666' : 'black',
                          fontWeight: 'bold',
                          fontSize: '1.1em'
                        }}
                        onClick={() => toggleTask(task.id)}
                        title="Click to toggle completion"
                      >
                        {task.status ? '✅' : '⭕'} {task.title}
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
                    {task.description && (
                      <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.95em' }}>
                        {task.description}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '15px', fontSize: '0.85em', color: '#999' }}>
                      {task.createdAt && (
                        <span>📅 Created: {new Date(task.createdAt).toLocaleString()}</span>
                      )}
                      {task.dueDate && (
                        <span style={{ color: new Date(task.dueDate) < new Date() ? '#dc3545' : '#666' }}>
                          ⏰ Due: {new Date(task.dueDate).toLocaleDateString()}
                          {new Date(task.dueDate) < new Date() && ' (Overdue)'}
                        </span>
                      )}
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
