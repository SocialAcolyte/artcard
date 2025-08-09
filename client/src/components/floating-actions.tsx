import { Camera, Bot, Brush } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreatePostDialog } from "@/components/create-post-dialog";
import { useToast } from "@/hooks/use-toast";

export function FloatingActions() {
  const { toast } = useToast();

  const handleAIGenerate = () => {
    toast({
      title: "AI Generator",
      description: "AI generation tool coming soon! Create amazing art with artificial intelligence.",
    });
  };

  const handleOpenEditor = () => {
    toast({
      title: "Digital Editor",
      description: "Advanced editor coming soon! Edit and enhance your digital creations.",
    });
  };

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 flex flex-col space-y-3 z-30 md:z-40">
      <CreatePostDialog>
        <Button
          size="icon"
          className="w-12 h-12 sm:w-14 sm:h-14 bg-aura-purple hover:bg-aura-purple/80 rounded-full shadow-lg transition-all duration-300 animate-float"
          style={{ animationDelay: "0.5s" }}
          data-testid="button-quick-create"
        >
          <Camera className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
        </Button>
      </CreatePostDialog>

      <Button
        onClick={handleAIGenerate}
        size="icon"
        className="w-12 h-12 sm:w-14 sm:h-14 bg-aura-pink hover:bg-aura-pink/80 rounded-full shadow-lg transition-all duration-300 animate-float"
        style={{ animationDelay: "1s" }}
        data-testid="button-ai-generate"
      >
        <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
      </Button>

      <Button
        onClick={handleOpenEditor}
        size="icon"
        className="w-12 h-12 sm:w-14 sm:h-14 bg-aura-blue hover:bg-aura-blue/80 rounded-full shadow-lg transition-all duration-300 animate-float"
        style={{ animationDelay: "1.5s" }}
        data-testid="button-open-editor"
      >
        <Brush className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
      </Button>
    </div>
  );
}
