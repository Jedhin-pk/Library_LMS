using AutoMapper;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Queries.User;
using MediatR;

namespace LibraryMangement.Application.QueryHandlers.User
{
    public class GetAllUserRequestHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<GetAllUserRequest, List<UserDto>>
    {
        public async Task<List<UserDto>> Handle(GetAllUserRequest request, CancellationToken cancellationToken)
        {
            var users = await unitOfWork.UserRepository.GetAll();
            return mapper.Map<List<UserDto>>(users);
            //return mapper.Map<UserDto>(users);
        }
    }
}
