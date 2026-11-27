using LibraryMangement.Application.Contracts;
using System.Security.Cryptography;

namespace LibraryMangement.Infrastructure.Auth
{
    public sealed class PasswordHasher : IPasswordHasher
    {
        private const int Iterations = 210_000;
        private const int SaltSize = 16;
        private const int HashSize = 32;
        private const string Prefix = "PBKDF2-SHA256";

        public string Hash(string password)
        {
            var salt = RandomNumberGenerator.GetBytes(SaltSize);
            var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, HashSize);
            return $"{Prefix}${Iterations}${Convert.ToBase64String(salt)}${Convert.ToBase64String(hash)}";
        }

        public bool Verify(string password, string? storedPassword)
        {
            if (string.IsNullOrEmpty(storedPassword))
            {
                return false;
            }

            var parts = storedPassword.Split('$');
            if (parts.Length != 4 || parts[0] != Prefix
                || !int.TryParse(parts[1], out var iterations) || iterations < 1)
            {
                if (storedPassword.StartsWith($"{Prefix}$", StringComparison.Ordinal))
                {
                    return false;
                }
                return CryptographicOperations.FixedTimeEquals(
                    System.Text.Encoding.UTF8.GetBytes(password),
                    System.Text.Encoding.UTF8.GetBytes(storedPassword));
            }

            try
            {
                var salt = Convert.FromBase64String(parts[2]);
                var expected = Convert.FromBase64String(parts[3]);
                var actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, expected.Length);
                return CryptographicOperations.FixedTimeEquals(actual, expected);
            }
            catch (FormatException)
            {
                return false;
            }
        }

        public bool NeedsRehash(string? storedPassword) =>
            storedPassword is null || !storedPassword.StartsWith($"{Prefix}$", StringComparison.Ordinal);
    }
}
