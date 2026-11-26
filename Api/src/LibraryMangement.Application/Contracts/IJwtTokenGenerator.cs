using LibraryMangement.Domain.LibraryManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.Contracts
{
    public interface IJwtTokenGenerator
    {
        string GenerateToken(User user);
    }
}
