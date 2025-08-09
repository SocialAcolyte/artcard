import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Share2, Download, Code, Users, Grid, Star, ArrowLeft, UserPlus, UserMinus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCustomization } from "@/hooks/use-customization";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import type { Post } from "@shared/schema";

interface UserProfile {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    bio: string;
  };
  posts: Post[];
  portfolioPosts: Post[];
  followerCount: number;
  followingCount: number;
}

export default function Account() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, isAuthenticated } = useAuth();
  const { customization } = useCustomization();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const backgroundClass = customization?.backgroundColor === 'gradient-purple-pink' 
    ? 'bg-gradient-to-br from-purple-600 to-pink-600'
    : customization?.backgroundColor === 'gradient-blue-teal'
    ? 'bg-gradient-to-br from-blue-600 to-teal-600'
    : customization?.backgroundColor === 'gradient-orange-red'
    ? 'bg-gradient-to-br from-orange-600 to-red-600'
    : customization?.backgroundColor === 'gradient-green-blue'
    ? 'bg-gradient-to-br from-green-600 to-blue-600'
    : customization?.backgroundColor === 'solid-dark'
    ? 'bg-aura-dark'
    : customization?.backgroundColor === 'gradient-gray'
    ? 'bg-gradient-to-br from-gray-600 to-gray-800'
    : 'bg-gradient-to-br from-purple-600 to-pink-600';

  const fontClass = customization?.fontFamily === 'inter' 
    ? 'font-inter' 
    : customization?.fontFamily === 'playfair'
    ? 'font-playfair'
    : customization?.fontFamily === 'poppins'
    ? 'font-poppins'
    : customization?.fontFamily === 'space'
    ? 'font-space'
    : 'font-inter';

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/users", username],
    enabled: !!username,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!profile) throw new Error("No profile");
      return await apiRequest(`/api/users/${profile.user.id}/follow`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", username] });
      toast({
        title: "Success",
        description: "Follow status updated",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update follow status",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className={cn("min-h-screen", backgroundClass, fontClass)}>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-white/10 rounded w-1/4"></div>
            <div className="h-32 bg-white/10 rounded"></div>
            <div className="h-64 bg-white/10 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center", backgroundClass, fontClass)}>
        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">User Not Found</h2>
            <p className="text-white/70 mb-4">The user profile you're looking for doesn't exist.</p>
            <Link href="/">
              <Button variant="outline" className="text-white border-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwnProfile = currentUser?.username === profile.user.username;

  return (
    <div className={cn("min-h-screen pb-20", backgroundClass, fontClass)}>
      {/* Header with Back Button */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            <h1 className="text-xl font-semibold text-white" data-testid="text-profile-header">
              {profile.user.displayName}'s Profile
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Profile Header */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
              <Avatar className="w-24 h-24 border-4 border-white/20" data-testid="img-profile-avatar">
                <AvatarImage src={profile.user.avatar} alt={profile.user.displayName} />
                <AvatarFallback className="bg-white/20 text-white text-2xl">
                  {profile.user.displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-3xl font-bold text-white" data-testid="text-profile-name">
                    {profile.user.displayName}
                  </h2>
                  <p className="text-white/70" data-testid="text-profile-username">@{profile.user.username}</p>
                </div>

                {profile.user.bio && (
                  <p className="text-white/90" data-testid="text-profile-bio">{profile.user.bio}</p>
                )}

                <div className="flex items-center space-x-6 text-sm text-white/80">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span data-testid="text-follower-count">{profile.followerCount} followers</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span data-testid="text-following-count">{profile.followingCount} following</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Grid className="w-4 h-4" />
                    <span data-testid="text-post-count">{profile.posts.length} posts</span>
                  </div>
                </div>
              </div>

              {/* Follow Button */}
              {isAuthenticated && !isOwnProfile && (
                <Button
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  className="bg-white text-gray-900 hover:bg-white/90"
                  data-testid="button-follow-user"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Follow
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20" data-testid="tabs-profile-content">
            <TabsTrigger 
              value="portfolio" 
              className="data-[state=active]:bg-white/20 text-white"
              data-testid="tab-portfolio"
            >
              <Star className="w-4 h-4 mr-2" />
              Post Portfolio ({profile.portfolioPosts.length})
            </TabsTrigger>
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-white/20 text-white"
              data-testid="tab-all-posts"
            >
              <Grid className="w-4 h-4 mr-2" />
              All Posts ({profile.posts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="portfolio" className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2" data-testid="text-portfolio-title">
                {profile.user.displayName}'s Curated Collection
              </h3>
              <p className="text-white/70" data-testid="text-portfolio-description">
                A carefully selected showcase of their best artistic work and aesthetic vision
              </p>
            </div>

            {profile.portfolioPosts.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Star className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Portfolio Posts Yet</h3>
                  <p className="text-white/70">
                    {isOwnProfile 
                      ? "Start curating your collection by adding posts to your portfolio."
                      : `${profile.user.displayName} hasn't added any posts to their portfolio yet.`
                    }
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {profile.portfolioPosts.map((post) => (
                  <PostCard key={post.id} post={post} displayMode={customization?.displayMode || 'embedded'} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-6">
            {profile.posts.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Grid className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Posts Yet</h3>
                  <p className="text-white/70">
                    {isOwnProfile 
                      ? "Share your first creation with the community."
                      : `${profile.user.displayName} hasn't shared any posts yet.`
                    }
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {profile.posts.map((post) => (
                  <PostCard key={post.id} post={post} displayMode={customization?.displayMode || 'embedded'} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface PostCardProps {
  post: Post;
  displayMode: string;
}

function PostCard({ post, displayMode }: PostCardProps) {
  const isFramed = displayMode === 'framed';

  return (
    <div className={cn(
      "group cursor-pointer transition-all duration-300",
      isFramed 
        ? "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-white/15 hover:border-white/30 hover:shadow-2xl hover:-translate-y-1" 
        : "hover:-translate-y-1 hover:scale-[1.02]"
    )}>
      <div className="relative overflow-hidden rounded-xl">
        <img 
          src={post.imageUrl} 
          alt={post.title}
          className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105"
          data-testid={`img-post-${post.id}`}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-4 left-4 right-4 space-y-2">
            <h3 className="text-white font-semibold text-lg truncate" data-testid={`text-post-title-${post.id}`}>
              {post.title}
            </h3>
            <div className="flex items-center justify-between text-white/80 text-sm">
              <div className="flex items-center space-x-4">
                <span className="flex items-center">
                  <Heart className="w-4 h-4 mr-1" />
                  {post.likes}
                </span>
                <span className="flex items-center">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  {post.comments}
                </span>
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white border-0">
                {post.artType}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}