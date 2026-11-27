using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Models;
using LibraryMangement.Application.Queries.Auth;
using MediatR;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class AuthEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var authRouteGroup = app.MapGroup("/api/auth").WithTags("Authentication");
            authRouteGroup.MapPost("/login", Login).AllowAnonymous().WithName("Login").Accepts<LoginDto>("application/json").Produces<APIResponse>(200, "application/json");
        }
        private static async Task<IResult> Login(LoginDto loginDto, IMediator mediator, CancellationToken cancellationToken)
        {
            APIResponse resultObj = new();
            var token = await mediator.Send(new LoginRequest(loginDto.Email, loginDto.Password), cancellationToken);
            
            if (!string.IsNullOrEmpty(token))
            {
                resultObj.Result = token;
                resultObj.IsSuccess = true;
                resultObj.StatusCode = System.Net.HttpStatusCode.OK;
                //return Results resultObj.Result;
                return Results.Ok(new { Token = token });
            }
            else
            {
                resultObj.IsSuccess = false;
                resultObj.StatusCode = System.Net.HttpStatusCode.Unauthorized;
                resultObj.ErrorMessage.Add("Invalid email or password.");
                return Results.Unauthorized();
            }
        }
    }
}
