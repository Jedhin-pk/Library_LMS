using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Queries.User;
using MediatR;
using System.Net.Mail;
using System.Security.Claims;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class UserEndpointDefinition
    {
        private static readonly HashSet<string> AdminPermissions = new(StringComparer.Ordinal)
        {
            "Books", "Circulation", "Reports"
        };

        public static void RegisterEndpoints(WebApplication app)
        {
            var userRoutes = app.MapGroup("/api/users")
                .WithTags("Users")
                .RequireAuthorization();

            userRoutes.MapGet("/", GetAllUsers).WithName("GetUsers");
            userRoutes.MapGet("/{id:int}", GetUserById).WithName("GetUserById");
            userRoutes.MapPost("/", CreateUser).WithName("CreateUser");
            userRoutes.MapPut("/{id:int}", UpdateUser).WithName("UpdateUser");
            userRoutes.MapDelete("/{id:int}", DeleteUser).WithName("DeleteUser");
        }

        private static async Task<IResult> GetAllUsers(IMediator mediator, ClaimsPrincipal principal, CancellationToken cancellationToken)
        {
            var users = (await mediator.Send(new GetAllUserRequest(), cancellationToken)).AsEnumerable();
            users = users.Where(user => !IsRole(user.Role, "SuperAdmin"));
            if (!IsSuperAdmin(principal))
            {
                users = users.Where(user => IsMember(user.Role));
            }

            return TypedResults.Ok(users.ToList());
        }

        private static async Task<IResult> GetUserById(int id, IMediator mediator, ClaimsPrincipal principal, CancellationToken cancellationToken)
        {
            var user = await mediator.Send(new GetUserByIdRequest { Id = id }, cancellationToken);
            if (user is null || IsRole(user.Role, "SuperAdmin")
                || (!IsSuperAdmin(principal) && !IsMember(user.Role)))
            {
                return TypedResults.NotFound();
            }

            return TypedResults.Ok(user);
        }

        private static async Task<IResult> CreateUser(UserCreateDto request, IMediator mediator, ClaimsPrincipal principal, CancellationToken cancellationToken)
        {
            var validationError = ValidateUser(request.FirstName, request.LastName, request.Gender, request.Age, request.PhoneNumber);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var role = NormalizeRole(request.Role);
            if (role is null)
            {
                return TypedResults.BadRequest(new { error = "Role must be Admin or Member." });
            }
            if (role == "Admin" && !IsSuperAdmin(principal))
            {
                return TypedResults.Forbid();
            }
            if (await IsPhoneNumberTaken(mediator, request.PhoneNumber!, null, cancellationToken))
            {
                return TypedResults.Conflict(new { error = "A user with this phone number already exists." });
            }

            if (role == "Admin")
            {
                var adminError = ValidateAdminCredentials(request.Email, request.Password);
                if (adminError is not null) return TypedResults.BadRequest(new { error = adminError });
                if (request.Permissions?.Any(permission => !AdminPermissions.Contains(permission)) == true)
                {
                    return TypedResults.BadRequest(new { error = "One or more page permissions are invalid." });
                }
                if (await IsEmailTaken(mediator, request.Email!, null, cancellationToken))
                {
                    return TypedResults.Conflict(new { error = "An account with this email already exists." });
                }
            }

            request.Role = role;
            var createdUser = await mediator.Send(new CreateUserCommand { UserCreateDto = request }, cancellationToken);
            return TypedResults.Created($"/api/users/{createdUser.UserId}", createdUser);
        }

        private static async Task<IResult> UpdateUser(int id, UserUpdateDto request, IMediator mediator, ClaimsPrincipal principal, CancellationToken cancellationToken)
        {
            var existing = await mediator.Send(new GetUserByIdRequest { Id = id }, cancellationToken);
            if (existing is null || IsRole(existing.Role, "SuperAdmin")
                || (!IsSuperAdmin(principal) && !IsMember(existing.Role)))
            {
                return TypedResults.NotFound();
            }

            var validationError = ValidateUser(request.FirstName, request.LastName, request.Gender, request.Age, request.PhoneNumber);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var role = NormalizeRole(request.Role);
            if (role is null)
            {
                return TypedResults.BadRequest(new { error = "Role must be Admin or Member." });
            }
            if (role == "Admin" && !IsSuperAdmin(principal))
            {
                return TypedResults.Forbid();
            }
            if (await IsPhoneNumberTaken(mediator, request.PhoneNumber!, id, cancellationToken))
            {
                return TypedResults.Conflict(new { error = "A user with this phone number already exists." });
            }

            if (role == "Admin")
            {
                var adminError = ValidateAdminCredentials(
                    request.Email,
                    request.Password,
                    passwordRequired: !IsRole(existing.Role, "Admin"));
                if (adminError is not null) return TypedResults.BadRequest(new { error = adminError });
                if (request.Permissions?.Any(permission => !AdminPermissions.Contains(permission)) == true)
                {
                    return TypedResults.BadRequest(new { error = "One or more page permissions are invalid." });
                }
                if (await IsEmailTaken(mediator, request.Email!, id, cancellationToken))
                {
                    return TypedResults.Conflict(new { error = "An account with this email already exists." });
                }
            }

            request.Role = role;
            var updatedUser = await mediator.Send(new UpdateUserCommand { UserId = id, UserUpdateDto = request }, cancellationToken);
            return updatedUser is null ? TypedResults.NotFound() : TypedResults.Ok(updatedUser);
        }

        private static async Task<IResult> DeleteUser(int id, IMediator mediator, ClaimsPrincipal principal, CancellationToken cancellationToken)
        {
            var user = await mediator.Send(new GetUserByIdRequest { Id = id }, cancellationToken);
            if (user is null || IsRole(user.Role, "SuperAdmin")
                || (!IsSuperAdmin(principal) && !IsMember(user.Role)))
            {
                return TypedResults.NotFound();
            }

            var deleted = await mediator.Send(new DeleteUserCommand { Id = id }, cancellationToken);
            return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
        }

        private static string? ValidateUser(string? firstName, string? lastName, string? gender, int? age, string? phoneNumber)
        {
            if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName))
                return "First and last name are required.";
            if (firstName.Length > 50 || lastName.Length > 50)
                return "Name fields cannot exceed 50 characters.";
            if (gender is not ("Female" or "Male" or "Other"))
                return "Gender must be Female, Male, or Other.";
            if (age is null or < 1 or > 120)
                return "Age must be between 1 and 120.";
            if (string.IsNullOrWhiteSpace(phoneNumber) || phoneNumber.Length > 20)
                return "A phone number of at most 20 characters is required.";
            if (!phoneNumber.Any(character => character is >= '0' and <= '9'))
                return "Phone number must include at least one digit.";
            return null;
        }

        private static string? ValidateAdminCredentials(string? email, string? password, bool passwordRequired = true)
        {
            if (!MailAddress.TryCreate(email, out _) || email!.Trim().Length > 100)
                return "A valid email address is required for Admin users.";
            if (passwordRequired && string.IsNullOrEmpty(password))
                return "An Admin password is required.";
            if (!string.IsNullOrEmpty(password) && password.Length is < 8 or > 128)
                return "Admin passwords must be between 8 and 128 characters.";
            return null;
        }

        private static async Task<bool> IsEmailTaken(IMediator mediator, string email, int? excludedUserId, CancellationToken cancellationToken)
        {
            var normalizedEmail = email.Trim();
            var users = await mediator.Send(new GetAllUserRequest(), cancellationToken);
            return users.Any(user => user.UserId != excludedUserId
                && string.Equals(user.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase));
        }

        private static async Task<bool> IsPhoneNumberTaken(IMediator mediator, string phoneNumber, int? excludedUserId, CancellationToken cancellationToken)
        {
            var normalizedPhoneNumber = NormalizePhoneNumber(phoneNumber);
            var users = await mediator.Send(new GetAllUserRequest(), cancellationToken);
            return users.Any(user => user.UserId != excludedUserId
                && NormalizePhoneNumber(user.PhoneNumber) == normalizedPhoneNumber);
        }

        private static string NormalizePhoneNumber(string? phoneNumber) =>
            new((phoneNumber ?? string.Empty).Where(character => character is >= '0' and <= '9').ToArray());

        private static string? NormalizeRole(string? role) => role?.Trim().ToLowerInvariant() switch
        {
            "admin" => "Admin",
            "member" => "Member",
            _ => null
        };

        private static bool IsRole(string? role, string expected) =>
            string.Equals(role, expected, StringComparison.OrdinalIgnoreCase);

        private static bool IsMember(string? role) =>
            IsRole(role, "Member") || IsRole(role, "Student");

        private static bool IsSuperAdmin(ClaimsPrincipal principal) => principal.IsInRole("SuperAdmin");
    }
}
