import { useState } from "react";
import { Plus, Image, Video, Music, Layers, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CreatePostDialogProps {
  children: React.ReactNode;
}

export function CreatePostDialog({ children }: CreatePostDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [artType, setArtType] = useState("digital-art");
  const [layers, setLayers] = useState(1);
  const [hasAudio, setHasAudio] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createPostMutation = useMutation({
    mutationFn: async (postData: any) => {
      const response = await apiRequest('POST', '/api/posts', postData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post created!",
        description: "Your digital creation has been shared with the community.",
      });
      resetForm();
      setOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImageUrl("");
    setArtType("digital-art");
    setLayers(1);
    setHasAudio(false);
    setHasVideo(false);
    setTags([]);
    setCurrentTag("");
  };

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !imageUrl.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a title and image URL.",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      title: title.trim(),
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim(),
      artType,
      layers,
      hasAudio,
      hasVideo,
      tags: tags.length > 0 ? tags : undefined,
    });
  };

  const artTypeOptions = [
    { value: "digital-art", label: "Digital Art" },
    { value: "ai-generated", label: "AI Generated" },
    { value: "meme", label: "Meme" },
    { value: "layered", label: "Multi-Layer Creation" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-aura-gray border-white/10" data-testid="create-post-dialog">
        <DialogHeader>
          <DialogTitle className="text-white">Create New Post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title" className="text-white">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your creation a title..."
              className="bg-aura-light border-white/10 text-white placeholder:text-gray-400"
              data-testid="input-title"
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-white">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your artistic vision..."
              className="bg-aura-light border-white/10 text-white placeholder:text-gray-400 resize-none"
              rows={3}
              data-testid="textarea-description"
            />
          </div>

          <div>
            <Label htmlFor="imageUrl" className="text-white">Image URL</Label>
            <Input
              id="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/your-image.jpg"
              className="bg-aura-light border-white/10 text-white placeholder:text-gray-400"
              data-testid="input-image-url"
            />
          </div>

          <div>
            <Label htmlFor="artType" className="text-white">Art Type</Label>
            <Select value={artType} onValueChange={setArtType}>
              <SelectTrigger className="bg-aura-light border-white/10 text-white" data-testid="select-art-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-aura-gray border-white/10">
                {artTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-white hover:bg-aura-light">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="layers" className="text-white">Layers</Label>
              <Input
                id="layers"
                type="number"
                min="1"
                max="20"
                value={layers}
                onChange={(e) => setLayers(parseInt(e.target.value) || 1)}
                className="bg-aura-light border-white/10 text-white"
                data-testid="input-layers"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-white">Media Features</Label>
            <div className="flex items-center space-x-3">
              <Switch
                id="hasAudio"
                checked={hasAudio}
                onCheckedChange={setHasAudio}
                data-testid="switch-has-audio"
              />
              <Label htmlFor="hasAudio" className="text-white flex items-center">
                <Music className="h-4 w-4 mr-2" />
                Has Audio
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Switch
                id="hasVideo"
                checked={hasVideo}
                onCheckedChange={setHasVideo}
                data-testid="switch-has-video"
              />
              <Label htmlFor="hasVideo" className="text-white flex items-center">
                <Video className="h-4 w-4 mr-2" />
                Has Video
              </Label>
            </div>
          </div>

          <div>
            <Label className="text-white">Tags</Label>
            <div className="flex space-x-2 mb-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                placeholder="Add a tag..."
                className="bg-aura-light border-white/10 text-white placeholder:text-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                data-testid="input-tag"
              />
              <Button
                type="button"
                onClick={addTag}
                className="bg-aura-purple hover:bg-aura-purple/80"
                data-testid="button-add-tag"
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  className="bg-aura-purple/20 text-aura-purple border-aura-purple/30"
                  data-testid={`tag-${tag}`}
                >
                  {tag}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-2 hover:bg-transparent"
                    onClick={() => removeTag(tag)}
                    data-testid={`button-remove-tag-${tag}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-white/10 text-white hover:bg-aura-light"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createPostMutation.isPending}
              className="bg-gradient-to-r from-aura-purple to-aura-pink hover:opacity-90"
              data-testid="button-submit"
            >
              {createPostMutation.isPending ? "Creating..." : "Share Creation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}