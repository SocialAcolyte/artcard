import { X, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCustomization } from "@/hooks/use-customization";
import { cn } from "@/lib/utils";

interface CustomizationPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function CustomizationPanel({ isOpen, onToggle }: CustomizationPanelProps) {
  const { customization, updateCustomization } = useCustomization();

  const backgroundOptions = [
    { id: 'auto', class: 'bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 relative', label: 'Auto', isAuto: true },
    { id: 'gradient-purple-pink', class: 'bg-gradient-to-br from-purple-600 to-pink-600' },
    { id: 'gradient-blue-teal', class: 'bg-gradient-to-br from-blue-600 to-teal-600' },
    { id: 'gradient-orange-red', class: 'bg-gradient-to-br from-orange-600 to-red-600' },
    { id: 'gradient-green-blue', class: 'bg-gradient-to-br from-green-600 to-blue-600' },
    { id: 'solid-dark', class: 'bg-aura-dark' },
    { id: 'gradient-gray', class: 'bg-gradient-to-br from-gray-600 to-gray-800' },
  ];

  const fontOptions = [
    { id: 'inter', name: 'Inter - Modern', class: 'font-inter' },
    { id: 'playfair', name: 'Playfair - Elegant', class: 'font-playfair' },
    { id: 'poppins', name: 'Poppins - Friendly', class: 'font-poppins' },
    { id: 'space', name: 'Space Mono - Tech', class: 'font-space' },
  ];

  return (
    <>
      {/* Toggle Button */}
      <Button
        className={cn(
          "fixed left-4 top-24 z-30 w-12 h-12 bg-aura-purple hover:bg-aura-purple/80 rounded-full transition-all duration-300 animate-float",
          isOpen && "opacity-0 pointer-events-none"
        )}
        onClick={onToggle}
        data-testid="button-toggle-customization"
      >
        <Palette className="h-5 w-5 text-white" />
      </Button>

      {/* Panel */}
      <div 
        className={cn(
          "fixed left-4 top-24 z-40 w-72 bg-aura-gray/90 backdrop-blur-md rounded-2xl border border-white/10 p-6 custom-scrollbar overflow-y-auto max-h-[calc(100vh-120px)] transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        data-testid="customization-panel"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold" data-testid="text-panel-title">Customize Your Atelier</h3>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onToggle}
            data-testid="button-close-panel"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Background Options */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-background-title">Background</h4>
          <div className="grid grid-cols-3 gap-2">
            {backgroundOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateCustomization({ backgroundColor: option.id })}
                className={cn(
                  "aspect-square rounded-lg border-2 transition-colors relative",
                  option.class,
                  customization.backgroundColor === option.id 
                    ? "border-aura-purple" 
                    : "border-transparent hover:border-white/30"
                )}
                data-testid={`button-background-${option.id}`}
              >
                {option.isAuto && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                    <span className="text-xs font-bold text-white">AUTO</span>
                  </div>
                )}
              </button>
            ))}
          </div>
          {customization.backgroundColor === 'auto' && (
            <p className="text-xs text-aura-purple mt-2">
              Background adapts to colors from your post images
            </p>
          )}
        </div>
        
        {/* Font Selection */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-font-title">Typography</h4>
          <div className="space-y-2">
            {fontOptions.map((font) => (
              <button
                key={font.id}
                onClick={() => updateCustomization({ fontFamily: font.id })}
                className={cn(
                  "w-full text-left p-3 rounded-lg bg-aura-light/50 hover:bg-aura-light border-2 transition-colors",
                  font.class,
                  customization.fontFamily === font.id 
                    ? "border-aura-purple" 
                    : "border-transparent hover:border-white/30"
                )}
                data-testid={`button-font-${font.id}`}
              >
                {font.name}
              </button>
            ))}
          </div>
        </div>
        
        {/* Display Mode */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-display-mode-title">Display Mode</h4>
          <div className="flex space-x-2">
            <Button
              onClick={() => updateCustomization({ displayMode: 'embedded' })}
              className={cn(
                "flex-1 text-sm font-medium",
                customization.displayMode === 'embedded' 
                  ? "bg-aura-purple text-white" 
                  : "bg-aura-light hover:bg-aura-purple text-white"
              )}
              data-testid="button-display-embedded"
            >
              Embedded
            </Button>
            <Button
              onClick={() => updateCustomization({ displayMode: 'framed' })}
              className={cn(
                "flex-1 text-sm font-medium",
                customization.displayMode === 'framed' 
                  ? "bg-aura-purple text-white" 
                  : "bg-aura-light hover:bg-aura-purple text-white"
              )}
              data-testid="button-display-framed"
            >
              Framed
            </Button>
          </div>
        </div>
        
        {/* Animation Settings */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-animations-title">Animations</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Switch
                id="smooth-transitions"
                checked={customization.smoothTransitions}
                onCheckedChange={(checked) => updateCustomization({ smoothTransitions: checked })}
                data-testid="switch-smooth-transitions"
              />
              <Label htmlFor="smooth-transitions" className="text-sm">Smooth transitions</Label>
            </div>
            <div className="flex items-center space-x-3">
              <Switch
                id="hover-effects"
                checked={customization.hoverEffects}
                onCheckedChange={(checked) => updateCustomization({ hoverEffects: checked })}
                data-testid="switch-hover-effects"
              />
              <Label htmlFor="hover-effects" className="text-sm">Hover effects</Label>
            </div>
            <div className="flex items-center space-x-3">
              <Switch
                id="auto-play"
                checked={customization.autoPlayMedia}
                onCheckedChange={(checked) => updateCustomization({ autoPlayMedia: checked })}
                data-testid="switch-auto-play"
              />
              <Label htmlFor="auto-play" className="text-sm">Auto-play media</Label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
