using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Book : GeneralAttribute
    {
        public int BookId { get; set; }
        public string? Title { get; set; }
        public int AuthorId { get; set; }
        public Author Author { get; set; }
        public string? ISBN { get; set; }
        public int PublisherId { get; set; }
        public Publisher Publisher { get; set; }
        public int? CopiesAvailable { get; set; }
        public string Language { get; set; }
        public string location { get; set; }
    }
}
