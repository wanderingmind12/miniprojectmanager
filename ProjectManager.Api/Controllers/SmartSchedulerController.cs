using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectManager.Api.DTOs;
using ProjectManager.Api.Services;
using ProjectManager.Api.Services.Interfaces;
using System.Security.Claims;

namespace ProjectManager.Api.Controllers;

/// <summary>
/// Smart Scheduler Controller for Assignment Enhancement (10 credits)
/// Provides intelligent task scheduling based on dependencies and constraints
/// </summary>
[ApiController]
[Route("api/v1/projects")]
[Authorize]
public class SmartSchedulerController : ControllerBase
{
    private readonly SmartSchedulerService _schedulerService;
    private readonly IProjectService _projectService;

    public SmartSchedulerController(SmartSchedulerService schedulerService, IProjectService projectService)
    {
        _schedulerService = schedulerService;
        _projectService = projectService;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>
    /// Generate optimal task schedule for a project
    /// POST /api/v1/projects/{projectId}/schedule
    /// </summary>
    [HttpPost("{projectId}/schedule")]
    public async Task<IActionResult> GenerateSchedule(int projectId, [FromBody] ScheduleRequestDto request)
    {
        try
        {
            // Verify user has access to the project
            var userId = GetUserId();
            var project = await _projectService.GetByIdAsync(projectId, userId);
            if (project == null)
            {
                return NotFound("Project not found or you don't have access to it.");
            }

            // Validate request
            if (request?.Tasks == null || !request.Tasks.Any())
            {
                return BadRequest("No tasks provided for scheduling.");
            }

            // Validate task data
            var validationErrors = ValidateScheduleRequest(request);
            if (validationErrors.Any())
            {
                return BadRequest(new { 
                    message = "Validation errors found", 
                    errors = validationErrors 
                });
            }

            // Generate schedule
            var schedule = _schedulerService.GenerateSchedule(request);

            // Return response with metadata
            return Ok(new
            {
                projectId = projectId,
                projectTitle = project.Title,
                schedule = schedule,
                generatedAt = DateTime.UtcNow,
                metadata = new
                {
                    totalTasks = request.Tasks.Count,
                    hasCircularDependencies = !schedule.RecommendedOrder.Any() && schedule.Warnings.Any(w => w.Warning.Contains("Circular")),
                    criticalWarnings = schedule.Warnings.Count(w => w.Severity == "Critical"),
                    warnings = schedule.Warnings.Count(w => w.Severity == "Warning"),
                    info = schedule.Warnings.Count(w => w.Severity == "Info")
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { 
                message = "An error occurred while generating the schedule", 
                error = ex.Message 
            });
        }
    }

    /// <summary>
    /// Get example schedule request format
    /// GET /api/v1/projects/{projectId}/schedule/example
    /// </summary>
    [HttpGet("{projectId}/schedule/example")]
    public async Task<IActionResult> GetScheduleExample(int projectId)
    {
        // Verify user has access to the project
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(projectId, userId);
        if (project == null)
        {
            return NotFound("Project not found or you don't have access to it.");
        }

        var example = new ScheduleRequestDto
        {
            Tasks = new List<ScheduleTaskDto>
            {
                new ScheduleTaskDto
                {
                    Title = "Design API",
                    EstimatedHours = 5,
                    DueDate = DateTime.Now.AddDays(7),
                    Dependencies = new List<string>()
                },
                new ScheduleTaskDto
                {
                    Title = "Implement Backend",
                    EstimatedHours = 12,
                    DueDate = DateTime.Now.AddDays(14),
                    Dependencies = new List<string> { "Design API" }
                },
                new ScheduleTaskDto
                {
                    Title = "Build Frontend",
                    EstimatedHours = 10,
                    DueDate = DateTime.Now.AddDays(18),
                    Dependencies = new List<string> { "Design API" }
                },
                new ScheduleTaskDto
                {
                    Title = "End-to-End Test",
                    EstimatedHours = 8,
                    DueDate = DateTime.Now.AddDays(21),
                    Dependencies = new List<string> { "Implement Backend", "Build Frontend" }
                }
            }
        };

        return Ok(new
        {
            projectId = projectId,
            projectTitle = project.Title,
            exampleRequest = example,
            description = "Example request format for the Smart Scheduler API",
            instructions = new[]
            {
                "1. Provide tasks with titles, estimated hours, and due dates",
                "2. Specify dependencies using exact task titles",
                "3. The API will return an optimal execution order",
                "4. Warnings will be provided for potential issues"
            }
        });
    }

    /// <summary>
    /// Validate schedule request data
    /// </summary>
    private List<string> ValidateScheduleRequest(ScheduleRequestDto request)
    {
        var errors = new List<string>();

        foreach (var task in request.Tasks)
        {
            if (string.IsNullOrWhiteSpace(task.Title))
            {
                errors.Add("All tasks must have a title");
            }

            if (task.EstimatedHours <= 0)
            {
                errors.Add($"Task '{task.Title}' must have estimated hours greater than 0");
            }

            if (task.EstimatedHours > 1000)
            {
                errors.Add($"Task '{task.Title}' has unrealistic estimated hours (>1000)");
            }

            if (task.DueDate < DateTime.Now.Date)
            {
                errors.Add($"Task '{task.Title}' has a due date in the past");
            }
        }

        // Check for duplicate task titles
        var duplicates = request.Tasks
            .GroupBy(t => t.Title)
            .Where(g => g.Count() > 1)
            .Select(g => g.Key);

        foreach (var duplicate in duplicates)
        {
            errors.Add($"Duplicate task title found: '{duplicate}'");
        }

        return errors;
    }
}
