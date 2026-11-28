using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Book : GeneralAttribute
    {
        public int BookId { get; set; }
        public string? Title { get; set; }
        public string? Author { get; set; }
        public string? ISBN { get; set; }
        public string? Publisher { get; set; }
        public int TotalCopies { get; set; }
        public string Language { get; set; }
        public string location { get; set; }
    }
}
