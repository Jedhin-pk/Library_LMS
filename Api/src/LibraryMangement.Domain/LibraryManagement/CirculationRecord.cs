namespace LibraryMangement.Domain.LibraryManagement
{
    public class CirculationRecord : GeneralAttribute
    {
        public int CirculationRecordId { get; set; }
        public int BookId { get; set; }
        public Book Book { get; set; } = null!;
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public DateTime CheckedOutAt { get; set; }
        public DateTime DueAt { get; set; }
        public DateTime? ReturnedAt { get; set; }
    }
}
