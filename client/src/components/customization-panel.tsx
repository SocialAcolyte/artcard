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
      {/* Mobile Toggle Button - Bottom Right */}
      <Button
        className={cn(
          "fixed right-4 bottom-6 z-30 w-14 h-14 bg-aura-purple hover:bg-aura-purple/80 rounded-full transition-all duration-300 animate-float shadow-lg md:hidden",
          isOpen && "opacity-0 pointer-events-none"
        )}
        onClick={onToggle}
        data-testid="button-toggle-customization-mobile"
      >
        <Palette className="h-6 w-6 text-white" />
      </Button>

      {/* Desktop Toggle Button - Left Side */}
      <Button
        className={cn(
          "fixed left-4 top-24 z-30 w-12 h-12 bg-aura-purple hover:bg-aura-purple/80 rounded-full transition-all duration-300 animate-float hidden md:flex",
          isOpen && "opacity-0 pointer-events-none"
        )}
        onClick={onToggle}
        data-testid="button-toggle-customization-desktop"
      >
        <Palette className="h-5 w-5 text-white" />
      </Button>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-35 md:hidden"
          onClick={onToggle}
          data-testid="backdrop-mobile"
        />
      )}

      {/* Mobile Panel - Bottom Drawer */}
      <div 
        className={cn(
          "fixed bottom-0 left-0 right-0 z-40 bg-aura-gray/95 backdrop-blur-md rounded-t-3xl border-t border-white/10 p-6 max-h-[70vh] overflow-y-auto custom-scrollbar transition-transform duration-300 md:hidden",
          isOpen ? "translate-y-0" : "translate-y-full"
        )}
        data-testid="customization-panel-mobile"
      >
        {/* Mobile Handle */}
        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-4"></div>

        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold" data-testid="text-panel-title-mobile">Customize Your Atelier</h3>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onToggle}
            data-testid="button-close-panel-mobile"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        {/* Background Options - Mobile Grid */}
        <div className="mb-6">
          <h4 className="text-base font-medium mb-4 text-gray-300" data-testid="text-background-title-mobile">Background</h4>
          <div className="grid grid-cols-2 gap-3">
            {backgroundOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateCustomization({ backgroundColor: option.id })}
                className={cn(
                  "aspect-[2/1] rounded-xl border-2 transition-all duration-200",
                  option.class,
                  customization?.backgroundColor === option.id 
                    ? "border-white scale-105 shadow-lg" 
                    : "border-white/20 hover:border-white/40"
                )}
                data-testid={`bg-option-${option.id}-mobile`}
              />
            ))}
          </div>
        </div>

        {/* Font Options - Mobile */}
        <div className="mb-6">
          <h4 className="text-base font-medium mb-4 text-gray-300" data-testid="text-font-title-mobile">Typography</h4>
          <div className="space-y-3">
            {fontOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateCustomization({ fontFamily: option.id })}
                className={cn(
                  "w-full p-4 rounded-xl border-2 transition-all duration-200 text-left",
                  option.class,
                  customization?.fontFamily === option.id 
                    ? "border-white bg-white/5 shadow-lg" 
                    : "border-white/20 hover:border-white/40 hover:bg-white/5"
                )}
                data-testid={`font-option-${option.id}-mobile`}
              >
                <span className="text-base font-medium">{option.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Display Mode - Mobile */}
        <div className="mb-2">
          <h4 className="text-base font-medium mb-4 text-gray-300" data-testid="text-display-title-mobile">Display Mode</h4>
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/20 bg-white/5">
            <div>
              <Label htmlFor="framed-mode-mobile" className="text-base font-medium">Framed Posts</Label>
              <p className="text-sm text-gray-400 mt-1">Clear separation between posts</p>
            </div>
            <Switch 
              id="framed-mode-mobile"
              checked={customization?.displayMode === 'framed'}
              onCheckedChange={(checked) => updateCustomization({ displayMode: checked ? 'framed' : 'embedded' })}
              data-testid="switch-framed-mode-mobile"
            />
          </div>
        </div>
      </div>

      {/* Desktop Panel - Side Drawer */}
      <div 
        className={cn(
          "fixed left-4 top-24 z-40 w-80 bg-aura-gray/90 backdrop-blur-md rounded-2xl border border-white/10 p-6 custom-scrollbar overflow-y-auto max-h-[calc(100vh-120px)] transition-transform duration-300 hidden md:block",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        data-testid="customization-panel-desktop"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold" data-testid="text-panel-title-desktop">Customize Your Atelier</h3>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onToggle}
            data-testid="button-close-panel-desktop"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Background Options */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-background-title-desktop">Background</h4>
          <div className="grid grid-cols-3 gap-2">
            {backgroundOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateCustomization({ backgroundColor: option.id })}
                className={cn(
                  "aspect-square rounded-lg border-2 transition-colors",
                  option.class,
                  customization?.backgroundColor === option.id 
                    ? "border-white scale-105" 
                    : "border-white/20 hover:border-white/40"
                )}
                data-testid={`bg-option-${option.id}-desktop`}
              />
            ))}
          </div>
        </div>

        {/* Font Options */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-font-title-desktop">Typography</h4>
          <div className="space-y-2">
            {fontOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateCustomization({ fontFamily: option.id })}
                className={cn(
                  "w-full p-3 rounded-lg border-2 transition-colors text-left",
                  option.class,
                  customization?.fontFamily === option.id 
                    ? "border-white bg-white/10" 
                    : "border-white/20 hover:border-white/40"
                )}
                data-testid={`font-option-${option.id}-desktop`}
              >
                <span className="text-sm font-medium">{option.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Display Mode */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-gray-300" data-testid="text-display-title-desktop">Display Mode</h4>
          <div className="flex items-center justify-between p-3 rounded-lg border border-white/20">
            <div>
              <Label htmlFor="framed-mode-desktop" className="text-sm font-medium">Framed Posts</Label>
              <p className="text-xs text-gray-400">Clear separation between posts</p>
            </div>
            <Switch 
              id="framed-mode-desktop"
              checked={customization?.displayMode === 'framed'}
              onCheckedChange={(checked) => updateCustomization({ displayMode: checked ? 'framed' : 'embedded' })}
              data-testid="switch-framed-mode-desktop"
            />
          </div>
        </div>
      </div>
    </>
  );
}