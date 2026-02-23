import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Runtime "mo:core/Runtime";

actor {
  include MixinStorage();

  type ArtistId = Nat;
  type TrackId = Nat;

  type Artist = {
    id : ArtistId;
    name : Text;
    bio : Text;
    profileImage : ?Storage.ExternalBlob;
    createdAt : Time.Time;
  };

  module Artist {
    public func compare(artist1 : Artist, artist2 : Artist) : Order.Order {
      Nat.compare(artist1.id, artist2.id);
    };
  };

  type Track = {
    id : TrackId;
    title : Text;
    genre : Text;
    description : Text;
    artistId : ArtistId;
    audioFile : Storage.ExternalBlob;
    uploadedAt : Time.Time;
    fileType : Text;
    fileSize : Nat;
    duration : ?Nat;
  };

  module Track {
    public func compare(track1 : Track, track2 : Track) : Order.Order {
      Nat.compare(track1.id, track2.id);
    };

    public func compareByArtist(track1 : Track, track2 : Track) : Order.Order {
      switch (Nat.compare(track1.artistId, track2.artistId)) {
        case (#equal) {
          Nat.compare(track1.id, track2.id);
        };
        case (order) { order };
      };
    };
  };

  let artistStore = Map.empty<ArtistId, Artist>();
  let trackStore = Map.empty<TrackId, Track>();
  var nextArtistId = 1;
  var nextTrackId = 1;

  public shared ({ caller }) func createArtist(name : Text, bio : Text, profileImage : ?Storage.ExternalBlob) : async ArtistId {
    let artistId = getNextArtistId();
    let artist = {
      id = artistId;
      name;
      bio;
      profileImage;
      createdAt = Time.now();
    };
    artistStore.add(artistId, artist);
    artistId;
  };

  public shared ({ caller }) func uploadTrack(title : Text, genre : Text, description : Text, artistId : ArtistId, audioFile : Storage.ExternalBlob, fileType : Text, fileSize : Nat, duration : ?Nat) : async TrackId {
    validateArtistExists(artistId);

    let trackId = getNextTrackId();
    let track = {
      id = trackId;
      title;
      genre;
      description;
      artistId;
      audioFile;
      uploadedAt = Time.now();
      fileType;
      fileSize;
      duration;
    };
    trackStore.add(trackId, track);
    trackId;
  };

  public query ({ caller }) func getAllTracks() : async [Track] {
    trackStore.values().toArray().sort();
  };

  public query ({ caller }) func getTracksByArtist(artistId : ArtistId) : async [Track] {
    validateArtistExists(artistId);

    let filteredTracks = trackStore.values().toArray().filter(
      func(track) { track.artistId == artistId }
    );
    filteredTracks.sort(Track.compareByArtist);
  };

  public shared ({ caller }) func deleteTrack(artistId : ArtistId, trackId : TrackId) : async () {
    validateArtistExists(artistId);
    let track = getTrackById(trackId);

    if (track.artistId != artistId) {
      Runtime.trap("Track does not belong to artist");
    };

    trackStore.remove(trackId);
  };

  public query ({ caller }) func getArtist(artistId : ArtistId) : async Artist {
    getArtistById(artistId);
  };

  public query ({ caller }) func getTrack(trackId : TrackId) : async Track {
    getTrackById(trackId);
  };

  func getNextArtistId() : ArtistId {
    let id = nextArtistId;
    nextArtistId += 1;
    id;
  };

  func getNextTrackId() : TrackId {
    let id = nextTrackId;
    nextTrackId += 1;
    id;
  };

  func getArtistById(artistId : ArtistId) : Artist {
    switch (artistStore.get(artistId)) {
      case (null) {
        Runtime.trap("Artist does not exist");
      };
      case (?artist) { artist };
    };
  };

  func getTrackById(trackId : TrackId) : Track {
    switch (trackStore.get(trackId)) {
      case (null) {
        Runtime.trap("Track does not exist");
      };
      case (?track) { track };
    };
  };

  func validateArtistExists(artistId : ArtistId) {
    switch (artistStore.get(artistId)) {
      case (null) {
        Runtime.trap("Artist does not exist");
      };
      case (?_) {};
    };
  };
};
