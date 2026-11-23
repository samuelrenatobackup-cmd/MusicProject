using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Album
{
    public int IdAlbum { get; set; }

    public string Nome { get; set; } = null!;

    public DateOnly? DataLancamento { get; set; }

    public virtual ICollection<Artistum> IdArtista { get; set; } = new List<Artistum>();

    public virtual ICollection<Musica> IdMusicas { get; set; } = new List<Musica>();
}
