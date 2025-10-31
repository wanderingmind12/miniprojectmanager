using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectManager.Api.Models;
using ProjectManager.Api.Services.Interfaces;
using System.Security.Claims;

namespace ProjectManager.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    private readonly IProjectService _projectService;

    public TasksController(ITaskService taskService, IProjectService projectService)
    {
        _taskService = taskService;
        _projectService = projectService;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // ✅ Get tasks by project
    [HttpGet("{projectId}")]
    public async Task<IActionResult> GetTasksByProject(int projectId)
    {
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(projectId, userId);
        if (project == null) return NotFound("Project not found.");
        var tasks = await _taskService.GetByProjectAsync(projectId);
        return Ok(tasks);
    }

    // ✅ Create task
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] TaskItem task)
    {
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(task.ProjectId, userId);
        if (project == null) return Unauthorized("Invalid project or user.");
        var created = await _taskService.CreateAsync(task);
        return Ok(created);
    }

    // ✅ Update task
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] TaskItem task)
    {
        // Verify task exists and user has access
        var existingTask = await _taskService.GetByIdAsync(id);
        if (existingTask == null) return NotFound("Task not found.");
        
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(existingTask.ProjectId, userId);
        if (project == null) return Unauthorized("You don't have access to this task.");

        var updated = await _taskService.UpdateAsync(id, task);
        if (updated == null) return NotFound("Task not found.");
        return Ok(updated);
    }

    // ✅ Toggle completion
    [HttpPut("{id}/toggle")]
    public async Task<IActionResult> ToggleStatus(int id)
    {
        // Verify task exists and user has access
        var existingTask = await _taskService.GetByIdAsync(id);
        if (existingTask == null) return NotFound("Task not found.");
        
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(existingTask.ProjectId, userId);
        if (project == null) return Unauthorized("You don't have access to this task.");

        var result = await _taskService.ToggleStatusAsync(id);
        if (!result) return NotFound("Task not found.");
        return NoContent();
    }

    // ✅ Delete task
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        // Verify task exists and user has access
        var existingTask = await _taskService.GetByIdAsync(id);
        if (existingTask == null) return NotFound("Task not found.");
        
        var userId = GetUserId();
        var project = await _projectService.GetByIdAsync(existingTask.ProjectId, userId);
        if (project == null) return Unauthorized("You don't have access to this task.");

        var result = await _taskService.DeleteAsync(id);
        if (!result) return NotFound("Task not found.");
        return NoContent();
    }
}
