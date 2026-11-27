namespace LibraryMangement.Application.Contracts
{
    public interface IPasswordHasher
    {
        string Hash(string password);
        bool Verify(string password, string? storedPassword);
        bool NeedsRehash(string? storedPassword);
    }
}
