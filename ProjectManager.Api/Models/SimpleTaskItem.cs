namespace ProjectManager.Api.Models;

/// <summary>
/// Simple TaskItem model for Assignment 1 requirements
/// </summary>
public class SimpleTaskItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Description { get; set; } = string.Empty;
    public bool IsCompleted { get; set; } = false;
}
