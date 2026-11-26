using System;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class Lookup : GeneralAttribute
    {
        public int LookupId { get; set; }
        public int LookUpTypeId { get; set; }
        public virtual Lookuptype LookUpType { get; set; }
        public string? Code { get; set; }   
        public string? Value { get; set; } 
        public string? Description { get; set; }
    }
}
