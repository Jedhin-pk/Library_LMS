using AutoMapper;
using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using MediatR;

namespace LibraryMangement.Application.CommandHandlers.User
{
    public class UpdateUserCommandHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<UpdateUserCommand, UserDto?>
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
            if (string.IsNullOrWhiteSpace(request.UserUpdateDto.Password))
            {
                user.Password = currentPassword;
            }
            user.UpdatedDate = DateTime.UtcNow;
            var updatedUser = await unitOfWork.UserRepository.Update(user);
            await unitOfWork.Save();
            return mapper.Map<UserDto>(updatedUser);
        }

    }
}
