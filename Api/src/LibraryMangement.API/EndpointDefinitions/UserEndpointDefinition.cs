using LibraryMangement.Application.Commands.User;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Application.Models;
using LibraryMangement.Application.Queries.User;
using LibraryMangement.Domain.LibraryManagement;
using MediatR;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class UserEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var userRouteGroup = app.MapGroup("/api/users").WithTags("Users");//.RequireAuthorization();

            userRouteGroup.MapGet("/", GetAllUsers).WithName("GetUsers").Produces<APIResponse>(200, "application/json");

            userRouteGroup.MapGet("/{id}", GetUserById).WithName("GetUserById").Produces<APIResponse>(200, "application/json").Produces(404);

            userRouteGroup.MapPost("/", CreateUser).WithName("CreateUser").Accepts<APIResponse>("application/json").Produces<APIResponse>(201, "application/json");

            userRouteGroup.MapPut("/{id}", UpdateUser).WithName("UpdateUser").Accepts<APIResponse>("application/json").Produces<APIResponse>(200, "application/json").Produces(404);

            userRouteGroup.MapDelete("/{id}", DeleteUser).WithName("DeleteUser").Produces(204).Produces(404);
        }

        private static async Task<IResult> GetAllUsers(IMediator mediator)
        {
            APIResponse resultObj = new();

            var users = await mediator.Send(new GetAllUserRequest());

            if(users is not null)
            {
                resultObj.Result = users;
                resultObj.IsSuccess = true;
                resultObj.StatusCode = System.Net.HttpStatusCode.OK;
                return TypedResults.Ok(users);
            }
            else
            {
                resultObj.IsSuccess = false;
                resultObj.StatusCode = System.Net.HttpStatusCode.NotFound;
                resultObj.ErrorMessage.Add("No users found.");
                return Results.NotFound(resultObj);
            }   
        }

        private static async Task<IResult> GetUserById(int id, IMediator mediator)
        {
            APIResponse resultObj = new();

            var user = await mediator.Send(new GetUserByIdRequest { Id = id });
            
            if (user is not null)
            {
                resultObj.Result = user;
                resultObj.IsSuccess = true;
                resultObj.StatusCode = System.Net.HttpStatusCode.OK;
                return TypedResults.Ok(user);
            }
            else
            {
                resultObj.IsSuccess = false;
                resultObj.StatusCode = System.Net.HttpStatusCode.NotFound;
                resultObj.ErrorMessage.Add("No users found.");
                return Results.NotFound(resultObj);
            }

        }
        private static async Task<IResult> CreateUser(UserCreateDto userCreateDto, IMediator mediator)
        {
            APIResponse resultObj = new();

            var createdUser = await mediator.Send(new CreateUserCommand { UserCreateDto = userCreateDto });
            
            if (createdUser is not null)
            {
                resultObj.Result = createdUser;
                resultObj.IsSuccess = true;
                resultObj.StatusCode = System.Net.HttpStatusCode.OK;
                return TypedResults.Ok(resultObj);
            }
            else {
                return TypedResults.NotFound(resultObj);
            }
            
        }
        private static async Task<IResult> UpdateUser(int id, UserUpdateDto userUpdateDto, IMediator mediator)
        {
            APIResponse resultObj = new();
            var updatedUser = await mediator.Send(new UpdateUserCommand { UserId = id, UserUpdateDto = userUpdateDto });

            if (updatedUser is not null)
            {
                resultObj.Result = updatedUser;
                resultObj.IsSuccess = true;
                resultObj.StatusCode = System.Net.HttpStatusCode.OK;
                return TypedResults.Ok(resultObj);
            }

            resultObj.IsSuccess = false;
            resultObj.StatusCode = System.Net.HttpStatusCode.NotFound;
            resultObj.ErrorMessage.Add($"User with Id {id} not found.");
            return TypedResults.NotFound(resultObj);
        }
        private static async Task<IResult> DeleteUser(int id, IMediator mediator)
        {
            var deleted = await mediator.Send(new DeleteUserCommand { Id = id });
            return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
        }
    }
}
