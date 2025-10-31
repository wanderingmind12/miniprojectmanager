using ProjectManager.Api.Models;

namespace ProjectManager.Api.Services.Interfaces
{
    public interface ITaskService
    {
        Task<IEnumerable<TaskItem>> GetByProjectAsync(int projectId);
        Task<TaskItem?> GetByIdAsync(int id);
        Task<TaskItem> CreateAsync(TaskItem task);
        Task<TaskItem?> UpdateAsync(int id, TaskItem updatedTask);
        Task<bool> ToggleStatusAsync(int id);
        Task<bool> DeleteAsync(int id);
    }
}
