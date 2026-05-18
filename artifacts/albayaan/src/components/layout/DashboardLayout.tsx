import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, User, Video, Home, Settings, LogOut, Menu, X, LayoutDashboard, Bot, Sparkles, Target, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePath: string;
}

export default function DashboardLayout({ children, activePath }: DashboardLayoutProps) {
  const [, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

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
    setLocation("/");
  };

  const navItems = [
    { name: "Overview", path: "/dashboard", icon: Home },
    { name: "My Courses", path: "/courses", icon: BookOpen },
    { name: "My Teachers", path: "/teachers", icon: User },
    { name: "Live Classroom", path: "/classroom", icon: Video },
  ];
  
  const aiItems = [
    { name: "AI Tutor", path: "/ai-tutor", icon: Bot },
    { name: "AI Lessons", path: "/ai-lessons", icon: Sparkles },
    { name: "Study Plan", path: "/ai-study-plan", icon: Target },
    { name: "Homework Checker", path: "/ai-homework", icon: CheckCircle },
  ];

  if (user?.email === "admin@albayaanonline.com") {
    navItems.push({ name: "Admin Panel", path: "/admin", icon: LayoutDashboard });
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold text-gradient">Albayaan</span>
        </Link>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X className="h-6 w-6 text-foreground" /> : <Menu className="h-6 w-6 text-foreground" />}
        </button>
      </div>

      {/* Sidebar Desktop / Mobile Menu */}
      <div className={`${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-64 bg-card border-r border-border md:sticky md:top-0 md:h-screen fixed inset-0 z-40 md:z-auto pt-16 md:pt-0`}>
        <div className="p-6 hidden md:flex items-center gap-2 mb-6 border-b border-border">
          <BookOpen className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-gradient">Albayaan</span>
        </div>

        <div className="px-4 pb-6 border-b border-border hidden md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="font-semibold text-sm">{user?.name || 'User'}</p>
              <p className="text-xs text-muted-foreground">{user?.plan === 'admin' ? 'Administrator' : 'Premium Student'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <h4 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Main</h4>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                    isActive 
                      ? 'bg-primary/10 text-primary font-medium' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <h4 className="px-4 text-xs font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sparkles className="h-3 w-3" /> AI Suite
            </h4>
            {aiItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                    isActive 
                      ? 'bg-primary/10 text-primary font-medium' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-border mt-auto">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
