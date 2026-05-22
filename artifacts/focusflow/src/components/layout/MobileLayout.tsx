import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, CheckCircle2, ListTodo, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function MobileLayout({ children, hideNav = false }: { children: ReactNode; hideNav?: boolean }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Today" },
    { href: "/plan", icon: ListTodo, label: "Plan" },
    { href: "/checkin", icon: CheckCircle2, label: "Check-in" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-background flex justify-center text-foreground font-sans">
      <div className="w-full max-w-[430px] relative flex flex-col min-h-[100dvh] overflow-x-hidden shadow-2xl bg-background border-x border-border/10">
        
        <main className="flex-1 overflow-y-auto pb-24 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full flex flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {!hideNav && (
          <nav className="absolute bottom-0 left-0 right-0 h-20 bg-background/80 backdrop-blur-xl border-t border-border z-50 px-4">
            <div className="flex items-center justify-around h-full pb-4">
              {navItems.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={`flex flex-col items-center justify-center w-16 gap-1.5 transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="relative">
                      <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                      {isActive && (
                        <motion.div 
                          layoutId="nav-glow"
                          className="absolute inset-0 bg-primary/20 blur-md rounded-full"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
