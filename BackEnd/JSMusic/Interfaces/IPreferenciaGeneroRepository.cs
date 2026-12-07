
using JSMusic.Models;

namespace JSMusic.Interfaces
{
    public interface IPreferenciaGeneroRepository
    {
        Task<List<string>> ListarPorUsuarioAsync(int idUsuario);

        Task<bool> SalvarAsync(
            int idUsuario,
            List<string> generos
        );
    }
}
