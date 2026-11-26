using LibraryMangement.Application.Contracts;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Infrastructure.Persistence.Repositories
{
    public class GenericRepository<T>(LibraryDbContext dbContext) : IGenericRepository<T> where T : class
    {
        public async Task<T> Add(T entity)
        {
            await dbContext.AddAsync(entity);
            return entity;
        }

        public async Task<T> Get(int Id)
        {
            return await dbContext.Set<T>().FindAsync(Id);
        }

        public async Task<IReadOnlyList<T>> GetAll()
        {
            return await dbContext.Set<T>().ToListAsync();
        }

        public async Task<T> Update(T entity)
        {
            dbContext.Set<T>().Update(entity);
            await dbContext.SaveChangesAsync();
            return entity;
        }

        public async Task Delete(T entity)
        {
            var entry = dbContext.Entry(entity);

            // Mark the entity as inactive instead of deleting
            if (entity.GetType().GetProperty("Active") != null)
            {
                entry.Property("Active").CurrentValue = (short?)-1;
                entry.State = EntityState.Modified;
            }
            else
            {
                dbContext.Set<T>().Remove(entity);
            }
        }
    }
}
