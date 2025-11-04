import { cn } from "@/lib/utils";
import datakaptLogo from "@assets/Datakapt -Color_1752676496932.png";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const Logo = ({ className, size = "md" }: LogoProps) => {
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-12"
  };

  return (
    <div className={cn("flex items-center", className)}>
      <img 
        src={datakaptLogo} 
        alt="Datakapt" 
        className={cn("object-contain", sizeClasses[size])}
      />
    </div>
  );
};

export const LogoIcon = ({ className, size = "md" }: LogoProps) => {
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-12"
  };

  return (
    <img 
      src={datakaptLogo} 
      alt="Datakapt" 
      className={cn("object-contain", sizeClasses[size], className)}
    />
  );
};

export default Logo;