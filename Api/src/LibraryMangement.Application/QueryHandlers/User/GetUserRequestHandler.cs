using AutoMapper;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Queries.User;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.QueryHandlers.User
{
    public class GetUserRequestHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<GetUserByIdRequest, UserDto?>
    {
        public async Task<UserDto?> Handle(GetUserByIdRequest request, CancellationToken cancellationToken)
        {
            var user = await unitOfWork.UserRepository.Get(request.Id);
            return user is null ? null : mapper.Map<UserDto>(user);
        }
    }
}
