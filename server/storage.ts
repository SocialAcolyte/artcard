import { type User, type InsertUser, type Post, type InsertPost, type UserCustomization, type InsertCustomization, type Like, type InsertLike } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPostsByUser(userId: string): Promise<Post[]>;
  createPost(post: InsertPost, userId: string): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  
  // Customization
  getUserCustomization(userId: string): Promise<UserCustomization | undefined>;
  createCustomization(customization: InsertCustomization, userId: string): Promise<UserCustomization>;
  updateCustomization(userId: string, updates: Partial<UserCustomization>): Promise<UserCustomization | undefined>;
  
  // Likes
  getLike(userId: string, postId: string): Promise<Like | undefined>;
  createLike(like: InsertLike): Promise<Like>;
  deleteLike(userId: string, postId: string): Promise<boolean>;
  getPostLikes(postId: string): Promise<Like[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private customizations: Map<string, UserCustomization>;
  private likes: Map<string, Like>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.customizations = new Map();
    this.likes = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample users
    const user1: User = {
      id: "user1",
      username: "digitaldreamer",
      displayName: "DigitalDreamer",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
      bio: "Creating digital dreams and cosmic art",
      createdAt: new Date("2024-01-01"),
    };
    
    const user2: User = {
      id: "user2", 
      username: "aiartist",
      displayName: "AIArtist",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b56b1db7?w=100&h=100&fit=crop&crop=face",
      bio: "AI-generated visions of tomorrow",
      createdAt: new Date("2024-01-02"),
    };

    this.users.set(user1.id, user1);
    this.users.set(user2.id, user2);

    // Create sample posts
    const post1: Post = {
      id: "post1",
      userId: "user1",
      title: "Cosmic Flux",
      description: "A journey through digital dimensions with flowing particles and cosmic energy.",
      imageUrl: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&h=600&fit=crop",
      artType: "digital-art",
      layers: 8,
      hasAudio: true,
      hasVideo: false,
      tags: ["abstract", "cosmic", "digital"],
      likes: 2400,
      comments: 89,
      shares: 156,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    };

    const post2: Post = {
      id: "post2",
      userId: "user2", 
      title: "Neon Dreams",
      description: "AI-crafted vision of tomorrow's cityscape with flowing digital currents.",
      imageUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=600&fit=crop",
      artType: "ai-generated",
      layers: 5,
      hasAudio: false,
      hasVideo: true,
      tags: ["ai", "cityscape", "neon"],
      likes: 3700,
      comments: 142,
      shares: 298,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    };

    this.posts.set(post1.id, post1);
    this.posts.set(post2.id, post2);

    // Create default customizations
    const customization1: UserCustomization = {
      id: "custom1",
      userId: "user1",
      theme: "dark",
      fontFamily: "inter",
      backgroundColor: "gradient-purple-pink",
      displayMode: "embedded",
      smoothTransitions: true,
      hoverEffects: true,
      autoPlayMedia: false,
      customColors: null,
    };

    this.customizations.set("user1", customization1);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getPosts(limit = 20, offset = 0): Promise<Post[]> {
    const posts = Array.from(this.posts.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(offset, offset + limit);
    return posts;
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter(post => post.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createPost(insertPost: InsertPost, userId: string): Promise<Post> {
    const id = randomUUID();
    const post: Post = {
      ...insertPost,
      id,
      userId,
      likes: 0,
      comments: 0, 
      shares: 0,
      createdAt: new Date()
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  // Customization
  async getUserCustomization(userId: string): Promise<UserCustomization | undefined> {
    return this.customizations.get(userId);
  }

  async createCustomization(insertCustomization: InsertCustomization, userId: string): Promise<UserCustomization> {
    const id = randomUUID();
    const customization: UserCustomization = {
      ...insertCustomization,
      id,
      userId
    };
    this.customizations.set(userId, customization);
    return customization;
  }

  async updateCustomization(userId: string, updates: Partial<UserCustomization>): Promise<UserCustomization | undefined> {
    const customization = this.customizations.get(userId);
    if (!customization) return undefined;
    
    const updated = { ...customization, ...updates };
    this.customizations.set(userId, updated);
    return updated;
  }

  // Likes
  async getLike(userId: string, postId: string): Promise<Like | undefined> {
    return Array.from(this.likes.values()).find(like => 
      like.userId === userId && like.postId === postId
    );
  }

  async createLike(insertLike: InsertLike): Promise<Like> {
    const id = randomUUID();
    const like: Like = {
      ...insertLike,
      id,
      createdAt: new Date()
    };
    this.likes.set(id, like);
    return like;
  }

  async deleteLike(userId: string, postId: string): Promise<boolean> {
    const like = await this.getLike(userId, postId);
    if (!like) return false;
    
    return this.likes.delete(like.id);
  }

  async getPostLikes(postId: string): Promise<Like[]> {
    return Array.from(this.likes.values()).filter(like => like.postId === postId);
  }
}

export const storage = new MemStorage();
