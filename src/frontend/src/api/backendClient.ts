import { backendInterface, Post, FeedResponse, Comment, FollowerStats, StatsDashboard } from '../backend';
import { ExternalBlob } from '../backend';
import { Principal } from '@dfinity/principal';

export class BackendClient {
  constructor(private actor: backendInterface) {}

  async getFeed(pageSize: number, pageToken?: string): Promise<FeedResponse> {
    try {
      return await this.actor.getFeed(BigInt(pageSize), pageToken || null);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load feed');
    }
  }

  async getPost(postId: string): Promise<Post> {
    try {
      return await this.actor.getPost(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load post');
    }
  }

  async getStorageAsset(postId: string): Promise<ExternalBlob | null> {
    try {
      return await this.actor.getStorageAsset(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load video');
    }
  }

  async createPost(caption: string, videoBlob: ExternalBlob): Promise<string> {
    try {
      return await this.actor.createPost(caption, videoBlob);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create post');
    }
  }

  async likePost(postId: string): Promise<void> {
    try {
      await this.actor.likePost(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to like post');
    }
  }

  async unlikePost(postId: string): Promise<void> {
    try {
      await this.actor.unlikePost(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to unlike post');
    }
  }

  async followCreator(creator: Principal): Promise<void> {
    try {
      await this.actor.followCreator(creator);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to follow creator');
    }
  }

  async isFollower(creator: Principal, follower: Principal): Promise<boolean> {
    try {
      return await this.actor.isFollower(creator, follower);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to check follow status');
    }
  }

  async favoritePost(postId: string): Promise<void> {
    try {
      await this.actor.favoritePost(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to favorite post');
    }
  }

  async isFavorite(postId: string, user: Principal): Promise<boolean> {
    try {
      return await this.actor.isFavorite(postId, user);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to check favorite status');
    }
  }

  async getFavoritesCount(postId: string): Promise<number> {
    try {
      const count = await this.actor.getFavoritesCount(postId);
      return Number(count);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get favorites count');
    }
  }

  async getComments(postId: string): Promise<Comment[]> {
    try {
      return await this.actor.getComments(postId);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load comments');
    }
  }

  async addComment(postId: string, content: string): Promise<bigint> {
    try {
      return await this.actor.addComment(postId, content);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to add comment');
    }
  }

  async getCreatorStats(creator: Principal): Promise<FollowerStats | null> {
    try {
      return await this.actor.getCreatorStats(creator);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load creator stats');
    }
  }

  async getStats(): Promise<StatsDashboard> {
    try {
      return await this.actor.getStats();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to load stats');
    }
  }
}
