namespace ProjectManager.Api.DTOs;

/// <summary>
/// DTO for Smart Scheduler API input
/// </summary>
public class ScheduleRequestDto
{
    public List<ScheduleTaskDto> Tasks { get; set; } = new();
}

/// <summary>
/// Individual task for scheduling
/// </summary>
public class ScheduleTaskDto
{
    public string Title { get; set; } = string.Empty;
    public int EstimatedHours { get; set; }
    public DateTime DueDate { get; set; }
    public List<string> Dependencies { get; set; } = new();
}

/// <summary>
/// DTO for Smart Scheduler API output
/// </summary>
public class ScheduleResponseDto
{
    public List<string> RecommendedOrder { get; set; } = new();
    public List<ScheduleWarningDto> Warnings { get; set; } = new();
    public int TotalEstimatedHours { get; set; }
    public DateTime EarliestCompletionDate { get; set; }
}

/// <summary>
/// Warning about potential scheduling issues
/// </summary>
public class ScheduleWarningDto
{
    public string TaskTitle { get; set; } = string.Empty;
    public string Warning { get; set; } = string.Empty;
    public string Severity { get; set; } = "Info"; // Info, Warning, Critical
}
