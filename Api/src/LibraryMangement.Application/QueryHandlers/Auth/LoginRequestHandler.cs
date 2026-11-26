using LibraryMangement.Application.Contracts;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Queries.Auth;
using MediatR;

namespace LibraryMangement.Application.QueryHandlers.Auth
{   
    public class LoginRequestHandler : IRequestHandler<LoginRequest, string>
    {
        private readonly IUserRepository _userRepository;
        private readonly IJwtTokenGenerator _jwt;

        public LoginRequestHandler(
            IUserRepository userRepository,
            IJwtTokenGenerator jwt)
        {
            _userRepository = userRepository;
            _jwt = jwt;
        }

        public async Task<string> Handle(LoginRequest request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailAsync(request.Email);

            if (user == null || user.Password != request.Password)
            {
                throw new UnauthorizedAccessException("Invalid credentials");
            }

            return _jwt.GenerateToken(user);
        }
    }

}
