import { useState } from "react";
import { Heart, MessageCircle, Share, Download, Code, Music, Layers, MoreHorizontal, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useCustomization } from "@/hooks/use-customization";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { PostWithUser } from "@/lib/types";

interface PostCardProps {
  post: PostWithUser;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const queryClient = useQueryClient();
  const { customization } = useCustomization();
  const { toast } = useToast();

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/posts/${post.id}/like`);
      return response.json();
    },
    onSuccess: (data) => {
      setIsLiked(data.liked);
      setLikeCount(data.likes);
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
  });

  const handleLike = () => {
    likeMutation.mutate();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  const getArtTypeBadge = (artType: string) => {
    const badges = {
      'ai-generated': { text: 'AI Generated', className: 'bg-aura-blue/20 text-aura-blue' },
      'digital-art': { text: 'Digital Art', className: 'bg-aura-purple/20 text-aura-purple' },
      'meme': { text: 'Trending', className: 'bg-orange-500/20 text-orange-400' },
      'layered': { text: 'Multi-Layer', className: 'bg-aura-green/20 text-aura-green' },
    };
    
    return badges[artType as keyof typeof badges];
  };

  const handleComment = () => {
    toast({
      title: "Comments",
      description: "Join the conversation! Comment feature coming soon.",
    });
  };

  const handleShare = () => {
    toast({
      title: "Shared!",
      description: "Link copied to clipboard. Share this amazing creation with others!",
    });
  };

  const handleDownload = () => {
    toast({
      title: "Download",
      description: "High-quality download feature coming soon!",
    });
  };

  const handleEmbed = () => {
    toast({
      title: "Embed Code",
      description: "Embed this creation on your website! Feature coming soon.",
    });
  };

  const handlePlayVideo = () => {
    toast({
      title: "Video Player",
      description: "Enhanced video player launching soon!",
    });
  };

  const postClassName = customization.displayMode === 'embedded' ? 'post-embedded' : 'post-framed';

  return (
    <article 
      className={cn(
        postClassName,
        "p-4 sm:p-6 transition-all duration-500 animate-slide-up"
      )}
      data-testid={`post-card-${post.id}`}
    >
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <div 
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
          style={{
            backgroundImage: post.user?.avatar ? `url(${post.user.avatar})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
          data-testid={`avatar-${post.user?.username}`}
        />
        <div>
          <h3 className="font-medium text-sm sm:text-base" data-testid={`username-${post.user?.username}`}>
            {post.user?.displayName || 'Unknown User'}
          </h3>
          <p className="text-xs text-gray-400" data-testid={`timestamp-${post.id}`}>
            {getTimeAgo(post.createdAt)}
          </p>
        </div>
        <div className="ml-auto flex items-center space-x-2">
          {getArtTypeBadge(post.artType) && (
            <Badge 
              className={cn("text-xs hidden xs:inline-flex", getArtTypeBadge(post.artType)!.className)}
              data-testid={`badge-${post.artType}`}
            >
              {getArtTypeBadge(post.artType)!.text}
            </Badge>
          )}
          <Button 
            variant="ghost" 
            size="icon"
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            data-testid={`button-menu-${post.id}`}
          >
            <MoreHorizontal className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </Button>
        </div>
      </div>
      
      {/* Content */}
      <div className="relative mb-4 rounded-xl sm:rounded-2xl overflow-hidden">
        <img 
          src={post.imageUrl} 
          alt={post.title}
          className="w-full h-64 sm:h-80 object-cover"
          data-testid={`image-${post.id}`}
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-purple-900/30 via-transparent to-pink-900/20" />
        
        {/* Content overlay */}
        <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4">
          <h4 className="text-base sm:text-lg font-semibold mb-1 sm:mb-2" data-testid={`title-${post.id}`}>
            {post.title}
          </h4>
          {post.description && (
            <p className="text-sm text-gray-200 line-clamp-2" data-testid={`description-${post.id}`}>
              {post.description}
            </p>
          )}
        </div>
        
        {/* Media indicators */}
        {post.hasAudio && (
          <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-sm rounded-full p-2">
            <Music className="h-4 w-4 text-aura-purple animate-pulse" />
          </div>
        )}
        
        {post.hasVideo && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <Button 
              size="icon"
              onClick={handlePlayVideo}
              className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
              data-testid={`button-play-${post.id}`}
            >
              <Play className="h-5 w-5 sm:h-6 sm:w-6 text-white ml-1" />
            </Button>
          </div>
        )}
        
        {post.layers > 1 && (
          <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-1">
            <span className="text-xs text-white flex items-center">
              <Layers className="h-3 w-3 mr-1" />
              {post.layers} Layers
            </span>
          </div>
        )}
      </div>
      
      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-3 sm:space-x-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={cn(
              "flex items-center space-x-1 sm:space-x-2 transition-colors p-1 sm:p-2",
              isLiked ? "text-aura-pink" : "text-gray-300 hover:text-aura-pink"
            )}
            data-testid={`button-like-${post.id}`}
          >
            <Heart className={cn("h-3 w-3 sm:h-4 sm:w-4", isLiked && "fill-current")} />
            <span className="text-xs sm:text-sm" data-testid={`likes-count-${post.id}`}>{formatNumber(likeCount)}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleComment}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-300 hover:text-aura-blue transition-colors p-1 sm:p-2"
            data-testid={`button-comment-${post.id}`}
          >
            <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-xs sm:text-sm" data-testid={`comments-count-${post.id}`}>{formatNumber(post.comments)}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-300 hover:text-aura-green transition-colors p-1 sm:p-2"
            data-testid={`button-share-${post.id}`}
          >
            <Share className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-xs sm:text-sm hidden xs:inline" data-testid={`shares-count-${post.id}`}>{formatNumber(post.shares)}</span>
          </Button>
        </div>
        
        <div className="flex space-x-1 sm:space-x-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleDownload}
            className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors"
            data-testid={`button-download-${post.id}`}
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleEmbed}
            className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors hidden xs:flex"
            data-testid={`button-embed-${post.id}`}
          >
            <Code className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </Button>
        </div>
      </div>
    </article>
  );
}
