
namespace LibraryMangement.Application.Contracts
{
    public interface IUnitOfWork : IDisposable
    {
        public IUserRepository UserRepository { get; }


        Task Save();
    }
}
