using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Usuario
{
    public int IdUsuario { get; set; }

    public string Nome { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Senha { get; set; } = null!;

    public string TipoUsuario { get; set; } = null!;

    public bool Ativo { get; set; }

    public virtual Artistum? Artistum { get; set; }

    public virtual Playlist? Playlist { get; set; }

    public virtual ICollection<UsuarioSeguidor> UsuarioSeguidorIdSeguidorNavigations { get; set; } = new List<UsuarioSeguidor>();

    public virtual ICollection<UsuarioSeguidor> UsuarioSeguidorIdUsuarioNavigations { get; set; } = new List<UsuarioSeguidor>();
}
