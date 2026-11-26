using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Lookuptype : GeneralAttribute
    {
        public int LookuptypeId { get; set; }
        public string? Name { get; set; }         // e.g., "Genre", "Language"
        public string? Description { get; set; }  // Optional details about the type
    }
}
