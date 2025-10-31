using Microsoft.EntityFrameworkCore;
using ProjectManager.Api.Data;
using ProjectManager.Api.Models;
using ProjectManager.Api.Services.Interfaces;

namespace ProjectManager.Api.Services
{
    public class TaskService : ITaskService
    {
        private readonly AppDbContext _context;

        public TaskService(AppDbContext context)
        {
            _context = context;
        }

        // ✅ Get all tasks for a specific project
        public async Task<IEnumerable<TaskItem>> GetByProjectAsync(int projectId)
        {
            return await _context.Tasks
                .Where(t => t.ProjectId == projectId)
                .ToListAsync();
        }

        // ✅ Get task by ID
        public async Task<TaskItem?> GetByIdAsync(int id)
        {
            return await _context.Tasks.FindAsync(id);
        }

        // ✅ Create a new task
        public async Task<TaskItem> CreateAsync(TaskItem task)
        {
            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            return task;
        }

        // ✅ Update existing task
        public async Task<TaskItem?> UpdateAsync(int id, TaskItem updatedTask)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return null;

            // Only update fields that are provided
            if (!string.IsNullOrEmpty(updatedTask.Title))
                task.Title = updatedTask.Title;
            
            if (updatedTask.Description != null)
                task.Description = updatedTask.Description;
            
            // Status can be updated (boolean)
            task.Status = updatedTask.Status;
            
            // Update due date if provided
            task.DueDate = updatedTask.DueDate;

            await _context.SaveChangesAsync();
            return task;
        }

        // ✅ Toggle task completion
        public async Task<bool> ToggleStatusAsync(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return false;

            task.Status = !task.Status;
            await _context.SaveChangesAsync();
            return true;
        }

        // ✅ Delete task
        public async Task<bool> DeleteAsync(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return false;

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
