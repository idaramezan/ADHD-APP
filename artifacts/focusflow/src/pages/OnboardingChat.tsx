import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/store/useAuth";
import { useSaveProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight, Bot } from "lucide-react";

interface Question {
  id: string;
  field: string;
  text: string;
  options: { label: string; value: string }[];
}

const questions: Question[] = [
  {
    id: "q1",
    field: "energyPeak",
    text: "When does your brain feel most awake and ready?",
    options: [
      { label: "Early Morning", value: "early_morning" },
      { label: "Mid-day", value: "mid_day" },
      { label: "Late Night", value: "late_night" },
      { label: "It's random", value: "random" }
    ]
  },
  {
    id: "q2",
    field: "motivationStyle",
    text: "What usually gets you moving?",
    options: [
      { label: "Approaching deadlines", value: "deadlines" },
      { label: "Genuine interest", value: "interest" },
      { label: "Helping others", value: "others" },
      { label: "Novelty", value: "novelty" }
    ]
  },
  {
    id: "q3",
    field: "blockagePattern",
    text: "What usually stops you from starting?",
    options: [
      { label: "Overwhelm / Too big", value: "overwhelm" },
      { label: "Perfectionism", value: "perfectionism" },
      { label: "Not sure where to start", value: "unclear" },
      { label: "Boredom", value: "boredom" }
    ]
  },
  {
    id: "q4",
    field: "deadlineRelationship",
    text: "How do you feel about deadlines?",
    options: [
      { label: "Need them to function", value: "need_them" },
      { label: "They cause panic", value: "panic" },
      { label: "I ignore them", value: "ignore" },
      { label: "They help me focus", value: "focus" }
    ]
  },
  {
    id: "q5",
    field: "routineStance",
    text: "How do routines work for you?",
    options: [
      { label: "I crave them", value: "crave" },
      { label: "I rebel against them", value: "rebel" },
      { label: "Good for 3 days, then I quit", value: "short_lived" },
      { label: "Essential but hard", value: "essential" }
    ]
  },
  {
    id: "q6",
    field: "progressPreference",
    text: "How do you like to see your progress?",
    options: [
      { label: "Checklists", value: "checklists" },
      { label: "Visual charts", value: "charts" },
      { label: "Streaks", value: "streaks" },
      { label: "Feeling it", value: "feel" }
    ]
  },
  {
    id: "q7",
    field: "rewardStyle",
    text: "What feels most rewarding?",
    options: [
      { label: "Rest / Guilt-free time", value: "rest" },
      { label: "A physical treat", value: "treat" },
      { label: "Seeing the finished product", value: "finished" },
      { label: "Telling someone", value: "telling" }
    ]
  },
  {
    id: "q8",
    field: "selfTalkPattern",
    text: "What does your inner voice sound like usually?",
    options: [
      { label: "Harsh / Critical", value: "critical" },
      { label: "Anxious / Rushed", value: "anxious" },
      { label: "Optimistic but distracted", value: "optimistic" },
      { label: "Quiet", value: "quiet" }
    ]
  },
  {
    id: "q9",
    field: "desiredFeeling",
    text: "How do you want to feel at the end of the day?",
    options: [
      { label: "Peaceful", value: "peaceful" },
      { label: "Accomplished", value: "accomplished" },
      { label: "Relieved", value: "relieved" },
      { label: "In control", value: "in_control" }
    ]
  }
];

export default function OnboardingChat() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const saveProfile = useSaveProfile();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isTyping, setIsTyping] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentStep, answers, isTyping]);

  useEffect(() => {
    // Initial welcome message typing delay
    setIsTyping(true);
    const timer = setTimeout(() => {
      setIsTyping(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAnswer = (value: string) => {
    const q = questions[currentStep];
    setAnswers(prev => ({ ...prev, [q.field]: value }));
    
    if (currentStep < questions.length - 1) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setCurrentStep(prev => prev + 1);
      }, 1000);
    } else {
      // Finalize
      submitProfile({ ...answers, [q.field]: value });
    }
  };

  const submitProfile = (finalAnswers: Record<string, string>) => {
    if (!user) return;
    
    saveProfile.mutate({
      data: {
        userId: user.userId,
        energyPeak: finalAnswers.energyPeak || "",
        motivationStyle: finalAnswers.motivationStyle || "",
        blockagePattern: finalAnswers.blockagePattern || "",
        deadlineRelationship: finalAnswers.deadlineRelationship || "",
        routineStance: finalAnswers.routineStance || "",
        progressPreference: finalAnswers.progressPreference || "",
        rewardStyle: finalAnswers.rewardStyle || "",
        selfTalkPattern: finalAnswers.selfTalkPattern || "",
        desiredFeeling: finalAnswers.desiredFeeling || ""
      }
    }, {
      onSuccess: () => {
        setLocation("/onboarding/goals");
      }
    });
  };

  const progress = ((currentStep) / questions.length) * 100;

  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-card">
        <motion.div 
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="p-4 border-b border-border/50 bg-background/80 backdrop-blur-sm z-10 sticky top-0 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
          <Bot className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">FocusFlow AI</h2>
          <p className="text-xs text-muted-foreground">Getting to know you</p>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6 pb-32">
          {/* Welcome Message */}
          <div className="flex flex-col gap-1 max-w-[85%]">
            <div className="bg-card p-4 rounded-2xl rounded-tl-sm text-card-foreground border border-border">
              Hi {user?.name || "there"}. I'm here to help you structure your days in a way that actually works for your brain.
            </div>
            <div className="bg-card p-4 rounded-2xl rounded-tl-sm text-card-foreground border border-border">
              To do that, I just need to ask a few quick questions. No right or wrong answers, just be honest!
            </div>
          </div>

          {/* Q & A History */}
          {questions.slice(0, currentStep + 1).map((q, idx) => {
            const hasAnswered = idx < currentStep || Object.keys(answers).length === questions.length;
            const answerValue = answers[q.field];
            const answerLabel = q.options.find(o => o.value === answerValue)?.label;

            // Only show question if not typing the FIRST question
            if (idx === 0 && isTyping && currentStep === 0) return null;

            return (
              <div key={q.id} className="space-y-4">
                {/* Question Bubble */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-1 max-w-[85%]"
                >
                  <div className="bg-card p-4 rounded-2xl rounded-tl-sm text-card-foreground border border-border shadow-sm">
                    {q.text}
                  </div>
                </motion.div>

                {/* Answer Bubble (if answered) */}
                {hasAnswered && answerLabel && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex justify-end"
                  >
                    <div className="bg-primary/20 text-primary p-3 px-5 rounded-2xl rounded-tr-sm border border-primary/30 max-w-[85%]">
                      {answerLabel}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-1 bg-card w-16 p-4 rounded-2xl rounded-tl-sm border border-border items-center justify-center"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
            </motion.div>
          )}
        </div>
      </ScrollArea>

      {/* Answer Options (Sticky Bottom) */}
      {!isTyping && currentStep < questions.length && (
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-4 bg-background border-t border-border absolute bottom-0 left-0 right-0"
        >
          <div className="flex flex-col gap-2">
            {questions[currentStep].options.map((opt) => (
              <Button
                key={opt.value}
                variant="outline"
                className="w-full justify-between h-14 rounded-xl text-left bg-card border-border hover:bg-card/80 hover:text-foreground hover:border-primary/50"
                onClick={() => handleAnswer(opt.value)}
              >
                <span>{opt.label}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </Button>
            ))}
          </div>
        </motion.div>
      )}

      {saveProfile.isPending && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-foreground font-medium">Saving your profile...</p>
        </div>
      )}
    </div>
  );
}
