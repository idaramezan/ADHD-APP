import { useAuth } from "@/store/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { LogOut, User, Bell, Shield, Sparkles } from "lucide-react";

export default function Settings() {
  const { user, clearUser } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    clearUser();
    setLocation("/");
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-8">
      <div className="mt-2">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </div>

      {/* Profile Section */}
      <div className="bg-card rounded-2xl border border-border p-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">{user?.name}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      {/* AI Status */}
      <div className="bg-secondary/30 rounded-2xl border border-primary/20 p-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px]" />
        <div className="flex items-center gap-3 mb-2 relative z-10">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-medium text-foreground">AI Coach Active</h3>
        </div>
        <p className="text-sm text-muted-foreground relative z-10">
          Your personal plan is tailored to your energy peaks and motivation style.
        </p>
      </div>

      {/* Preferences */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider ml-1">Preferences</h3>
        
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="p-4 flex items-center justify-between border-b border-border">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <Label htmlFor="notif-daily" className="text-base font-normal">Daily Reminders</Label>
            </div>
            <Switch id="notif-daily" defaultChecked />
          </div>
          
          <div className="p-4 flex items-center justify-between border-b border-border">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <Label htmlFor="notif-streak" className="text-base font-normal">Streak Alerts</Label>
            </div>
            <Switch id="notif-streak" defaultChecked />
          </div>

          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-muted-foreground" />
              <Label htmlFor="ai-vibe" className="text-base font-normal">Gentle AI Tone</Label>
            </div>
            <Switch id="ai-vibe" defaultChecked />
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="mt-8 space-y-4">
        <Button 
          variant="outline" 
          onClick={handleLogout}
          className="w-full h-12 bg-transparent border-border text-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
        >
          <LogOut className="w-4 h-4 mr-2" /> Log Out
        </Button>
      </div>
    </div>
  );
}
