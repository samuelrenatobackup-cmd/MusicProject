using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Artistum
{
    public int IdArtista { get; set; }

    public int IdUsuario { get; set; }

    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;

    public virtual ICollection<Album> IdAlbums { get; set; } = new List<Album>();

    public virtual ICollection<Musica> IdMusicas { get; set; } = new List<Musica>();
}
