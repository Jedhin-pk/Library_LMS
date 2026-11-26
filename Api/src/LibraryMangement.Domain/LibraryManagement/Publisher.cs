using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Publisher : GeneralAttribute
    {
        public int PublisherId { get; set; }
        public string? Name { get; set; }
        public string? Address { get; set; }
    }
}
