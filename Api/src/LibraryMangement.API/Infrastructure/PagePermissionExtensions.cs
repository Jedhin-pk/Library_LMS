using Microsoft.AspNetCore.Authorization;

namespace LibraryMangement.API.Infrastructure
{
    public static class PagePermissionExtensions
    {
        public static RouteGroupBuilder RequirePagePermission(this RouteGroupBuilder group, string permission)
        {
            return group.RequireAuthorization(policy => policy.RequireAssertion(context =>
                context.User.IsInRole("SuperAdmin")
                || context.User.HasClaim("permission", permission)));
        }
    }
}
