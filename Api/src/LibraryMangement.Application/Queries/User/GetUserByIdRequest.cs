using LibraryMangement.Application.DTOs.User;
using MediatR;

namespace LibraryMangement.Application.Queries.User
{
    public class GetUserByIdRequest : IRequest<UserDto?>
    {
        public int Id { get; set; }
    }
}
