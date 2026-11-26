using LibraryMangement.Application.Contracts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Infrastructure.Persistence.Repositories
{
    public class UnitOfWork(LibraryDbContext DbContext) :IUnitOfWork
    {

        private IUserRepository _userRepository;
        public IUserRepository UserRepository => _userRepository ?? new UserRepository(DbContext);



        /// <summary>
        /// Disposes the database context and suppresses finalization.
        /// </summary>
        public void Dispose()
        {
            DbContext.Dispose();
            GC.SuppressFinalize(this);
        }

        /// <summary>
        /// Asynchronously saves changes to the database.
        /// </summary>
        public async Task Save()
        {
            await DbContext.SaveChangesAsync();
        }
    }
}
