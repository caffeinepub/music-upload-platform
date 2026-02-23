import MusicGallery from '../components/MusicGallery';

export default function BrowseMusicPage() {
  return (
    <div className="relative">
      <div
        className="relative h-[400px] bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/generated/hero-music.dim_1920x1080.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />
        <div className="relative container h-full flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white drop-shadow-lg">
            Discover Music from Around the World
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl drop-shadow-md">
            Experience diverse sounds and cultures through the universal language of music
          </p>
        </div>
      </div>

      <div className="container py-12">
        <MusicGallery />
      </div>
    </div>
  );
}
