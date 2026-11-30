namespace JSMusic.DTOs;

public class UsuarioSeguidorDTO
{
    public int IdUsuario { get; set; }
    public int IdSeguidor { get; set; }
    public DateTime DataSeguimento { get; set; }
}
public class UsuarioSeguidorUsuarioDTO
{
    public int IdUsuario { get; set; }
    public string Nome { get; set; } = null!;
}