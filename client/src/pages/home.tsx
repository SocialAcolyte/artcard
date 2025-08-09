import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Header } from "@/components/header";
import { CustomizationPanel } from "@/components/customization-panel";
import { PostCard } from "@/components/post-card";
import { FloatingActions } from "@/components/floating-actions";
import { CreatePostDialog } from "@/components/create-post-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostWithUser } from "@/lib/types";

export default function Home() {
  const [customizationOpen, setCustomizationOpen] = useState(false);

  const { data: posts, isLoading, error } = useQuery({
    queryKey: ['/api/posts'],
  });

  if (error) {
    return (
      <div className="min-h-screen text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Failed to load posts</h1>
          <p className="text-gray-400">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white">
      <Header />
      
      {/* Customization Panel */}
      <CustomizationPanel 
        isOpen={customizationOpen}
        onToggle={() => setCustomizationOpen(!customizationOpen)}
      />

      {/* Main Content */}
      <div className="pt-16 flex justify-center min-h-screen pb-20 md:pb-8">
        <div className="w-full max-w-lg mx-auto px-3 sm:px-4 relative">
          
          {/* Create Post Button */}
          <div className="sticky top-20 z-20 mb-4 sm:mb-6">
            <CreatePostDialog>
              <Button 
                className="w-full bg-gradient-to-r from-aura-purple to-aura-pink py-3 sm:py-4 rounded-xl text-white font-medium hover:shadow-lg hover:shadow-aura-purple/30 transition-all duration-300 animate-slide-up"
                data-testid="button-create-post"
              >
                <Plus className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-sm sm:text-base">Create Your Digital Art</span>
              </Button>
            </CreatePostDialog>
          </div>

          {/* Posts Feed */}
          <div className="space-y-0" data-testid="posts-feed">
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 sm:p-6 mb-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 sm:h-4 w-20 sm:w-24" />
                      <Skeleton className="h-2 sm:h-3 w-12 sm:w-16" />
                    </div>
                  </div>
                  <Skeleton className="w-full h-64 sm:h-80 rounded-2xl mb-4" />
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-4 sm:space-x-6">
                      <Skeleton className="h-6 sm:h-8 w-12 sm:w-16" />
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                    <div className="flex space-x-2">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </div>
                </div>
              ))
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-gray-400 mb-4">Be the first to share your digital creation!</p>
                <CreatePostDialog>
                  <Button 
                    className="bg-aura-purple hover:bg-aura-purple/80"
                    data-testid="button-create-first-post"
                  >
                    Create Your First Post
                  </Button>
                </CreatePostDialog>
              </div>
            )}
          </div>
          
          {/* Load More */}
          {posts && posts.length > 0 && (
            <div className="py-8 text-center">
              <Button 
                variant="outline"
                className="px-6 py-3 bg-aura-light hover:bg-aura-purple border-white/10 hover:border-aura-purple rounded-full transition-colors"
                data-testid="button-load-more"
              >
                Load More Creations
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Actions */}
      <FloatingActions />
    </div>
  );
}
