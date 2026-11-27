using LibraryMangement.Application.Contracts;
using LibraryMangement.Domain.LibraryManagement;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Infrastructure.Auth
{
    public class JwtTokenGenerator:IJwtTokenGenerator
    {
        private static readonly string[] FullAccessAdminPermissions =
        [
            "Books", "Authors", "Publishers", "Circulation", "Reports", "Settings"
        ];

        private readonly IConfiguration _config;

        public JwtTokenGenerator(IConfiguration config)
        {
            _config = config;
        }
        public string GenerateToken(User user)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.UserId.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, user.Role ?? "User")
            };
            if (string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                claims.Add(new Claim("permission", "Members"));
                var permissions = string.Equals(user.Email?.Trim(), "admin@library.com", StringComparison.OrdinalIgnoreCase)
                    ? FullAccessAdminPermissions
                    : user.Permissions?.Split(',', StringSplitOptions.RemoveEmptyEntries) ?? Array.Empty<string>();
                foreach (var permission in permissions)
                {
                    claims.Add(new Claim("permission", permission));
                }
            }

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["JwtSettings:Key"]
                    ?? throw new InvalidOperationException("JwtSettings:Key must be configured through a secret provider."))
            );

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["JwtSettings:Issuer"],
                audience: _config["JwtSettings:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(60),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
