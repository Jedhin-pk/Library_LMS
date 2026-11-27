using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.DTOs.User
{
    public class UserUpdateDto
    {
        public int UserId { get; set; }
        public int? TenantId { get; set; }
        public string? Username { get; set;}
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Gender { get; set; }
        public int? Age { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Role { get; set; }
        public string[]? Permissions { get; set; }
        public short? Active { get; set; }
    }
}
