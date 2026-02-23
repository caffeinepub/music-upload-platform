import CreateArtistForm from '../components/CreateArtistForm';

export default function CreateArtistPage() {
  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
            Join Our Global Community
          </h1>
          <p className="text-lg text-muted-foreground">
            Create your artist profile and start sharing your music with the world
          </p>
        </div>
        <CreateArtistForm />
      </div>
    </div>
  );
}
