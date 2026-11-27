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
        private readonly IPasswordHasher _passwordHasher;

        public LoginRequestHandler(
            IUserRepository userRepository,
            IJwtTokenGenerator jwt,
            IPasswordHasher passwordHasher)
        {
            _userRepository = userRepository;
            _jwt = jwt;
            _passwordHasher = passwordHasher;
        }

        public async Task<string> Handle(LoginRequest request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailAsync(request.Email.Trim(), cancellationToken);

            if (user == null || !_passwordHasher.Verify(request.Password, user.Password))
            {
                throw new UnauthorizedAccessException("Invalid credentials");
            }

            if (_passwordHasher.NeedsRehash(user.Password))
            {
                user.Password = _passwordHasher.Hash(request.Password);
                await _userRepository.Update(user);
            }

            return _jwt.GenerateToken(user);
        }
    }

}
