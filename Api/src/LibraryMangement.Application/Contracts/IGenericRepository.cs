
namespace LibraryMangement.Application.Contracts
{
    public interface IGenericRepository<T> where T : class
    {
        Task<T> Get(int Id);

        Task<IReadOnlyList<T>> GetAll();

        Task<T> Add(T entity);

        Task<T> Update(T entity);

        Task Delete(T entity);
    }
}
