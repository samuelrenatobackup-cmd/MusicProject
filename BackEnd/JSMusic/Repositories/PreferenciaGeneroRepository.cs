
using JSMusic.Data;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;

namespace JSMusic.Repositories
{
    public class PreferenciaGeneroRepository : IPreferenciaGeneroRepository
    {
        private readonly AppDbContext _context;

        public PreferenciaGeneroRepository(AppDbContext context)
        {
            _context = context;
        }

        // Listar gêneros de um usuário
        public async Task<List<string>> ListarPorUsuarioAsync(int idUsuario)
        {
            return await _context.PreferenciaGeneros
                .AsNoTracking()
                .Where(p => p.IdUsuario == idUsuario)
                .Select(p => p.Genero)
                .ToListAsync();
        }

        // Salvar ou atualizar gêneros de um usuário
        public async Task<bool> SalvarAsync(
            int idUsuario,
            List<string> generos)
        {
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.IdUsuario == idUsuario);

            if (usuario == null)
                return false;

            // Limpar e remover gêneros duplicados
            var generosLimpos = generos
                .Where(g => !string.IsNullOrWhiteSpace(g))
                .Select(g => g.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            // Remover preferências antigas
            var preferenciasAntigas = await _context.PreferenciaGeneros
                .Where(p => p.IdUsuario == idUsuario)
                .ToListAsync();

            _context.PreferenciaGeneros.RemoveRange(preferenciasAntigas);

            // Adicionar novas preferências
            foreach (var genero in generosLimpos)
            {
                _context.PreferenciaGeneros.Add(new PreferenciaGenero
                {
                    IdUsuario = idUsuario,
                    Genero = genero
                });
            }

            // Marcar que o usuário já configurou suas preferências
            usuario.PreferenciasConfiguradas = true;

            await _context.SaveChangesAsync();

            return true;
        }
    }
}
