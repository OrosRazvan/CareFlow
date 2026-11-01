
using CareFlow.Data.Database.Entities;

namespace CareFlow.Infrastructure.Authentication;

public interface IJwtTokenService
{
    string GenerateAccessToken(User user);

    DateTime GetAccessTokenExpiration();
}
