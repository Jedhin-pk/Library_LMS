
namespace LibraryMangement.Domain.LibraryManagement
{
    public class User : GeneralAttribute
    {
        public int UserId { get; set; }
        public string? Username { get; set; }
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Gender { get; set; }
        public int? Age { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Role { get; set; }
        public string? Permissions { get; set; }
    }
}
