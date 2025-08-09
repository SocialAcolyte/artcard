import { 
  type User, 
  type InsertUser,
  type UpsertUser,
  type Post, 
  type InsertPost, 
  type UserCustomization, 
  type InsertCustomization, 
  type Like, 
  type InsertLike,
  type Follow,
  type InsertFollow,
  users,
  posts,
  userCustomization,
  likes,
  follows
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPostsByUser(userId: string): Promise<Post[]>;
  getPortfolioPosts(userId: string): Promise<Post[]>;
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
  
  // Follows
  getFollow(followerId: string, followingId: string): Promise<Follow | undefined>;
  createFollow(follow: InsertFollow): Promise<Follow>;
  deleteFollow(followerId: string, followingId: string): Promise<boolean>;
  getFollowers(userId: string): Promise<Follow[]>;
  getFollowing(userId: string): Promise<Follow[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations - required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        username: userData.email?.split('@')[0] || `user_${userData.id.slice(-8)}`,
        displayName: userData.firstName && userData.lastName 
          ? `${userData.firstName} ${userData.lastName}` 
          : userData.firstName || `User`,
        avatar: userData.profileImageUrl || null,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // Post operations
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getPosts(limit = 20, offset = 0): Promise<Post[]> {
    return await db.select().from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return await db.select().from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));
  }

  async getPortfolioPosts(userId: string): Promise<Post[]> {
    return await db.select().from(posts)
      .where(and(eq(posts.userId, userId), eq(posts.isPortfolio, true)))
      .orderBy(posts.portfolioOrder, desc(posts.createdAt));
  }

  async createPost(postData: InsertPost, userId: string): Promise<Post> {
    const [post] = await db.insert(posts).values({
      ...postData,
      userId,
    }).returning();
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const [post] = await db.update(posts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return post;
  }

  // Customization operations
  async getUserCustomization(userId: string): Promise<UserCustomization | undefined> {
    const [customization] = await db.select().from(userCustomization)
      .where(eq(userCustomization.userId, userId));
    return customization;
  }

  async createCustomization(customizationData: InsertCustomization, userId: string): Promise<UserCustomization> {
    const [customization] = await db.insert(userCustomization)
      .values({ ...customizationData, userId })
      .returning();
    return customization;
  }

  async updateCustomization(userId: string, updates: Partial<UserCustomization>): Promise<UserCustomization | undefined> {
    const [customization] = await db.update(userCustomization)
      .set(updates)
      .where(eq(userCustomization.userId, userId))
      .returning();
    return customization;
  }

  // Like operations
  async getLike(userId: string, postId: string): Promise<Like | undefined> {
    const [like] = await db.select().from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return like;
  }

  async createLike(likeData: InsertLike): Promise<Like> {
    const [like] = await db.insert(likes)
      .values(likeData)
      .returning();
    return like;
  }

  async deleteLike(userId: string, postId: string): Promise<boolean> {
    const result = await db.delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return result.rowCount > 0;
  }

  async getPostLikes(postId: string): Promise<Like[]> {
    return await db.select().from(likes)
      .where(eq(likes.postId, postId));
  }

  // Follow operations
  async getFollow(followerId: string, followingId: string): Promise<Follow | undefined> {
    const [follow] = await db.select().from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return follow;
  }

  async createFollow(followData: InsertFollow): Promise<Follow> {
    const [follow] = await db.insert(follows)
      .values(followData)
      .returning();
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<boolean> {
    const result = await db.delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return result.rowCount > 0;
  }

  async getFollowers(userId: string): Promise<Follow[]> {
    return await db.select().from(follows)
      .where(eq(follows.followingId, userId));
  }

  async getFollowing(userId: string): Promise<Follow[]> {
    return await db.select().from(follows)
      .where(eq(follows.followerId, userId));
  }
}

// Memory storage as fallback
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private customizations: Map<string, UserCustomization>;
  private likes: Map<string, Like>;
  private followsList: Map<string, Follow>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.customizations = new Map();
    this.likes = new Map();
    this.followsList = new Map();
    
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

  // New methods for auth compatibility  
  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUser(userData.id);
    if (existingUser) {
      // Update existing user
      const updatedUser = { ...existingUser, ...userData, updatedAt: new Date() };
      this.users.set(userData.id, updatedUser);
      return updatedUser;
    } else {
      // Create new user
      const newUser: User = {
        ...userData,
        username: userData.email?.split('@')[0] || `user_${userData.id.slice(-8)}`,
        displayName: userData.firstName && userData.lastName 
          ? `${userData.firstName} ${userData.lastName}` 
          : userData.firstName || `User`,
        avatar: userData.profileImageUrl || null,
        bio: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(userData.id, newUser);
      return newUser;
    }
  }

  async getPortfolioPosts(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter(post => post.userId === userId && post.isPortfolio === true)
      .sort((a, b) => (a.portfolioOrder || 0) - (b.portfolioOrder || 0));
  }

  // Follow methods (basic implementation)
  async getFollow(followerId: string, followingId: string): Promise<Follow | undefined> {
    return Array.from(this.followsList.values()).find(follow => 
      follow.followerId === followerId && follow.followingId === followingId
    );
  }

  async createFollow(followData: InsertFollow): Promise<Follow> {
    const id = randomUUID();
    const follow: Follow = {
      ...followData,
      id,
      createdAt: new Date()
    };
    this.followsList.set(id, follow);
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<boolean> {
    const follow = await this.getFollow(followerId, followingId);
    if (!follow) return false;
    return this.followsList.delete(follow.id);
  }

  async getFollowers(userId: string): Promise<Follow[]> {
    return Array.from(this.followsList.values()).filter(follow => follow.followingId === userId);
  }

  async getFollowing(userId: string): Promise<Follow[]> {
    return Array.from(this.followsList.values()).filter(follow => follow.followerId === userId);
  }
}

export const storage = new DatabaseStorage();
