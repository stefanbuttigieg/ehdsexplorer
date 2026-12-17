import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { User, LogOut, Trophy, Settings, LogIn, MapPin } from "lucide-react";
import { useCountryAssignments } from "@/hooks/useCountryAssignments";

export function UserMenu() {
  const { user, loading, isEditor } = useAuth();
  const { myAssignedCountries } = useCountryAssignments();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error signing out",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    }
  };

  if (loading) {
    return (
      <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
    );
  }

  if (!user) {
    // Mobile & Tablet: Single compact icon button
    if (isMobile) {
      return (
        <Link to="/admin/auth">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <LogIn className="h-4 w-4" />
            <span className="sr-only">Sign In</span>
          </Button>
        </Link>
      );
    }
    
    // Desktop: Single compact sign in button (cleaner for all screen sizes)
    return (
      <Link to="/admin/auth">
        <Button variant="outline" size="sm" className="text-sm font-medium gap-2">
          <LogIn className="h-4 w-4" />
          <span className="hidden lg:inline">Sign In</span>
        </Button>
      </Link>
    );
  }

  const initials = user.email
    ? user.email.slice(0, 2).toUpperCase()
    : "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full p-0">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium truncate">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            My Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/profile?tab=achievements" className="cursor-pointer">
            <Trophy className="mr-2 h-4 w-4" />
            Achievements
          </Link>
        </DropdownMenuItem>
        {myAssignedCountries.length > 0 && (
          <DropdownMenuItem asChild>
            <Link to="/my-countries" className="cursor-pointer">
              <MapPin className="mr-2 h-4 w-4" />
              My Countries
            </Link>
          </DropdownMenuItem>
        )}
        {isEditor && (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              Admin Dashboard
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
