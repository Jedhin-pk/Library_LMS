using MediatR;
using LibraryMangement.Application.DTOs.User;

namespace LibraryMangement.Application.Commands.User
{
    public class CreateUserCommand : IRequest<UserDto>
    {
        public UserCreateDto UserCreateDto { get; set; }
        public CreateUserCommand()
        {
            UserCreateDto = new UserCreateDto();
        }
    }
}
