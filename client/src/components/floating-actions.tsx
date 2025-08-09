import { Camera, Bot, Brush } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FloatingActions() {
  const actions = [
    {
      icon: Camera,
      label: "Quick Create",
      className: "bg-aura-purple hover:bg-aura-purple/80",
      delay: "0.5s",
      testId: "button-quick-create"
    },
    {
      icon: Bot,
      label: "AI Generate", 
      className: "bg-aura-pink hover:bg-aura-pink/80",
      delay: "1s",
      testId: "button-ai-generate"
    },
    {
      icon: Brush,
      label: "Open Editor",
      className: "bg-aura-blue hover:bg-aura-blue/80", 
      delay: "1.5s",
      testId: "button-open-editor"
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 flex flex-col space-y-3 z-40">
      {actions.map((action, index) => (
        <Button
          key={action.label}
          size="icon"
          className={`w-14 h-14 ${action.className} rounded-full shadow-lg transition-all duration-300 animate-float`}
          style={{ animationDelay: action.delay }}
          data-testid={action.testId}
        >
          <action.icon className="h-5 w-5 text-white" />
        </Button>
      ))}
    </div>
  );
}
