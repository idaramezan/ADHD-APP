import { useState } from "react";
import { useLocation } from "wouter";
import { useMockLogin } from "@workspace/api-client-react";
import { useAuth } from "@/store/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const mockLogin = useMockLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleDemo = () => {
    mockLogin.mutate(
      { data: { email: "demo@focusflow.app", name: "Demo User" } },
      {
        onSuccess: (data) => {
          setUser(data);
          setLocation(data.hasCompletedOnboarding ? "/dashboard" : "/onboarding");
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mockLogin.mutate(
      { data: { email, name: email.split("@")[0] } },
      {
        onSuccess: (data) => {
          setUser(data);
          setLocation(data.hasCompletedOnboarding ? "/dashboard" : "/onboarding");
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] bg-[#4ECDC4]/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm flex flex-col items-center z-10"
      >
        <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-6 shadow-xl relative">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        
        <h1 className="text-3xl font-bold text-foreground mb-2 text-center tracking-tight">FocusFlow</h1>
        <p className="text-muted-foreground text-center mb-10 text-sm">A safe space for your ADHD brain.</p>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div className="space-y-2">
            <Input 
              type="email" 
              placeholder="Email address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-card border-border h-14 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-primary"
            />
            <Input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-card border-border h-14 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>
          
          <Button 
            type="submit" 
            disabled={mockLogin.isPending || !email} 
            className="w-full h-14 rounded-xl font-medium text-base bg-card hover:bg-card/90 text-foreground border border-border"
          >
            {mockLogin.isPending && email !== "demo@focusflow.app" ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            Sign In
          </Button>
        </form>

        <div className="relative w-full my-8">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-4 text-muted-foreground font-medium">Or</span>
          </div>
        </div>

        <Button 
          type="button" 
          onClick={handleDemo}
          disabled={mockLogin.isPending}
          className="w-full h-14 rounded-xl font-semibold text-base bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {mockLogin.isPending && email === "demo@focusflow.app" ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Try Demo"}
        </Button>
      </motion.div>
    </div>
  );
}
