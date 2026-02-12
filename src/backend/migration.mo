import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Storage "blob-storage/Storage";

module {
  // Original types
  type OldPost = {
    id : Text;
    creator : Principal;
    caption : Text;
    storageAsset : Storage.ExternalBlob;
    createdAt : Nat;
    likes : Nat;
  };

  type OldActor = {
    posts : Map.Map<Text, OldPost>;
    postLikes : Map.Map<Text, Map.Map<Principal, Bool>>;
    nextPostId : Nat;
  };

  // New types
  type NewPost = {
    id : Text;
    creator : Principal;
    caption : Text;
    storageAsset : Storage.ExternalBlob;
    createdAt : Nat;
    likes : Nat;
    favorites : Nat;
  };

  type NewActor = {
    posts : Map.Map<Text, NewPost>;
    followers : Map.Map<Principal, Map.Map<Principal, Bool>>;
    favorites : Map.Map<Text, Map.Map<Principal, Bool>>;
    postComments : Map.Map<Text, Map.Map<Nat, Comment>>;
    postLikes : Map.Map<Text, Map.Map<Principal, Bool>>;
    nextPostId : Nat;
    nextCommentId : Nat;
  };

  type Comment = {
    id : Nat;
    postId : Text;
    commenter : Principal;
    content : Text;
    createdAt : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newPosts = old.posts.map<Text, OldPost, NewPost>(
      func(_id, oldPost) {
        { oldPost with favorites = 0 };
      }
    );

    {
      posts = newPosts;
      followers = Map.empty<Principal, Map.Map<Principal, Bool>>();
      favorites = Map.empty<Text, Map.Map<Principal, Bool>>();
      postComments = Map.empty<Text, Map.Map<Nat, Comment>>();
      postLikes = old.postLikes;
      nextPostId = old.nextPostId;
      nextCommentId = 0;
    };
  };
};
