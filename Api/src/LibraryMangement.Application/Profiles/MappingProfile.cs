using AutoMapper;
using LibraryMangement.Application.DTOs.User;
using LibraryMangement.Domain.LibraryManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.Profiles
{
    public class MappingProfile:Profile
    {
        public MappingProfile()
        {
            CreateMap<User, UserDto>()
                .ForMember(dto => dto.Permissions, options => options.MapFrom(user =>
                    string.IsNullOrWhiteSpace(user.Permissions)
                        ? Array.Empty<string>()
                        : user.Permissions.Split(',', StringSplitOptions.RemoveEmptyEntries)));
            CreateMap<UserCreateDto, User>()
                .ForMember(user => user.Permissions, options => options.MapFrom(dto =>
                    dto.Permissions == null ? null : string.Join(',', dto.Permissions)));
            CreateMap<UserUpdateDto, User>()
                .ForMember(user => user.UserId, options => options.Ignore())
                .ForMember(user => user.Permissions, options => options.MapFrom(dto =>
                    dto.Permissions == null ? null : string.Join(',', dto.Permissions)));

        }
    }
}
