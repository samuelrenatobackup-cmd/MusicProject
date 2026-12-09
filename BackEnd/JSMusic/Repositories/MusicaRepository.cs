
using JSMusic.Data;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;

namespace JSMusic.Repositories
{
    public class MusicaRepository : IMusicaRepository
    {
        private readonly AppDbContext _context;

        public MusicaRepository(AppDbContext context)
        {
            _context = context;
        }

        // Buscar pelo ID interno
        public async Task<Musica?> BuscarPorIdAsync(int id)
        {
            return await _context.Musicas
                .FirstOrDefaultAsync(m => m.IdMusica == id);
        }

        // Buscar pelo ID do Spotify
        public async Task<Musica?> BuscarPorSpotifyIdAsync(string spotifyId)
        {
            return await _context.Musicas
                .FirstOrDefaultAsync(m => m.SpotifyId == spotifyId);
        }

        // Listar músicas
        public async Task<List<Musica>> ListarAsync()
        {
            return await _context.Musicas
                .AsNoTracking()
                .ToListAsync();
        }

        // Buscar pelo nome
        public async Task<List<Musica>> BuscarPorNomeAsync(string nome)
        {
            return await _context.Musicas
                .AsNoTracking()
                .Where(m => EF.Functions.Like(m.Nome, $"%{nome}%"))
                .ToListAsync();
        }

        // Cadastrar música
        public async Task<Musica> CadastrarAsync(Musica musica)
        {
            await _context.Musicas.AddAsync(musica);
            await _context.SaveChangesAsync();

            return musica;
        }
        public async Task<Musica> AtualizarAsync(Musica musica)
        {
            await _context.SaveChangesAsync();
            return musica;
        }
    }
}
