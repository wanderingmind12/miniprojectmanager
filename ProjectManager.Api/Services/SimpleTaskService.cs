using ProjectManager.Api.Models;

namespace ProjectManager.Api.Services;

/// <summary>
/// In-memory service for Assignment 1 simple task management
/// </summary>
public class SimpleTaskService
{
    private static readonly List<SimpleTaskItem> _tasks = new();

    public IEnumerable<SimpleTaskItem> GetAll()
    {
        return _tasks.ToList();
    }

    public SimpleTaskItem? GetById(Guid id)
    {
        return _tasks.FirstOrDefault(t => t.Id == id);
    }

    public SimpleTaskItem Create(SimpleTaskItem task)
    {
        task.Id = Guid.NewGuid();
        _tasks.Add(task);
        return task;
    }

    public SimpleTaskItem? Update(Guid id, SimpleTaskItem updatedTask)
    {
        var task = GetById(id);
        if (task == null) return null;

        task.Description = updatedTask.Description;
        task.IsCompleted = updatedTask.IsCompleted;
        return task;
    }

    public bool Delete(Guid id)
    {
        var task = GetById(id);
        if (task == null) return false;

        _tasks.Remove(task);
        return true;
    }
}
