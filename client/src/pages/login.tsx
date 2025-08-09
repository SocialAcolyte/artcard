import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Palette, Sparkles, Users, Heart } from "lucide-react";
import { useCustomization } from "@/hooks/use-customization";
import { cn } from "@/lib/utils";

export default function Login() {
  const { customization } = useCustomization();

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

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center p-4 transition-all duration-700",
      backgroundClass,
      fontClass
    )}>
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Welcome */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 mb-6">
            <Palette className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white mb-2" data-testid="text-app-title">Atelier</h1>
            <p className="text-white/80 text-lg" data-testid="text-app-subtitle">
              Where creativity meets community
            </p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 shadow-2xl">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-2xl text-white" data-testid="text-login-title">Welcome to Atelier</CardTitle>
            <CardDescription className="text-white/70" data-testid="text-login-description">
              Join a community of digital artists, creators, and curators showcasing their aesthetic vision
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features Preview */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-white/90">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-sm">Curate your personal Post Portfolio</span>
              </div>
              <div className="flex items-center space-x-3 text-white/90">
                <Palette className="w-5 h-5 text-blue-400" />
                <span className="text-sm">Customize your aesthetic experience</span>
              </div>
              <div className="flex items-center space-x-3 text-white/90">
                <Users className="w-5 h-5 text-green-400" />
                <span className="text-sm">Share your taste and discover others</span>
              </div>
              <div className="flex items-center space-x-3 text-white/90">
                <Heart className="w-5 h-5 text-pink-400" />
                <span className="text-sm">Connect with fellow creators</span>
              </div>
            </div>

            {/* Login Button */}
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="w-full bg-white text-gray-900 hover:bg-white/90 font-semibold py-3 text-lg transition-all duration-200 transform hover:scale-[1.02]"
              size="lg"
              data-testid="button-login"
            >
              Sign in to Continue
            </Button>

            <p className="text-center text-white/60 text-xs">
              By signing in, you agree to our terms and join a community dedicated to artistic expression
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-white/60 text-sm">
          <p>Create • Curate • Connect</p>
        </div>
      </div>
    </div>
  );
}