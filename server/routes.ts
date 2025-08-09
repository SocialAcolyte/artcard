import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPostSchema, insertCustomizationSchema, insertLikeSchema, insertFollowSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Get posts feed
  app.get("/api/posts", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const posts = await storage.getPosts(limit, offset);
      
      // Enrich posts with user data
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const user = await storage.getUser(post.userId);
          return {
            ...post,
            user: user ? {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              avatar: user.avatar
            } : null
          };
        })
      );
      
      res.json(enrichedPosts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  // Get single post
  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      const user = await storage.getUser(post.userId);
      res.json({
        ...post,
        user: user ? {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar
        } : null
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  // Create post
  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      // For demo purposes, using a default user
      const userId = "user1";
      
      const post = await storage.createPost(validatedData, userId);
      const user = await storage.getUser(userId);
      
      res.status(201).json({
        ...post,
        user: user ? {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar
        } : null
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid post data" });
    }
  });

  // Toggle like
  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const postId = req.params.id;
      // For demo purposes, using a default user
      const userId = "user1";
      
      const existingLike = await storage.getLike(userId, postId);
      
      if (existingLike) {
        // Unlike
        await storage.deleteLike(userId, postId);
        const post = await storage.getPost(postId);
        if (post) {
          await storage.updatePost(postId, { likes: Math.max(0, post.likes - 1) });
        }
      } else {
        // Like
        await storage.createLike({ userId, postId });
        const post = await storage.getPost(postId);
        if (post) {
          await storage.updatePost(postId, { likes: post.likes + 1 });
        }
      }
      
      const updatedPost = await storage.getPost(postId);
      res.json({ liked: !existingLike, likes: updatedPost?.likes || 0 });
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  // Get user customization
  app.get("/api/customization/:userId", async (req, res) => {
    try {
      const customization = await storage.getUserCustomization(req.params.userId);
      if (!customization) {
        // Return default customization
        const defaultCustomization = {
          theme: "dark",
          fontFamily: "inter",
          backgroundColor: "gradient-purple-pink",
          displayMode: "embedded",
          smoothTransitions: true,
          hoverEffects: true,
          autoPlayMedia: false,
          customColors: null
        };
        return res.json(defaultCustomization);
      }
      res.json(customization);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customization" });
    }
  });

  // Update user customization
  app.put("/api/customization/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const updates = req.body;
      
      let customization = await storage.getUserCustomization(userId);
      
      if (!customization) {
        // Create new customization
        const validatedData = insertCustomizationSchema.parse(updates);
        customization = await storage.createCustomization(validatedData, userId);
      } else {
        // Update existing
        customization = await storage.updateCustomization(userId, updates);
      }
      
      res.json(customization);
    } catch (error) {
      res.status(400).json({ message: "Failed to update customization" });
    }
  });

  // Portfolio endpoints
  app.get("/api/users/:username/portfolio", async (req, res) => {
    try {
      const user = await storage.getUserByUsername(req.params.username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const portfolioPosts = await storage.getPortfolioPosts(user.id);
      
      res.json({
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar,
          bio: user.bio
        },
        posts: portfolioPosts
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // Update post portfolio status (protected)
  app.put("/api/posts/:id/portfolio", isAuthenticated, async (req: any, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user.claims.sub;
      const { isPortfolio, portfolioOrder } = req.body;

      const post = await storage.getPost(postId);
      if (!post || post.userId !== userId) {
        return res.status(404).json({ message: "Post not found or unauthorized" });
      }

      const updatedPost = await storage.updatePost(postId, { 
        isPortfolio, 
        portfolioOrder: isPortfolio ? portfolioOrder : null 
      });
      
      res.json(updatedPost);
    } catch (error) {
      res.status(500).json({ message: "Failed to update portfolio status" });
    }
  });

  // Follow/unfollow user (protected)
  app.post("/api/users/:id/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followingId = req.params.id;
      const followerId = req.user.claims.sub;

      if (followerId === followingId) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }

      const existingFollow = await storage.getFollow(followerId, followingId);
      
      if (existingFollow) {
        // Unfollow
        await storage.deleteFollow(followerId, followingId);
        res.json({ following: false });
      } else {
        // Follow
        await storage.createFollow({ followerId, followingId });
        res.json({ following: true });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle follow" });
    }
  });

  // Get user profile by username
  app.get("/api/users/:username", async (req, res) => {
    try {
      const user = await storage.getUserByUsername(req.params.username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const posts = await storage.getPostsByUser(user.id);
      const portfolioPosts = await storage.getPortfolioPosts(user.id);
      const followers = await storage.getFollowers(user.id);
      const following = await storage.getFollowing(user.id);

      res.json({
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar,
          bio: user.bio
        },
        posts,
        portfolioPosts,
        followerCount: followers.length,
        followingCount: following.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
