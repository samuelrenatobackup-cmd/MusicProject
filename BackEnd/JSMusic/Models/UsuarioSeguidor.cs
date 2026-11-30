using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class UsuarioSeguidor
{
    public int IdUsuario { get; set; }

    public int IdSeguidor { get; set; }

    public DateTime DataSeguimento { get; set; }

    public virtual Usuario IdSeguidorNavigation { get; set; } = null!;

    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;
}
