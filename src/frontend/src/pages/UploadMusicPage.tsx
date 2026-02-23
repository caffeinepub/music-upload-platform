import UploadTrackForm from '../components/UploadTrackForm';

export default function UploadMusicPage() {
  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
            Share Your Music
          </h1>
          <p className="text-lg text-muted-foreground">
            Upload your tracks and let the world hear your sound
          </p>
        </div>
        <UploadTrackForm />
      </div>
    </div>
  );
}
