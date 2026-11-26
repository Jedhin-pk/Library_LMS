using Serilog;

namespace LibraryMangement.API.Infrastructure
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        public ExceptionHandlingMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (UnauthorizedAccessException ex)
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                context.Response.ContentType = "application/json";
                var problem = new { title = "Unauthorized", status = 401, detail = ex.Message };
                await context.Response.WriteAsJsonAsync(problem);
            }
            catch (Exception ex)
            {
                Log.Error(ex, "Unhandled exception");
                context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                context.Response.ContentType = "application/json";
                var problem = new { title = "An unexpected error occurred", status = 500, detail = ex.Message };
                await context.Response.WriteAsJsonAsync(problem);
            }
        }
    }
}
