using Microsoft.AspNetCore.Mvc;
using ProjectManager.Api.Models;
using ProjectManager.Api.Services;

namespace ProjectManager.Api.Controllers;

/// <summary>
/// Simple Tasks Controller for Assignment 1 requirements
/// Implements basic CRUD operations with in-memory storage
/// No authentication required for Assignment 1
/// </summary>
[ApiController]
[Route("api/simple-tasks")]
public class SimpleTasksController : ControllerBase
{
    private readonly SimpleTaskService _taskService;

    public SimpleTasksController(SimpleTaskService taskService)
    {
        _taskService = taskService;
    }

    // GET /api/tasks
    [HttpGet]
    public IActionResult GetAll()
    {
        var tasks = _taskService.GetAll();
        return Ok(tasks);
    }

    // POST /api/tasks
    [HttpPost]
    public IActionResult Create([FromBody] SimpleTaskItem task)
    {
        if (string.IsNullOrWhiteSpace(task.Description))
        {
            return BadRequest("Task description is required.");
        }

        var created = _taskService.Create(task);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    // GET /api/tasks/{id} - Helper endpoint for CreatedAtAction
    [HttpGet("{id}")]
    public IActionResult GetById(Guid id)
    {
        var task = _taskService.GetById(id);
        if (task == null)
        {
            return NotFound("Task not found.");
        }
        return Ok(task);
    }

    // PUT /api/tasks/{id}
    [HttpPut("{id}")]
    public IActionResult Update(Guid id, [FromBody] SimpleTaskItem task)
    {
        if (string.IsNullOrWhiteSpace(task.Description))
        {
            return BadRequest("Task description is required.");
        }

        var updated = _taskService.Update(id, task);
        if (updated == null)
        {
            return NotFound("Task not found.");
        }

        return Ok(updated);
    }

    // DELETE /api/tasks/{id}
    [HttpDelete("{id}")]
    public IActionResult Delete(Guid id)
    {
        var deleted = _taskService.Delete(id);
        if (!deleted)
        {
            return NotFound("Task not found.");
        }

        return NoContent();
    }
}
