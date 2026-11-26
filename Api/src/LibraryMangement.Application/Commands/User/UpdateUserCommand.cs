using LibraryMangement.Application.DTOs.User;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.Commands.User
{
    public class UpdateUserCommand : IRequest<UserDto?>
    {
        public UserUpdateDto UserUpdateDto { get; set; }
        public int UserId { get; set; }
        public UpdateUserCommand()
        {
            UserUpdateDto = new UserUpdateDto();
        }
    }
}
