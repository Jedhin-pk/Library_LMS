using AutoMapper;
using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using MediatR;

namespace LibraryMangement.Application.CommandHandlers.User
{
    public class UpdateUserCommandHandler(IUnitOfWork unitOfWork, IMapper mapper, IPasswordHasher passwordHasher) : IRequestHandler<UpdateUserCommand, UserDto?>
    {
        public async Task<UserDto?> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
        {
            var user = await unitOfWork.UserRepository.Get(request.UserId);
            if (user is null)
            {
                return null;
            }

            var currentPassword = user.Password;
            mapper.Map(request.UserUpdateDto, user);
            if (string.Equals(request.UserUpdateDto.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                user.Role = "Admin";
                user.Email = request.UserUpdateDto.Email?.Trim().ToLowerInvariant();
                user.Username = user.Email;
                user.Password = string.IsNullOrWhiteSpace(request.UserUpdateDto.Password)
                    ? currentPassword
                    : passwordHasher.Hash(request.UserUpdateDto.Password);
                user.Permissions = string.Join(',', request.UserUpdateDto.Permissions ?? Array.Empty<string>());
            }
            else
            {
                user.Role = "Member";
                user.Username = null;
                user.Email = null;
                user.Password = null;
                user.Permissions = null;
            }
            user.UpdatedDate = DateTime.UtcNow;
            var updatedUser = await unitOfWork.UserRepository.Update(user);
            await unitOfWork.Save();
            var result = mapper.Map<UserDto>(updatedUser);
            result.Permissions = user.Permissions?.Split(',', StringSplitOptions.RemoveEmptyEntries) ?? Array.Empty<string>();
            return result;
        }

    }
}
