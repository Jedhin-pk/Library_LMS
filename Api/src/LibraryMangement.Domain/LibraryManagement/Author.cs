using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Author : GeneralAttribute
    {
        public int AuthorId { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Biography { get; set; }

    }
}
