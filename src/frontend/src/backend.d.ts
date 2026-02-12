import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    content: string;
    commenter: Principal;
    createdAt: bigint;
    postId: PostId;
}
export type PostId = string;
export interface Post {
    id: string;
    creator: Principal;
    favorites: bigint;
    createdAt: bigint;
    likes: bigint;
    caption: string;
    storageAsset: ExternalBlob;
}
export interface StatsDashboard {
    totalLikes: bigint;
    totalFollowers: bigint;
    totalPosts: bigint;
    totalComments: bigint;
}
export interface FollowerStats {
    creator: Principal;
    totalLikes: bigint;
    followers: bigint;
}
export interface FeedResponse {
    posts: Array<Post>;
    nextPageToken?: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: string, content: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(caption: string, storageAsset: ExternalBlob): Promise<string>;
    favoritePost(postId: string): Promise<void>;
    followCreator(creator: Principal): Promise<void>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(postId: string): Promise<Array<Comment>>;
    getCreatorStats(creator: Principal): Promise<FollowerStats | null>;
    getFavorites(postId: string): Promise<Array<Principal>>;
    getFavoritesCount(postId: string): Promise<bigint>;
    getFeed(pageSize: bigint, _pageToken: string | null): Promise<FeedResponse>;
    getFollowers(creator: Principal): Promise<Array<Principal>>;
    getPost(postId: string): Promise<Post>;
    getStats(): Promise<StatsDashboard>;
    getStorageAsset(postId: string): Promise<ExternalBlob | null>;
    hasLikedPost(postId: string, profile: Principal): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    isFavorite(postId: string, user: Principal): Promise<boolean>;
    isFollower(creator: Principal, follower: Principal): Promise<boolean>;
    likePost(postId: string): Promise<void>;
    unlikePost(postId: string): Promise<void>;
}
