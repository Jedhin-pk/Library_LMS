using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LibraryMangement.Application.Models
{
    public class CommonLookUp
    {
        public int Value { get; set; }
        public string DisplayText { get; set; }
        public string DisplayCode { get; set; }
        public short? Active { get; set; }
        public int? GroupId { get; set; }
        public string GroupName { get; set; }
    }
}
