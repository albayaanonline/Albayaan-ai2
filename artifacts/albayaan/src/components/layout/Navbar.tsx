import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, BookOpen, LogOut, User } from "lucide-react";
import { useState, useEffect } from "react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const userStr = localStorage.getItem("albayaan_user");
    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("albayaan_user");
    setUser(null);
    setLocation("/");
  };

  return (
    <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b border-[rgba(212,175,55,0.1)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-primary" />
            <Link href="/" className="text-xl font-bold text-gradient">
              Albayaan
            </Link>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="/courses" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Courses</Link>
            <Link href="/teachers" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Teachers</Link>
            <Link href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8 border border-primary/20">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/dashboard")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </DropdownMenuItem>
                  {user.email === "admin@albayaanonline.com" && (
                    <DropdownMenuItem onClick={() => setLocation("/admin")}>
                      <BookOpen className="mr-2 h-4 w-4" />
                      <span>Admin Panel</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Sign in</Link>
                <Button onClick={() => setLocation("/auth/signup")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Create Account
                </Button>
              </div>
            )}
          </div>
          
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-muted-foreground hover:text-primary">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-card border-b border-[rgba(212,175,55,0.1)]">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link href="/courses" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">Courses</Link>
            <Link href="/teachers" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">Teachers</Link>
            <Link href="/pricing" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">Pricing</Link>
            
            {user ? (
              <>
                <Link href="/dashboard" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">Dashboard</Link>
                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-base font-medium text-destructive hover:text-destructive/80">Log out</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">Sign in</Link>
                <Link href="/auth/signup" className="block px-3 py-2 text-base font-medium text-primary">Create Account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
