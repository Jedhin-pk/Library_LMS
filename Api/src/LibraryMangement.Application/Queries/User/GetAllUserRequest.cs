using LibraryMangement.Application.DTOs.User;
using MediatR;


namespace LibraryMangement.Application.Queries.User
{
    public class GetAllUserRequest : IRequest<List<UserDto>>
    {
        
    }
}
