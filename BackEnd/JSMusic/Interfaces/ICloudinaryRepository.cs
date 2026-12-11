
using Microsoft.AspNetCore.Http;

namespace JSMusic.Interfaces
{
    public interface ICloudinaryRepository
    {
        Task<string> UploadAudioAsync(IFormFile audio);

        Task<string> UploadImagemAsync(IFormFile imagem);
    }
}
