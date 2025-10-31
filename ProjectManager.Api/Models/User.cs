using System.ComponentModel.DataAnnotations;

namespace ProjectManager.Api.Models;

public class User
{
    public int Id { get; set; }

    [Required, MinLength(3)]
    public string Username { get; set; } = string.Empty;

    [Required]
    public byte[] PasswordHash { get; set; } = Array.Empty<byte>();

    [Required]
    public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();

    public ICollection<Project>? Projects { get; set; }
}
