using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Domain.LibraryManagement;

namespace LibraryMangement.Application.Contracts
{
    public interface IUserRepository:IGenericRepository<User>
    {
        //Task<List<UserDto>> GetAllUsers();
        Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken);
    }
}
