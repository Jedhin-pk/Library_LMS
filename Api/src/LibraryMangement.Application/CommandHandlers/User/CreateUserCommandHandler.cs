using AutoMapper;
using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using MediatR;


namespace LibraryMangement.Application.CommandHandlers.User
{
    public class CreateUserCommandHandler(IUnitOfWork unitOfWork, IMapper mapper, IPasswordHasher passwordHasher) :IRequestHandler<CreateUserCommand, UserDto>
    {
        
        public async Task<UserDto> Handle(CreateUserCommand request, CancellationToken cancellationToken)
        {
            var user = mapper.Map<LibraryMangement.Domain.LibraryManagement.User>(request.UserCreateDto);
            user.Role = request.UserCreateDto.Role;
            if (string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                user.Role = "Admin";
                user.Email = user.Email?.Trim().ToLowerInvariant();
                user.Username = user.Email;
                user.Password = passwordHasher.Hash(request.UserCreateDto.Password!);
                user.Permissions = string.Join(',', request.UserCreateDto.Permissions ?? Array.Empty<string>());
            }
            else
            {
                user.Role = "Member";
                user.Username = null;
                user.Email = null;
                user.Password = null;
                user.Permissions = null;
            }
            user.Active ??= 1;
            user.CreatedDate = DateTime.UtcNow;
            var userLists = await unitOfWork.UserRepository.Add(user);
            await unitOfWork.Save();
            var result = mapper.Map<UserDto>(userLists);
            result.Permissions = user.Permissions?.Split(',', StringSplitOptions.RemoveEmptyEntries) ?? Array.Empty<string>();
            return result;
        }
    }
}
