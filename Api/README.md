# API configuration

The API requires a JWT signing key of at least 32 bytes, provided outside source control as `JwtSettings:Key` (environment variable `JwtSettings__Key` or a deployment secret). Do not put signing keys or account passwords in `appsettings*.json`.

Configure the Super Admin bootstrap credentials outside source control:

- `SuperAdmin:Email` (`SuperAdmin__Email`)
- `SuperAdmin:Password` (`SuperAdmin__Password`), at least 12 characters

The API creates or updates the configured Super Admin at startup and stores the password as a PBKDF2-SHA256 hash. If bootstrap credentials are missing, startup logs a warning and no Super Admin account is provisioned. For local development, use .NET user-secrets; production deployments should use a managed secret store. Existing Admin passwords are upgraded to hashes during startup or at their next successful login.

Admins always receive Members access. Super Admins can grant each Admin additional Books, Authors, Publishers, Circulation, Reports, and Settings access from the user form. Permission changes are included in the Admin's next login token. Members have no login credentials and cannot authenticate.

SQLite databases are upgraded on startup for nullable Member credentials and the new profile/permission fields. PostgreSQL deployments should apply the `UserRolePermissions` EF migration before starting the updated API.
