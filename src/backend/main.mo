import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Blob "mo:core/Blob";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  module Post {
    public func compare(post1 : Post, post2 : Post) : Order.Order {
      Nat.compare(post2.createdAt, post1.createdAt);
    };
  };

  module Comment {
    public func compare(comment1 : Comment, comment2 : Comment) : Order.Order {
      Nat.compare(comment2.createdAt, comment1.createdAt);
    };
  };

  module FollowerStats {
    public func compareByFollowers(stats1 : FollowerStats, stats2 : FollowerStats) : Order.Order {
      Nat.compare(stats2.followers, stats1.followers);
    };
  };

  public type PostId = Text;
  public type CommentId = Nat;

  public type Post = {
    id : Text;
    creator : Principal;
    caption : Text;
    storageAsset : Storage.ExternalBlob;
    createdAt : Nat;
    likes : Nat;
    favorites : Nat;
  };

  public type FeedResponse = {
    posts : [Post];
    nextPageToken : ?Text;
  };

  public type Comment = {
    id : CommentId;
    postId : PostId;
    commenter : Principal;
    content : Text;
    createdAt : Nat;
  };

  public type FollowerStats = {
    creator : Principal;
    followers : Nat;
    totalLikes : Nat;
  };

  public type PostStats = {
    post : Post;
    comments : [Comment];
    favorites : Nat;
  };

  public type StatsDashboard = {
    totalFollowers : Nat;
    totalLikes : Nat;
    totalComments : Nat;
    totalPosts : Nat;
  };

  let posts = Map.empty<Text, Post>();
  let followers = Map.empty<Principal, Map.Map<Principal, Bool>>();
  let favorites = Map.empty<Text, Map.Map<Principal, Bool>>();
  let postComments = Map.empty<Text, Map.Map<CommentId, Comment>>();
  let postLikes = Map.empty<Text, Map.Map<Principal, Bool>>();
  var nextPostId = 0;
  var nextCommentId = 0;

  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public shared ({ caller }) func createPost(caption : Text, storageAsset : Storage.ExternalBlob) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let postId = nextPostId.toText();
    nextPostId += 1;

    let post : Post = {
      id = postId;
      creator = caller;
      caption;
      storageAsset;
      createdAt = Time.now().toNat();
      likes = 0;
      favorites = 0;
    };

    posts.add(postId, post);
    postComments.add(postId, Map.empty<CommentId, Comment>());
    favorites.add(postId, Map.empty<Principal, Bool>());
    postLikes.add(postId, Map.empty<Principal, Bool>());
    postId;
  };

  public shared ({ caller }) func likePost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (?post) {
        if (post.creator == caller) {
          Runtime.trap("Post creator cannot like own post");
        };

        switch (postLikes.get(postId)) {
          case (?likesMap) {
            if (likesMap.containsKey(caller)) {
              Runtime.trap("User has already liked this post");
            };
            likesMap.add(caller, true);
            let updatedPost : Post = {
              post with
              likes = post.likes + 1;
            };
            posts.add(postId, updatedPost);
          };
          case (null) {
            Runtime.trap("Post likes data not found");
          };
        };
      };
      case (null) { Runtime.trap("Post not found") };
    };
  };

  public shared ({ caller }) func unlikePost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(postId)) {
      case (?post) {
        if (post.creator == caller) {
          Runtime.trap("Post creator cannot unlike own post");
        };

        switch (postLikes.get(postId)) {
          case (?likesMap) {
            if (not likesMap.containsKey(caller)) {
              Runtime.trap("User has not liked this post");
            };
            likesMap.remove(caller);
            let updatedPost : Post = {
              post with
              likes = if (post.likes > 0) { post.likes - 1 } else { 0 };
            };
            posts.add(postId, updatedPost);
          };
          case (null) {
            Runtime.trap("Post likes data not found");
          };
        };
      };
      case (null) { Runtime.trap("Post not found") };
    };
  };

  public query ({ caller }) func getFollowers(creator : Principal) : async [Principal] {
    switch (followers.get(creator)) {
      case (?followerMap) { followerMap.keys().toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getFavorites(postId : Text) : async [Principal] {
    switch (favorites.get(postId)) {
      case (?favoriteMap) { favoriteMap.keys().toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getComments(postId : Text) : async [Comment] {
    switch (postComments.get(postId)) {
      case (?commentsMap) {
        commentsMap.values().toArray();
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func hasLikedPost(postId : Text, profile : Principal) : async Bool {
    switch (postLikes.get(postId)) {
      case (?likes) {
        likes.containsKey(profile);
      };
      case (null) { false };
    };
  };

  public query ({ caller }) func isFollower(creator : Principal, follower : Principal) : async Bool {
    switch (followers.get(creator)) {
      case (?followerMap) { followerMap.containsKey(follower) };
      case (null) { false };
    };
  };

  public query ({ caller }) func isFavorite(postId : Text, user : Principal) : async Bool {
    switch (favorites.get(postId)) {
      case (?favoriteMap) { favoriteMap.containsKey(user) };
      case (null) { false };
    };
  };

  public query ({ caller }) func getStorageAsset(postId : Text) : async ?Storage.ExternalBlob {
    switch (posts.get(postId)) {
      case (?post) { ?post.storageAsset };
      case (null) { null };
    };
  };

  public query ({ caller }) func getFeed(pageSize : Nat, _pageToken : ?Text) : async FeedResponse {
    if (pageSize == 0) {
      Runtime.trap("Page size cannot be zero");
    };

    let sortedPosts = posts.values().toArray().sort();
    let totalPosts = sortedPosts.size();
    let effectivePageSize = if (pageSize > totalPosts) { totalPosts } else {
      pageSize;
    };
    let pagePosts = sortedPosts.sliceToArray(0, effectivePageSize);

    let nextPageToken = if (effectivePageSize < totalPosts) {
      let nextIndex = effectivePageSize;
      if (nextIndex < totalPosts) {
        let nextId = sortedPosts[nextIndex].id;
        ?nextId;
      } else {
        null;
      };
    } else {
      null;
    };

    {
      posts = pagePosts;
      nextPageToken;
    };
  };

  public shared ({ caller }) func followCreator(creator : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only signed in users can follow creators");
    };

    if (caller == creator) {
      Runtime.trap("Cannot follow self");
    };

    let followerMap = switch (followers.get(creator)) {
      case (?followerMap) { followerMap };
      case (null) {
        let newMap = Map.empty<Principal, Bool>();
        followers.add(creator, newMap);
        newMap;
      };
    };

    if (followerMap.containsKey(caller)) {
      Runtime.trap("Already following creator");
    };

    followerMap.add(caller, true);
  };

  public shared ({ caller }) func favoritePost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only signed in users can favorite posts");
    };

    switch (favorites.get(postId)) {
      case (?favoriteMap) {
        if (favoriteMap.containsKey(caller)) {
          Runtime.trap("Post already favorited for this user");
        };
        favoriteMap.add(caller, true);
        switch (posts.get(postId)) {
          case (?post) {
            let updatedPost : Post = {
              post with
              favorites = post.favorites + 1;
            };
            posts.add(postId, updatedPost);
          };
          case (null) { Runtime.trap("Post not found") };
        };
      };
      case (null) { Runtime.trap("Could not find favorites") };
    };
  };

  public shared ({ caller }) func addComment(postId : Text, content : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only signed in users can comment");
    };

    let commentMap = switch (postComments.get(postId)) {
      case (?commentMap) { commentMap };
      case (null) {
        let newMap = Map.empty<CommentId, Comment>();
        postComments.add(postId, newMap);
        newMap;
      };
    };

    let duplicateMatch = commentMap.values().find(
      func(comment) {
        comment.commenter == caller and comment.content == content;
      }
    );

    switch (duplicateMatch) {
      case (?_comment) { Runtime.trap("Duplicate comment detected") };
      case (null) {
        let commentId = nextCommentId;
        nextCommentId += 1;

        let comment : Comment = {
          id = commentId;
          postId;
          commenter = caller;
          content;
          createdAt = Time.now().toNat();
        };
        commentMap.add(commentId, comment);
        commentId;
      };
    };
  };

  public query ({ caller }) func getPost(postId : Text) : async Post {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?post) { post };
    };
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    posts.values().toArray();
  };

  public query ({ caller }) func getCreatorStats(creator : Principal) : async ?FollowerStats {
    let followersCount = switch (followers.get(creator)) {
      case (?followerMap) { followerMap.size() };
      case (null) { 0 };
    };

    let postsForCreator = posts.filter(
      func(_postId, post) { post.creator == creator }
    );

    let totalLikes = postsForCreator.values().foldLeft(
      0,
      func(acc, post) { acc + post.likes },
    );

    ?{
      creator;
      followers = followersCount;
      totalLikes;
    };
  };

  public query ({ caller }) func getStats() : async StatsDashboard {
    let totalFollowers = followers.values().foldLeft(
      0,
      func(acc, followerMap) { acc + followerMap.size() },
    );

    let totalLikes = posts.values().foldLeft(
      0,
      func(acc, post) { acc + post.likes },
    );

    let totalComments = postComments.values().foldLeft(
      0,
      func(acc, commentMap) { acc + commentMap.size() },
    );

    let totalPosts = posts.size();

    {
      totalFollowers;
      totalLikes;
      totalComments;
      totalPosts;
    };
  };

  public query ({ caller }) func getFavoritesCount(postId : Text) : async Nat {
    switch (favorites.get(postId)) {
      case (?favoriteMap) { favoriteMap.size() };
      case (null) { 0 };
    };
  };
};
