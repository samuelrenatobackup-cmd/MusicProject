using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Genero
{
    public int IdGenero { get; set; }

    public string Nome { get; set; } = null!;

    public virtual ICollection<Musica> IdMusicas { get; set; } = new List<Musica>();
}
