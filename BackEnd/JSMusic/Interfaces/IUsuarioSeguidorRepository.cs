using JSMusic.Models;

namespace JSMusic.Interfaces;

public interface IUsuarioSeguidorRepository
{
    Task<bool> SeguirAsync(int idUsuario, int idSeguidor);

    Task<bool> DeixarDeSeguirAsync(int idUsuario, int idSeguidor);

    Task<List<UsuarioSeguidor>> ListarSeguidoresAsync(int idUsuario);

    Task<List<UsuarioSeguidor>> ListarSeguindoAsync(int idUsuario);

    Task<bool> VerificarSeguimentoAsync(int idUsuario, int idSeguidor);

    Task<int> ContarSeguidoresAsync(int idUsuario);

    Task<int> ContarSeguindoAsync(int idUsuario);
}