import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/store/useAuth";
import { useSubmitCheckin, useGetTodayPlan } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight, Check, Bot, Trophy } from "lucide-react";

const EMOJIS = [
  { label: "Terrible", emoji: "😫", score: 1 },
  { label: "Struggled", emoji: "😕", score: 3 },
  { label: "Okay", emoji: "😐", score: 5 },
  { label: "Good", emoji: "🙂", score: 7 },
  { label: "Great", emoji: "😁", score: 10 },
];

export default function Checkin() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const submitCheckin = useSubmitCheckin();
  const { data: todayPlan } = useGetTodayPlan(user?.userId || "");

  const [step, setStep] = useState(1);
  const [dayRating, setDayRating] = useState<number>(5);
  const [moodScore, setMoodScore] = useState<number>(5);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [blockers, setBlockers] = useState("");
  const [wins, setWins] = useState("");
  const [result, setResult] = useState<{
    message: string;
    tomorrowStrategy: string;
    streakDays: number;
  } | null>(null);

  const completedTasks = todayPlan?.tasks.filter((t) => t.status === "completed") || [];
  const pendingTasks = todayPlan?.tasks.filter((t) => t.status === "pending") || [];

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!user) return;
    submitCheckin.mutate(
      {
        data: {
          userId: user.userId,
          dayRating,
          moodScore,
          completedTaskIds: selectedTasks,
          blockers: blockers || undefined,
          wins: wins || undefined,
        },
      },
      {
        onSuccess: (data) => {
          setResult(data);
          setStep(5);
        },
      }
    );
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">How did today go?</h2>
              <p className="text-muted-foreground">No judgment, just data.</p>
            </div>

            <div className="grid grid-cols-5 gap-2 px-2">
              {EMOJIS.map((e) => (
                <button
                  key={e.score}
                  onClick={() => setDayRating(e.score)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                    dayRating === e.score
                      ? "bg-primary/20 border border-primary text-primary scale-110"
                      : "bg-card border border-border text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <span className="text-2xl">{e.emoji}</span>
                  <span className="text-[10px] font-medium">{e.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">What did you finish?</h2>
              <p className="text-muted-foreground">Select any tasks you got done today.</p>
            </div>

            <div className="space-y-2">
              {completedTasks.length > 0 && (
                <p className="text-xs font-semibold text-chart-1 uppercase tracking-wider mb-3">Already marked done</p>
              )}
              {completedTasks.map((t) => (
                <div
                  key={t.id}
                  className="bg-card/50 border border-border p-3 rounded-lg flex items-center text-muted-foreground text-sm line-through"
                >
                  <Check className="w-4 h-4 mr-2" /> {t.title}
                </div>
              ))}

              <div className="h-4" />

              {pendingTasks.length > 0 && (
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Still pending</p>
              )}
              {pendingTasks.map((t) => {
                const isSelected = selectedTasks.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (isSelected) setSelectedTasks((prev) => prev.filter((id) => id !== t.id));
                      else setSelectedTasks((prev) => [...prev, t.id]);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between ${
                      isSelected
                        ? "bg-primary/10 border-primary text-foreground"
                        : "bg-card border-border text-card-foreground hover:bg-secondary"
                    }`}
                  >
                    <span className="font-medium text-sm">{t.title}</span>
                    {isSelected && <Check className="w-4 h-4 text-primary" />}
                  </button>
                );
              })}
              {pendingTasks.length === 0 && completedTasks.length === 0 && (
                <p className="text-center text-muted-foreground text-sm italic">No tasks on today's list.</p>
              )}
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Energy check</h2>
              <p className="text-muted-foreground">How's your current energy level?</p>
            </div>

            <div className="py-8 px-4">
              <Slider
                value={[moodScore]}
                onValueChange={(v) => setMoodScore(v[0])}
                max={10}
                min={1}
                step={1}
                className="[&_[role=slider]]:h-6 [&_[role=slider]]:w-6"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-4 font-medium uppercase tracking-wider">
                <span>Drained (1)</span>
                <span>Buzzing (10)</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="font-medium text-sm text-foreground">Any specific blockers today?</h3>
              <Textarea
                placeholder="Got distracted? Too tired? Just didn't feel like it? (Optional)"
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                className="bg-card border-border resize-none h-24"
              />
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <div className="w-14 h-14 rounded-full bg-chart-2/20 flex items-center justify-center">
                  <Trophy className="w-7 h-7 text-chart-2" />
                </div>
              </div>
              <h2 className="text-2xl font-bold">Any wins today?</h2>
              <p className="text-muted-foreground text-sm">
                Big or tiny — celebrate something. Even "I got up" counts.
              </p>
            </div>

            <Textarea
              placeholder="e.g. I finally replied to that email, finished a chapter, didn't check my phone for an hour... (Optional)"
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              className="bg-card border-border resize-none h-32 text-sm"
            />

            <p className="text-center text-xs text-muted-foreground">
              Acknowledging wins — no matter how small — rewires your brain to spot more of them.
            </p>
          </motion.div>
        );

      case 5:
        if (!result) return null;
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center relative">
                <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full" />
                <Bot className="w-8 h-8 text-primary relative z-10" />
              </div>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border shadow-lg space-y-4">
              <p className="text-foreground leading-relaxed text-center">{result.message}</p>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border mt-4">
                <h4 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Tomorrow's Strategy</h4>
                <p className="text-sm text-card-foreground">{result.tomorrowStrategy}</p>
              </div>

              {result.streakDays > 0 && (
                <div className="flex justify-center mt-6">
                  <div className="bg-chart-2/10 text-chart-2 px-4 py-2 rounded-full text-sm font-medium border border-chart-2/20 flex items-center gap-2">
                    🔥 {result.streakDays} Day Streak!
                  </div>
                </div>
              )}
            </div>

            <Button
              onClick={() => setLocation("/dashboard")}
              className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 text-base font-medium mt-8"
            >
              Done for the day
            </Button>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      <div className="p-4 flex items-center justify-between border-b border-border/50 shrink-0">
        <h1 className="font-semibold">Evening Check-in</h1>
        {step < 5 && <span className="text-sm text-muted-foreground">{step}/4</span>}
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center">
        <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
      </div>

      {step < 5 && (
        <div className="p-4 border-t border-border bg-background shrink-0">
          <Button
            onClick={handleNext}
            disabled={submitCheckin.isPending}
            className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 text-base font-medium"
          >
            {submitCheckin.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {step === 4 ? "Complete Check-in" : "Continue"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
