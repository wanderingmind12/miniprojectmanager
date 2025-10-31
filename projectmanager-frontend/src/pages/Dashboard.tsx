import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface Task {
  id: number;
  title: string;
  description: string;
  status: boolean;
  projectId: number;
}

interface Project {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  tasks: Task[];
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch all projects for the logged-in user
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
      alert("Failed to load projects. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Create a new project
  const createProject = async () => {
    if (!newProjectTitle.trim()) return alert("Project title is required.");
    try {
      await api.post("/projects", {
        title: newProjectTitle,
        description: newProjectDescription,
      });
      setNewProjectTitle("");
      setNewProjectDescription("");
      fetchProjects();
    } catch (error) {
      console.error("Error creating project:", error);
      alert("Failed to create project.");
    }
  };

  // 🔹 Navigate to project details
  const viewProject = (projectId: number) => {
    navigate(`/project/${projectId}`);
  };

  // 🔹 Logout function
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // 🔹 Delete a project
  const deleteProject = async (projectId: number) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await api.delete(`/projects/${projectId}`);
      fetchProjects();
    } catch (error) {
      console.error("Error deleting project:", error);
      alert("Failed to delete project.");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div style={{ padding: "30px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto" }}>
      {/* Header with logout */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h1>📋 Project Manager Dashboard</h1>
        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            onClick={() => navigate('/simple-tasks')}
            style={{ 
              padding: "8px 16px", 
              backgroundColor: "#28a745", 
              color: "white", 
              border: "none", 
              borderRadius: "4px", 
              cursor: "pointer" 
            }}
          >
            📝 Simple Tasks
          </button>
          <button 
            onClick={logout}
            style={{ 
              padding: "8px 16px", 
              backgroundColor: "#dc3545", 
              color: "white", 
              border: "none", 
              borderRadius: "4px", 
              cursor: "pointer" 
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Create New Project Section */}
      <div style={{ marginBottom: "40px", padding: "20px", border: "1px solid #ddd", borderRadius: "8px", backgroundColor: "#f8f9fa" }}>
        <h3>Create New Project</h3>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="Project Title (required)"
            value={newProjectTitle}
            onChange={(e) => setNewProjectTitle(e.target.value)}
            style={{ flex: 1, padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
            required
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={newProjectDescription}
            onChange={(e) => setNewProjectDescription(e.target.value)}
            style={{ flex: 1, padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
          />
          <button 
            onClick={createProject}
            style={{ 
              padding: "8px 16px", 
              backgroundColor: "#28a745", 
              color: "white", 
              border: "none", 
              borderRadius: "4px", 
              cursor: "pointer" 
            }}
          >
            Add Project
          </button>
        </div>
      </div>

      {/* Projects List */}
      <div>
        <h2>Your Projects ({projects.length})</h2>
        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <p style={{ color: "#666", fontStyle: "italic" }}>No projects yet. Create one above!</p>
        ) : (
          <div style={{ display: "grid", gap: "15px", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {projects.map((project) => (
              <div
                key={project.id}
                style={{
                  padding: "20px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  backgroundColor: "white",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}
              >
                <h3 style={{ margin: "0 0 10px 0", color: "#333" }}>{project.title}</h3>
                {project.description && (
                  <p style={{ color: "#666", margin: "0 0 10px 0" }}>{project.description}</p>
                )}
                <p style={{ color: "#999", fontSize: "0.9em", margin: "0 0 15px 0" }}>
                  📅 Created: {new Date(project.createdAt).toLocaleDateString()}
                </p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => viewProject(project.id)}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    📝 Manage Tasks
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteProject(project.id);
                    }}
                    style={{
                      padding: "8px 12px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
