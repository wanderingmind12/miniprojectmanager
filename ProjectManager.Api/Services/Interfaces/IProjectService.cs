using ProjectManager.Api.Models;

namespace ProjectManager.Api.Services.Interfaces;

public interface IProjectService
{
    Task<IEnumerable<Project>> GetAllAsync(int userId);
    Task<Project?> GetByIdAsync(int id, int userId);
    Task<Project> CreateAsync(Project project);
    Task<bool> DeleteAsync(int id, int userId);
}
