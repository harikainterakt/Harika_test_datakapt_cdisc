import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { ChartLine, Bell, ChevronDown, User, Settings, LogOut } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", active: location === "/" },
    { path: "/protocol-upload", label: "Protocol Upload", active: location === "/protocol-upload" },
    { path: "/protocol-optimization", label: "Protocol Optimization", active: location === "/protocol-optimization" },
    { path: "/send-module", label: "SEND Module", active: location === "/send-module" },
    { path: "/cdash-forms", label: "CDASH Forms", active: location === "/cdash-forms" },
    { path: "/sdtm-mapping", label: "SDTM Mapping", active: location === "/sdtm-mapping" },
    { path: "/validation", label: "Validation", active: location === "/validation" },
    { path: "/define-xml", label: "Define-XML", active: location === "/define-xml" },
  ];

  return (
    <header className="bg-card shadow-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <ChartLine className="text-clinical-blue text-2xl mr-3" />
              <h1 className="text-xl font-bold text-clinical-text">Datakapt</h1>
              <Badge variant="secondary" className="ml-2 bg-clinical-blue text-white">
                CDISC Platform
              </Badge>
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <a
                  className={`${
                    item.active 
                      ? "text-clinical-blue border-b-2 border-clinical-blue pb-2 font-medium" 
                      : "text-clinical-slate hover:text-clinical-text"
                  } transition-colors`}
                >
                  {item.label}
                </a>
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Bell className="h-5 w-5 text-clinical-slate cursor-pointer hover:text-clinical-text" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                2
              </span>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=32&h=32" alt="User avatar" />
                    <AvatarFallback>DC</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">Dr. Sarah Chen</span>
                  <ChevronDown className="h-4 w-4 text-clinical-slate" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
