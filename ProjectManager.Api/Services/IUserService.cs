using ProjectManager.Api.DTOs.Auth;

namespace ProjectManager.Api.Services.Interfaces;

public interface IUserService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}
