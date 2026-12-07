
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;
using JSMusic.Data;

namespace JSMusic.Repositories
{
    public class UsuarioRepository : IUsuarioRepository
    {
        private readonly AppDbContext _context;

        public UsuarioRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<Usuario?> BuscarPorIdAsync(int id)
        {
            return await _context.Usuarios
                .FirstOrDefaultAsync(u => u.IdUsuario == id);
        }

        public async Task<Usuario?> BuscarPorEmailAsync(string email)
        {
            return await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task<List<Usuario>> ListarAsync()
        {
            return await _context.Usuarios.ToListAsync();
        }

        public async Task<Usuario> CadastrarAsync(Usuario usuario)
        {
            await _context.Usuarios.AddAsync(usuario);
            await _context.SaveChangesAsync();

            return usuario;
        }

        public async Task AtualizarAsync(Usuario usuario)
        {
            _context.Usuarios.Update(usuario);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> EmailExisteAsync(string email)
        {
            return await _context.Usuarios
                .AnyAsync(u => u.Email == email);
        }

        public async Task<bool> ExcluirAsync(int id)
        {
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.IdUsuario == id);

            if (usuario == null)
                return false;

            // IDs das playlists do usuário
            var idsPlaylists = await _context.Playlists
                .Where(p => p.IdUsuario == id)
                .Select(p => p.IdPlaylist)
                .ToListAsync();

            // Excluir músicas associadas às playlists
            var musicasPlaylist = await _context.PlaylistMusicas
                .Where(pm => idsPlaylists.Contains(pm.IdPlaylist))
                .ToListAsync();

            _context.PlaylistMusicas.RemoveRange(musicasPlaylist);

            // Excluir playlists
            var playlists = await _context.Playlists
                .Where(p => p.IdUsuario == id)
                .ToListAsync();

            _context.Playlists.RemoveRange(playlists);

            // Excluir relacionamentos de seguidores
            var seguidores = await _context.UsuarioSeguidors
                .Where(us => us.IdUsuario == id || us.IdSeguidor == id)
                .ToListAsync();

            _context.UsuarioSeguidors.RemoveRange(seguidores);

            // Excluir usuário
            _context.Usuarios.Remove(usuario);

            await _context.SaveChangesAsync();

            return true;
        }
        // LISTAR PREFERÊNCIAS DO USUÁRIO
        public async Task<List<PreferenciaGenero>> ListarPreferenciasAsync(int idUsuario)
        {
            return await _context.PreferenciaGeneros
                .Where(p => p.IdUsuario == idUsuario)
                .ToListAsync();
        }

        // SALVAR PREFERÊNCIAS DO USUÁRIO
        public async Task SalvarPreferenciasAsync(int idUsuario, List<string> generos)
        {
            // Buscar preferências antigas
            var preferenciasAntigas = await _context.PreferenciaGeneros
                .Where(p => p.IdUsuario == idUsuario)
                .ToListAsync();

            // Remover preferências antigas
            _context.PreferenciaGeneros.RemoveRange(preferenciasAntigas);

            // Remover duplicados e espaços extras
            var generosUnicos = generos
                .Where(g => !string.IsNullOrWhiteSpace(g))
                .Select(g => g.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            // Adicionar novas preferências
            var novasPreferencias = generosUnicos.Select(g => new PreferenciaGenero
            {
                IdUsuario = idUsuario,
                Genero = g
            });

            await _context.PreferenciaGeneros.AddRangeAsync(novasPreferencias);

            // Marcar preferências como configuradas
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.IdUsuario == idUsuario);

            if (usuario != null)
            {
                usuario.PreferenciasConfiguradas = true;
            }

            await _context.SaveChangesAsync();
        }
    }
}
