using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectManager.Api.DTOs;
using ProjectManager.Api.Models;
using ProjectManager.Api.Services.Interfaces;

namespace ProjectManager.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;
        private readonly ITaskService _taskService;

        public ProjectsController(IProjectService projectService, ITaskService taskService)
        {
            _projectService = projectService;
            _taskService = taskService;
        }

        // Helper method to get current user's ID from JWT
        private int GetUserId() =>
            int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET /api/projects
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var projects = await _projectService.GetAllAsync(userId);
            return Ok(projects);
        }

        // GET /api/projects/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            var project = await _projectService.GetByIdAsync(id, userId);
            if (project == null)
                return NotFound("Project not found.");
            return Ok(project);
        }

        // POST /api/projects
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] ProjectDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
                return BadRequest("Project title is required.");

            var userId = GetUserId();

            var project = new Project
            {
                Title = dto.Title,
                Description = dto.Description,
                UserId = userId
            };

            var created = await _projectService.CreateAsync(project);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // GET /api/projects/{id}/tasks
        [HttpGet("{id}/tasks")]
        public async Task<IActionResult> GetProjectTasks(int id)
        {
            var userId = GetUserId();
            var project = await _projectService.GetByIdAsync(id, userId);
            if (project == null)
                return NotFound("Project not found.");
            
            var tasks = await _taskService.GetByProjectAsync(id);
            return Ok(tasks);
        }

        // POST /api/projects/{projectId}/tasks
        [HttpPost("{projectId}/tasks")]
        public async Task<IActionResult> CreateProjectTask(int projectId, [FromBody] TaskItem task)
        {
            var userId = GetUserId();
            var project = await _projectService.GetByIdAsync(projectId, userId);
            if (project == null) 
                return NotFound("Project not found or unauthorized.");
            
            task.ProjectId = projectId;
            task.UserId = userId; // Set the user ID for the task
            var created = await _taskService.CreateAsync(task);
            return Ok(created);
        }

        // DELETE /api/projects/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var deleted = await _projectService.DeleteAsync(id, userId);
            if (!deleted)
                return NotFound("Project not found or unauthorized.");
            return NoContent();
        }
    }
}
