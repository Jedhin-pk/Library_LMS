using AutoMapper;
using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Domain.LibraryManagement;
using MediatR;


namespace LibraryMangement.Application.CommandHandlers.User
{
    public class CreateUserCommandHandler(IUnitOfWork unitOfWork, IMapper mapper, IMediator mediator) :IRequestHandler<CreateUserCommand, UserDto>
    {
        
        public async Task<UserDto> Handle(CreateUserCommand request, CancellationToken cancellationToken)
        {
            var user = mapper.Map<LibraryMangement.Domain.LibraryManagement.User>(request.UserCreateDto);
            user.Active ??= 1;
            user.CreatedDate = DateTime.UtcNow;
            var userLists = await unitOfWork.UserRepository.Add(user);
            await unitOfWork.Save();
            return mapper.Map<UserDto>(userLists);
        }
    }
}
