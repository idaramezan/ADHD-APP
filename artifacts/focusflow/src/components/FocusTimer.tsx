import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  taskTitle: string;
  durationMinutes?: number;
  onClose: () => void;
}

const CIRCUMFERENCE = 2 * Math.PI * 54;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function FocusTimer({ taskTitle, durationMinutes = 25, onClose }: Props) {
  const totalSeconds = durationMinutes * 60;
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning && !isComplete) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            setIsComplete(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isComplete]);

  const progress = timeLeft / totalSeconds;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="flex flex-col items-center justify-between h-full py-6 px-4">
      {/* Task label */}
      <div className="text-center px-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Focusing on</p>
        <h3 className="font-semibold text-foreground text-base line-clamp-2">{taskTitle}</h3>
      </div>

      {/* SVG Countdown Ring */}
      <div className="relative flex items-center justify-center my-4">
        <AnimatePresence>
          {isComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle, hsl(var(--primary)/0.3) 0%, transparent 70%)" }}
            />
          )}
        </AnimatePresence>

        <svg width="160" height="160" viewBox="0 0 120 120">
          {/* Track */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="hsl(var(--secondary))"
            strokeWidth="7"
          />
          {/* Progress arc */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={isComplete ? "hsl(var(--chart-1))" : "hsl(var(--primary))"}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 60 60)"
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s" }}
          />
          {/* Inner glow when complete */}
          {isComplete && (
            <circle
              cx="60"
              cy="60"
              r="44"
              fill="hsl(var(--chart-1)/0.08)"
            />
          )}
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isComplete ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="text-chart-1 text-4xl"
            >
              ✓
            </motion.div>
          ) : (
            <>
              <span className="text-3xl font-bold font-mono text-foreground tabular-nums">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                {isRunning ? "focus time" : "paused"}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Complete message */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-1"
          >
            <p className="font-semibold text-foreground">Time's up! Great work.</p>
            <p className="text-sm text-muted-foreground">Take a 5-minute break before jumping back in.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex gap-3 w-full">
        {!isComplete && (
          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-xl bg-card border-border shrink-0"
            onClick={() => setIsRunning((r) => !r)}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>
        )}
        <Button
          variant={isComplete ? "default" : "ghost"}
          className={`flex-1 h-12 rounded-xl ${
            isComplete
              ? "bg-primary hover:bg-primary/90 text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={onClose}
        >
          {isComplete ? (
            <>Done — Back to steps</>
          ) : (
            <>
              <Square className="w-4 h-4 mr-2" /> Stop timer
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
