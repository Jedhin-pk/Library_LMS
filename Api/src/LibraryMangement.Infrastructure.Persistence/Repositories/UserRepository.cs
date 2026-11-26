using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Domain.LibraryManagement;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Infrastructure.Persistence.Repositories
{
    public class UserRepository(LibraryDbContext dbContext) : GenericRepository<User>(dbContext), IUserRepository
    {

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await dbContext.Users.Where(u => u.Email == email).FirstOrDefaultAsync();
        }
    }
}
