namespace ProjectManager.Api.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool Status { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DueDate { get; set; } // Optional due date for Assignment 2
    public int ProjectId { get; set; }
    public int UserId { get; set; } // helps validate ownership
}

