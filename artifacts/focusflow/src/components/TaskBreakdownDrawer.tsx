import { useChatBreakdown } from "@workspace/api-client-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Play, Clock, Sparkles, ArrowUp, Bot, ChevronLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FocusTimer from "./FocusTimer";
import type { BreakdownChatStep } from "@workspace/api-client-react";

interface Props {
  taskId: string;
  taskTitle: string;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

type Phase = "asking" | "waiting" | "result" | "timer";

export default function TaskBreakdownDrawer({ taskId, taskTitle, userId, isOpen, onClose }: Props) {
  const chatBreakdown = useChatBreakdown();
  const [phase, setPhase] = useState<Phase>("asking");
  const [userInput, setUserInput] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [steps, setSteps] = useState<BreakdownChatStep[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPhase("asking");
      setUserInput("");
      setAiMessage("");
      setSteps([]);
      setCheckedSteps({});
    }
  }, [isOpen, taskId]);

  const handleSend = () => {
    if (!userInput.trim()) return;
    setPhase("waiting");

    chatBreakdown.mutate(
      {
        data: {
          userId,
          taskId,
          taskTitle,
          userMessage: userInput.trim(),
        },
      },
      {
        onSuccess: (data) => {
          setAiMessage(data.aiMessage);
          setSteps(data.steps || []);
          setPhase("result");
        },
        onError: () => {
          setAiMessage("Here are some steps to get you started:");
          setSteps([
            { id: "1", label: "Take a deep breath and read through the task", estimatedMinutes: 2 },
            { id: "2", label: "Start with the simplest piece", estimatedMinutes: 10 },
            { id: "3", label: "Work for 15 focused minutes", estimatedMinutes: 15 },
            { id: "4", label: "Check what you finished", estimatedMinutes: 3 },
            { id: "5", label: "Decide if you need another session", estimatedMinutes: 2 },
          ]);
          setPhase("result");
        },
      }
    );
  };

  const totalMinutes = steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const checkedCount = Object.values(checkedSteps).filter(Boolean).length;

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="bg-card border-border max-h-[88dvh]">
        {/* Header */}
        <DrawerHeader className="px-4 pt-4 pb-2 border-b border-border/50">
          <div className="flex items-center justify-between">
            {phase === "timer" ? (
              <button
                onClick={() => setPhase("result")}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Back to steps
              </button>
            ) : (
              <DrawerTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                AI Breakdown
              </DrawerTitle>
            )}
          </div>
          {phase !== "timer" && (
            <p className="text-sm text-muted-foreground font-normal mt-0.5 line-clamp-1">{taskTitle}</p>
          )}
        </DrawerHeader>

        <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <AnimatePresence mode="wait">
            {/* Phase: asking */}
            {phase === "asking" && (
              <motion.div
                key="asking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col h-full p-4 gap-4"
              >
                {/* AI question bubble */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-background border border-border rounded-2xl rounded-tl-sm p-4 text-sm text-card-foreground leading-relaxed max-w-[85%]">
                    Let's make <span className="text-primary font-medium">"{taskTitle}"</span> less daunting.
                    <br /><br />
                    Before I plan anything — <strong>what's making it feel hard right now?</strong>
                  </div>
                </div>

                <div className="flex-1" />

                {/* Input area */}
                <div className="space-y-2">
                  <Textarea
                    ref={textareaRef}
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="e.g. I don't know where to start, it feels too big, I keep avoiding it..."
                    className="bg-background border-border resize-none text-sm h-24 rounded-xl"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!userInput.trim()}
                    className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                  >
                    <ArrowUp className="w-4 h-4 mr-2" /> Get my breakdown
                  </Button>
                </div>
                <div className="pb-2" />
              </motion.div>
            )}

            {/* Phase: waiting */}
            {phase === "waiting" && (
              <motion.div
                key="waiting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-16 px-4 gap-5"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                  <div className="w-14 h-14 bg-card border border-primary/40 rounded-full flex items-center justify-center relative">
                    <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="font-medium text-foreground">Personalizing your plan...</p>
                  <p className="text-sm text-muted-foreground">Making it manageable just for you.</p>
                </div>
                <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
              </motion.div>
            )}

            {/* Phase: result */}
            {phase === "result" && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col overflow-y-auto"
                style={{ maxHeight: "calc(88dvh - 100px)" }}
              >
                <div className="p-4 space-y-4">
                  {/* AI response bubble */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="bg-background border border-border rounded-2xl rounded-tl-sm p-4 text-sm text-card-foreground leading-relaxed flex-1">
                      {aiMessage}
                    </div>
                  </div>

                  {/* Time estimate */}
                  {totalMinutes > 0 && (
                    <div className="flex items-center gap-2 text-xs text-chart-2 bg-chart-2/10 w-fit px-3 py-1.5 rounded-full border border-chart-2/20 ml-11">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Est. {totalMinutes} min total</span>
                      {checkedCount > 0 && (
                        <span className="text-chart-1 ml-1">· {checkedCount}/{steps.length} done</span>
                      )}
                    </div>
                  )}

                  {/* Steps checklist */}
                  <div className="space-y-2 ml-2">
                    {steps.map((step, idx) => (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.07 }}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                          checkedSteps[step.id]
                            ? "bg-secondary/40 border-border opacity-60"
                            : "bg-background border-border"
                        }`}
                      >
                        <Checkbox
                          id={step.id}
                          className="mt-0.5 w-5 h-5 rounded-md border-primary/50 data-[state=checked]:bg-primary shrink-0"
                          checked={!!checkedSteps[step.id]}
                          onCheckedChange={(c) =>
                            setCheckedSteps((prev) => ({ ...prev, [step.id]: !!c }))
                          }
                        />
                        <div className="flex-1 min-w-0">
                          <label
                            htmlFor={step.id}
                            className={`text-sm font-medium leading-tight cursor-pointer block ${
                              checkedSteps[step.id] ? "line-through text-muted-foreground" : "text-foreground"
                            }`}
                          >
                            {step.label}
                          </label>
                          <span className="text-xs text-muted-foreground mt-0.5 block">{step.estimatedMinutes} min</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 pt-2 pb-4">
                    <Button
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-medium"
                      onClick={() => setPhase("timer")}
                    >
                      <Play className="w-4 h-4 mr-2" /> Start 25m Focus Timer
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={onClose}
                      className="h-10 rounded-xl text-muted-foreground text-sm"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Phase: timer */}
            {phase === "timer" && (
              <motion.div
                key="timer"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="h-full"
                style={{ minHeight: "340px" }}
              >
                <FocusTimer
                  taskTitle={taskTitle}
                  durationMinutes={25}
                  onClose={() => setPhase("result")}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
