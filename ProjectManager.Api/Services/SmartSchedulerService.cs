using ProjectManager.Api.DTOs;

namespace ProjectManager.Api.Services;

/// <summary>
/// Smart Scheduler Service implementing topological sort for task dependencies
/// </summary>
public class SmartSchedulerService
{
    /// <summary>
    /// Generate optimal task schedule based on dependencies and constraints
    /// </summary>
    public ScheduleResponseDto GenerateSchedule(ScheduleRequestDto request)
    {
        var response = new ScheduleResponseDto();
        var warnings = new List<ScheduleWarningDto>();

        try
        {
            // Validate input
            if (!request.Tasks.Any())
            {
                warnings.Add(new ScheduleWarningDto
                {
                    TaskTitle = "General",
                    Warning = "No tasks provided for scheduling",
                    Severity = "Warning"
                });
                response.Warnings = warnings;
                return response;
            }

            // Build dependency graph
            var taskMap = request.Tasks.ToDictionary(t => t.Title, t => t);
            var graph = BuildDependencyGraph(request.Tasks, warnings);

            // Perform topological sort
            var sortedTasks = TopologicalSort(graph, taskMap.Keys.ToList());

            if (sortedTasks == null)
            {
                warnings.Add(new ScheduleWarningDto
                {
                    TaskTitle = "General",
                    Warning = "Circular dependency detected in tasks",
                    Severity = "Critical"
                });
                response.Warnings = warnings;
                return response;
            }

            // Calculate schedule metrics
            response.RecommendedOrder = sortedTasks;
            response.TotalEstimatedHours = request.Tasks.Sum(t => t.EstimatedHours);
            response.EarliestCompletionDate = CalculateEarliestCompletion(sortedTasks, taskMap);

            // Add scheduling warnings
            AddSchedulingWarnings(sortedTasks, taskMap, warnings);

            response.Warnings = warnings;
            return response;
        }
        catch (Exception ex)
        {
            warnings.Add(new ScheduleWarningDto
            {
                TaskTitle = "General",
                Warning = $"Error generating schedule: {ex.Message}",
                Severity = "Critical"
            });
            response.Warnings = warnings;
            return response;
        }
    }

    /// <summary>
    /// Build adjacency list representation of dependency graph
    /// </summary>
    private Dictionary<string, List<string>> BuildDependencyGraph(List<ScheduleTaskDto> tasks, List<ScheduleWarningDto> warnings)
    {
        var graph = new Dictionary<string, List<string>>();
        var taskTitles = tasks.Select(t => t.Title).ToHashSet();

        // Initialize graph
        foreach (var task in tasks)
        {
            graph[task.Title] = new List<string>();
        }

        // Add dependencies
        foreach (var task in tasks)
        {
            foreach (var dependency in task.Dependencies)
            {
                if (!taskTitles.Contains(dependency))
                {
                    warnings.Add(new ScheduleWarningDto
                    {
                        TaskTitle = task.Title,
                        Warning = $"Dependency '{dependency}' not found in task list",
                        Severity = "Warning"
                    });
                    continue;
                }

                // Add edge from dependency to task
                graph[dependency].Add(task.Title);
            }
        }

        return graph;
    }

    /// <summary>
    /// Perform topological sort using Kahn's algorithm
    /// </summary>
    private List<string>? TopologicalSort(Dictionary<string, List<string>> graph, List<string> allTasks)
    {
        var result = new List<string>();
        var inDegree = new Dictionary<string, int>();
        var queue = new Queue<string>();

        // Calculate in-degrees
        foreach (var task in allTasks)
        {
            inDegree[task] = 0;
        }

        foreach (var kvp in graph)
        {
            foreach (var neighbor in kvp.Value)
            {
                inDegree[neighbor]++;
            }
        }

        // Add tasks with no dependencies to queue
        foreach (var kvp in inDegree)
        {
            if (kvp.Value == 0)
            {
                queue.Enqueue(kvp.Key);
            }
        }

        // Process queue
        while (queue.Count > 0)
        {
            var current = queue.Dequeue();
            result.Add(current);

            // Reduce in-degree of neighbors
            if (graph.ContainsKey(current))
            {
                foreach (var neighbor in graph[current])
                {
                    inDegree[neighbor]--;
                    if (inDegree[neighbor] == 0)
                    {
                        queue.Enqueue(neighbor);
                    }
                }
            }
        }

        // Check for circular dependencies
        if (result.Count != allTasks.Count)
        {
            return null; // Circular dependency detected
        }

        return result;
    }

    /// <summary>
    /// Calculate earliest possible completion date
    /// </summary>
    private DateTime CalculateEarliestCompletion(List<string> sortedTasks, Dictionary<string, ScheduleTaskDto> taskMap)
    {
        var currentDate = DateTime.Now;
        var workingHoursPerDay = 8; // Assume 8-hour work days

        foreach (var taskTitle in sortedTasks)
        {
            var task = taskMap[taskTitle];
            var daysNeeded = Math.Ceiling((double)task.EstimatedHours / workingHoursPerDay);
            currentDate = currentDate.AddDays(daysNeeded);
        }

        return currentDate;
    }

    /// <summary>
    /// Add warnings about potential scheduling issues
    /// </summary>
    private void AddSchedulingWarnings(List<string> sortedTasks, Dictionary<string, ScheduleTaskDto> taskMap, List<ScheduleWarningDto> warnings)
    {
        var currentDate = DateTime.Now;
        var workingHoursPerDay = 8;

        foreach (var taskTitle in sortedTasks)
        {
            var task = taskMap[taskTitle];
            var daysNeeded = Math.Ceiling((double)task.EstimatedHours / workingHoursPerDay);
            var taskCompletionDate = currentDate.AddDays(daysNeeded);

            // Check if task will be completed after its due date
            if (taskCompletionDate > task.DueDate)
            {
                var daysLate = (taskCompletionDate - task.DueDate).Days;
                warnings.Add(new ScheduleWarningDto
                {
                    TaskTitle = taskTitle,
                    Warning = $"Task may be completed {daysLate} days after due date",
                    Severity = "Warning"
                });
            }

            // Check for very long tasks
            if (task.EstimatedHours > 40)
            {
                warnings.Add(new ScheduleWarningDto
                {
                    TaskTitle = taskTitle,
                    Warning = "Task requires more than 40 hours - consider breaking into smaller tasks",
                    Severity = "Info"
                });
            }

            currentDate = taskCompletionDate;
        }
    }
}
