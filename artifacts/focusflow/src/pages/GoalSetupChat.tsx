import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/store/useAuth";
import { useGeneratePlan } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { Loader2, ArrowUp, Bot, Sparkles } from "lucide-react";

export default function GoalSetupChat() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const generatePlan = useGeneratePlan();

  const [goalsText, setGoalsText] = useState("");
  const [messages, setMessages] = useState<{ role: "ai" | "user"; text: string }[]>([
    { role: "ai", text: `Thanks! Now that I know how you work, let's talk about what you want to achieve.` },
    {
      role: "ai",
      text: `In a few sentences, what are your main goals for the next 3 months? (e.g. "Finish my portfolio", "Read 3 books", "Workout consistently")`,
    },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);

  const messagesRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const handleSubmit = () => {
    if (!goalsText.trim() || !user) return;

    setMessages((prev) => [...prev, { role: "user", text: goalsText }]);
    setGoalsText("");
    setIsGenerating(true);

    generatePlan.mutate(
      { data: { userId: user.userId, goalsText } },
      {
        onSuccess: () => {
          setTimeout(() => {
            setLocation("/dashboard");
          }, 1500);
        },
        onError: () => {
          setIsGenerating(false);
          setMessages((prev) => [
            ...prev,
            { role: "ai", text: `Oops, something went wrong generating that. Mind trying again?` },
          ]);
        },
      }
    );
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border/50 bg-background/80 backdrop-blur-sm z-10 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
          <Bot className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">FocusFlow AI</h2>
          <p className="text-xs text-muted-foreground">Setting your course</p>
        </div>
      </div>

      {/* Messages — scrollable, fills available space */}
      <div
        ref={messagesRef}
        className="flex-1 overflow-y-auto p-4"
        style={{ minHeight: 0 }}
      >
        <div className="space-y-6 pb-4">
          {messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`p-4 rounded-2xl max-w-[85%] ${
                  m.role === "user"
                    ? "bg-primary/20 text-primary rounded-tr-sm border border-primary/30"
                    : "bg-card text-card-foreground rounded-tl-sm border border-border shadow-sm"
                }`}
              >
                {m.text}
              </div>
            </motion.div>
          ))}

          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center my-8"
            >
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full animate-pulse" />
                  <div className="w-16 h-16 bg-card border border-primary/50 rounded-full flex items-center justify-center relative">
                    <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="font-medium text-foreground">Drafting your plan...</h3>
                  <p className="text-sm text-muted-foreground">Breaking down goals, setting up habits.</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input Area — normal flow at bottom, NOT absolute */}
      {!isGenerating && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-4 bg-background border-t border-border shrink-0"
        >
          <div className="flex gap-2 items-end">
            <Textarea
              value={goalsText}
              onChange={(e) => setGoalsText(e.target.value)}
              placeholder="Type your goals here..."
              className="min-h-[80px] max-h-[120px] bg-card border-border rounded-xl resize-none py-3"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
            />
            <Button
              onClick={handleSubmit}
              disabled={!goalsText.trim()}
              size="icon"
              className="h-12 w-12 shrink-0 rounded-xl bg-primary hover:bg-primary/90"
            >
              <ArrowUp className="w-5 h-5 text-primary-foreground" />
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
