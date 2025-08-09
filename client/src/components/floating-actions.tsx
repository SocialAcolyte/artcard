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
    <div className="fixed bottom-6 right-6 flex flex-col space-y-3 z-40">
      <CreatePostDialog>
        <Button
          size="icon"
          className="w-14 h-14 bg-aura-purple hover:bg-aura-purple/80 rounded-full shadow-lg transition-all duration-300 animate-float"
          style={{ animationDelay: "0.5s" }}
          data-testid="button-quick-create"
        >
          <Camera className="h-5 w-5 text-white" />
        </Button>
      </CreatePostDialog>

      <Button
        onClick={handleAIGenerate}
        size="icon"
        className="w-14 h-14 bg-aura-pink hover:bg-aura-pink/80 rounded-full shadow-lg transition-all duration-300 animate-float"
        style={{ animationDelay: "1s" }}
        data-testid="button-ai-generate"
      >
        <Bot className="h-5 w-5 text-white" />
      </Button>

      <Button
        onClick={handleOpenEditor}
        size="icon"
        className="w-14 h-14 bg-aura-blue hover:bg-aura-blue/80 rounded-full shadow-lg transition-all duration-300 animate-float"
        style={{ animationDelay: "1.5s" }}
        data-testid="button-open-editor"
      >
        <Brush className="h-5 w-5 text-white" />
      </Button>
    </div>
  );
}
