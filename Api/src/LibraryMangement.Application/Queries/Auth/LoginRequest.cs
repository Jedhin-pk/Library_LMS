using LibraryMangement.Application.DTOs.User;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.Queries.Auth
{
    public record LoginRequest(string Email, string Password):IRequest<string>
    {
    }
}
