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
            CreateMap<User, UserDto>().ReverseMap();
            CreateMap<UserCreateDto, User>().ReverseMap();
            CreateMap<UserUpdateDto, User>()
                .ForMember(user => user.UserId, options => options.Ignore())
                .ReverseMap();

        }
    }
}
