import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

interface ScheduleTask {
  title: string;
  estimatedHours: number;
  dueDate: string;
  dependencies: string[];
}

interface ScheduleResponse {
  recommendedOrder: string[];
  warnings: Array<{
    taskTitle: string;
    warning: string;
    severity: string;
  }>;
  totalEstimatedHours: number;
  earliestCompletionDate: string;
}

export default function SmartScheduler() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<ScheduleTask[]>([
    {
      title: "",
      estimatedHours: 0,
      dueDate: "",
      dependencies: []
    }
  ]);
  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addTask = () => {
    setTasks([...tasks, {
      title: "",
      estimatedHours: 0,
      dueDate: "",
      dependencies: []
    }]);
  };

  const removeTask = (index: number) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter((_, i) => i !== index));
    }
  };

  const updateTask = (index: number, field: keyof ScheduleTask, value: any) => {
    const updatedTasks = [...tasks];
    if (field === 'dependencies') {
      updatedTasks[index][field] = value.split(',').map((dep: string) => dep.trim()).filter((dep: string) => dep);
    } else {
      (updatedTasks[index] as any)[field] = value;
    }
    setTasks(updatedTasks);
  };

  const generateSchedule = async () => {
    setLoading(true);
    setError("");
    setSchedule(null);

    try {
      // Validate tasks
      const validTasks = tasks.filter(task => task.title.trim() && task.estimatedHours > 0 && task.dueDate);
      
      if (validTasks.length === 0) {
        setError("Please add at least one valid task with title, estimated hours, and due date.");
        setLoading(false);
        return;
      }

      const requestData = {
        tasks: validTasks.map(task => ({
          title: task.title,
          estimatedHours: parseInt(task.estimatedHours.toString()),
          dueDate: new Date(task.dueDate).toISOString(),
          dependencies: task.dependencies
        }))
      };

      const response = await api.post(`/v1/projects/${id}/schedule`, requestData);
      setSchedule(response.data.schedule);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to generate schedule");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = async () => {
    try {
      const response = await api.get(`/v1/projects/${id}/schedule/example`);
      setTasks(response.data.exampleRequest.tasks.map((task: any) => ({
        title: task.title,
        estimatedHours: task.estimatedHours,
        dueDate: task.dueDate.split('T')[0],
        dependencies: task.dependencies
      })));
    } catch (err) {
      setError("Failed to load example");
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return '#dc3545';
      case 'Warning': return '#ffc107';
      case 'Info': return '#17a2b8';
      default: return '#6c757d';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>🧠 Smart Scheduler</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => navigate(`/project/${id}`)}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#6c757d', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            ← Back to Project
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            🏠 Dashboard
          </button>
        </div>
      </div>

      <p style={{ color: '#666', marginBottom: '30px' }}>
        Plan your project tasks automatically based on dependencies and constraints. 
        The AI will generate an optimal execution order and highlight potential issues.
      </p>

      {/* Task Input Section */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>📋 Define Tasks</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={loadExample}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#28a745', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              📝 Load Example
            </button>
            <button 
              onClick={addTask}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              ➕ Add Task
            </button>
          </div>
        </div>

        {tasks.map((task, index) => (
          <div key={index} style={{ 
            display: 'grid', 
            gridTemplateColumns: '2fr 1fr 1fr 2fr auto', 
            gap: '10px', 
            marginBottom: '10px',
            alignItems: 'center',
            padding: '10px',
            border: '1px solid #eee',
            borderRadius: '4px'
          }}>
            <input
              placeholder="Task title"
              value={task.title}
              onChange={(e) => updateTask(index, 'title', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <input
              type="number"
              placeholder="Hours"
              value={task.estimatedHours || ''}
              onChange={(e) => updateTask(index, 'estimatedHours', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <input
              type="date"
              value={task.dueDate}
              onChange={(e) => updateTask(index, 'dueDate', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <input
              placeholder="Dependencies (comma-separated)"
              value={task.dependencies.join(', ')}
              onChange={(e) => updateTask(index, 'dependencies', e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <button
              onClick={() => removeTask(index)}
              disabled={tasks.length === 1}
              style={{ 
                padding: '8px', 
                backgroundColor: tasks.length === 1 ? '#ccc' : '#dc3545', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: tasks.length === 1 ? 'not-allowed' : 'pointer' 
              }}
            >
              🗑️
            </button>
          </div>
        ))}

        <button 
          onClick={generateSchedule}
          disabled={loading}
          style={{ 
            width: '100%',
            padding: '12px', 
            backgroundColor: loading ? '#ccc' : '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            marginTop: '20px'
          }}
        >
          {loading ? '🔄 Generating Schedule...' : '🧠 Generate Smart Schedule'}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          border: '1px solid #f5c6cb', 
          borderRadius: '4px', 
          marginBottom: '20px' 
        }}>
          ❌ {error}
        </div>
      )}

      {/* Schedule Results */}
      {schedule && (
        <div style={{ marginBottom: '30px' }}>
          {/* Recommended Order */}
          <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '20px' }}>
            <h3>🎯 Recommended Execution Order</h3>
            {schedule.recommendedOrder.length > 0 ? (
              <ol style={{ fontSize: '16px', lineHeight: '1.6' }}>
                {schedule.recommendedOrder.map((taskTitle, index) => (
                  <li key={index} style={{ 
                    padding: '8px', 
                    margin: '5px 0',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px'
                  }}>
                    {taskTitle}
                  </li>
                ))}
              </ol>
            ) : (
              <p style={{ color: '#dc3545' }}>❌ No valid schedule could be generated (likely due to circular dependencies)</p>
            )}
          </div>

          {/* Schedule Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            <div style={{ padding: '15px', backgroundColor: '#e7f3ff', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#0066cc' }}>Total Hours</h4>
              <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>{schedule.totalEstimatedHours}h</p>
            </div>
            <div style={{ padding: '15px', backgroundColor: '#f0f9ff', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#0066cc' }}>Completion Date</h4>
              <p style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                {new Date(schedule.earliestCompletionDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Warnings */}
          {schedule.warnings.length > 0 && (
            <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3>⚠️ Warnings & Recommendations</h3>
              {schedule.warnings.map((warning, index) => (
                <div key={index} style={{ 
                  padding: '10px', 
                  margin: '10px 0',
                  backgroundColor: '#fff3cd',
                  border: `1px solid ${getSeverityColor(warning.severity)}`,
                  borderRadius: '4px'
                }}>
                  <strong style={{ color: getSeverityColor(warning.severity) }}>
                    {warning.severity}: {warning.taskTitle}
                  </strong>
                  <p style={{ margin: '5px 0 0 0' }}>{warning.warning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
