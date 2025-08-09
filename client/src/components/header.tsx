import { Search, Bell, MessageCircle, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

export function Header() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const handleNotifications = () => {
    toast({
      title: "Notifications",
      description: "Stay updated with likes, comments, and new followers!",
    });
  };

  const handleMessages = () => {
    toast({
      title: "Messages",
      description: "Direct messaging feature coming soon! Connect with fellow artists.",
    });
  };
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-aura-dark/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full aura-gradient animate-glow" data-testid="logo-icon"></div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-aura-purple to-aura-pink bg-clip-text text-transparent" data-testid="logo-text">
              Atelier
            </span>
          </div>
          
          {/* Search Bar - Hidden on small mobile, shown on tablet+ */}
          <div className="hidden sm:flex flex-1 max-w-md mx-4 lg:mx-8">
            <div className="relative w-full">
              <Input 
                type="search" 
                placeholder="Discover digital art..." 
                className="w-full bg-aura-gray border-white/10 rounded-full py-2 px-4 pl-10 focus:border-aura-purple text-sm"
                data-testid="search-input"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            </div>
          </div>

          {/* Mobile Search Button - Only on small screens */}
          <div className="flex sm:hidden">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => toast({ title: "Search", description: "Mobile search coming soon!" })}
              className="p-2 hover:bg-aura-gray rounded-full transition-colors"
              data-testid="button-search-mobile"
            >
              <Search className="h-5 w-5" />
            </Button>
          </div>
          
          {/* User Actions */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleNotifications}
              className="p-2 hover:bg-aura-gray rounded-full transition-colors"
              data-testid="button-notifications"
            >
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleMessages}
              className="p-2 hover:bg-aura-gray rounded-full transition-colors hidden xs:flex"
              data-testid="button-messages"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            
            {/* User Profile */}
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-2">
                <Link href={`/account/${user.username}`}>
                  <Button variant="ghost" className="p-1 hover:bg-aura-gray rounded-full transition-colors" data-testid="button-profile">
                    <Avatar className="w-7 h-7 sm:w-8 sm:h-8">
                      <AvatarImage src={user.avatar} alt={user.displayName} />
                      <AvatarFallback className="bg-gradient-to-r from-aura-purple to-aura-pink text-white text-sm">
                        {user.displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => window.location.href = '/api/logout'}
                  className="p-2 hover:bg-aura-gray rounded-full transition-colors"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </div>
            ) : (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-gradient-to-r from-aura-purple to-aura-pink text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-lg transition-all"
                data-testid="button-login-header"
              >
                <User className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
