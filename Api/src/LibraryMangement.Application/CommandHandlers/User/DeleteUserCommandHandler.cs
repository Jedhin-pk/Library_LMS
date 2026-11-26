using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.Contracts;
using MediatR;

namespace LibraryMangement.Application.CommandHandlers.User
{
    public class DeleteUserCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<DeleteUserCommand, bool>
    {
        public async Task<bool> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
        {
            var user = await unitOfWork.UserRepository.Get(request.Id);
            if (user is null)
            {
                return false;
            }

            await unitOfWork.UserRepository.Delete(user);
            await unitOfWork.Save();
            return true;
        }
    }
}
