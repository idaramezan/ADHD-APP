import { useState } from "react";
import { useLocation } from "wouter";
import {
  useGetTodayPlan,
  useGetMorningMessage,
  useGetWeeklySummary,
  useGetNudge,
  getGetTodayPlanQueryKey,
  useCompleteTask,
  useSkipTask,
  useLogHabit,
  useLogQuitItem,
} from "@workspace/api-client-react";
import { useAuth } from "@/store/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Sparkles,
  Check,
  ChevronRight,
  Flame,
  SplitSquareHorizontal,
  Bot,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import TaskBreakdownDrawer from "@/components/TaskBreakdownDrawer";

type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority: number;
};

function getPriorityBorderColor(priority: number): string {
  if (priority <= 1) return "hsl(var(--chart-1))";
  if (priority === 2) return "hsl(var(--chart-2))";
  return "hsl(var(--destructive))";
}

function getTaskMeta(priority: number) {
  if (priority <= 1) {
    return {
      effortLabel: "· Quick win",
      effortClass: "text-chart-2 bg-chart-2/10 border-chart-2/20",
      minutes: 10,
    };
  }
  if (priority === 2) {
    return {
      effortLabel: "· Medium",
      effortClass: "text-muted-foreground bg-secondary border-border",
      minutes: 25,
    };
  }
  return {
    effortLabel: "⚡ High effort",
    effortClass: "text-destructive bg-destructive/10 border-destructive/20",
    minutes: 45,
  };
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: todayPlan, isLoading: planLoading } = useGetTodayPlan(user?.userId || "");
  const { data: morningMessage } = useGetMorningMessage(user?.userId || "");
  const { data: weeklySummary } = useGetWeeklySummary(user?.userId || "");
  const { data: nudge } = useGetNudge(user?.userId || "");

  const completeTask = useCompleteTask();
  const skipTask = useSkipTask();
  const logHabit = useLogHabit();
  const logQuitItem = useLogQuitItem();

  const [localCompleted, setLocalCompleted] = useState<Set<string>>(new Set());
  const [localHabits, setLocalHabits] = useState<Set<string>>(new Set());
  const [quitStates, setQuitStates] = useState<Record<string, boolean>>({});
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [selectedTask, setSelectedTask] = useState<{ id: string; title: string } | null>(null);

  if (planLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const handleCompleteTask = (taskId: string) => {
    setLocalCompleted((prev) => new Set([...prev, taskId]));
    completeTask.mutate({ taskId });
  };

  const handleSkipTask = (taskId: string) => {
    skipTask.mutate({ taskId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey(user!.userId) }),
    });
  };

  const handleLogHabit = (habitId: string, completed: boolean) => {
    setLocalHabits((prev) => new Set([...prev, habitId]));
    logHabit.mutate({ habitId, data: { completed } });
  };

  const handleLogQuit = (quitItemId: string, success: boolean) => {
    setQuitStates((prev) => ({ ...prev, [quitItemId]: success }));
    logQuitItem.mutate({ quitItemId, data: { success } });
  };

  const allTasks: Task[] = todayPlan?.tasks || [];
  const pendingTasks = allTasks.filter((t) => t.status === "pending" && !localCompleted.has(t.id));
  const justCompletedTasks = allTasks.filter((t) => localCompleted.has(t.id));
  const serverCompletedTasks = allTasks.filter((t) => t.status === "completed");

  const doneCount = serverCompletedTasks.length + localCompleted.size;
  const totalCount = todayPlan?.tasksTotal || 0;

  const weeklyPct =
    weeklySummary && weeklySummary.tasksTotal > 0
      ? Math.round((weeklySummary.tasksCompleted / weeklySummary.tasksTotal) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-5 p-4 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center mt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Today</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => setLocation("/settings")}
          className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center hover:bg-secondary transition-colors"
        >
          <span className="font-semibold text-primary text-sm">{user?.name?.charAt(0).toUpperCase() || "U"}</span>
        </button>
      </div>

      {/* AI Nudge strip */}
      <AnimatePresence>
        {nudge && !nudgeDismissed && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="bg-primary/8 border border-primary/20 rounded-xl p-3 flex items-start gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-sm text-foreground flex-1 leading-relaxed">{nudge.message}</p>
            <button
              onClick={() => setNudgeDismissed(true)}
              className="text-muted-foreground hover:text-foreground transition-colors shrink-0 p-0.5 mt-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Coach Card — left purple border + CTA */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl p-4 border border-border border-l-4 shadow-sm"
        style={{ borderLeftColor: "hsl(var(--primary))" }}
      >
        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-4.5 h-4.5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-card-foreground text-sm leading-relaxed">
              {morningMessage?.message || "Good morning! Ready for a gentle start?"}
            </p>
            {morningMessage?.energyTip && (
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{morningMessage.energyTip}</p>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-primary hover:text-primary hover:bg-primary/10 mt-2 -ml-1 rounded-lg"
              onClick={() => setLocation("/checkin")}
            >
              Evening check-in <ChevronRight className="w-3 h-3 ml-0.5" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Today's Focus */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Today's Focus</h2>
          {doneCount > 0 ? (
            <span className="text-xs text-chart-1 bg-chart-1/10 px-2.5 py-1 rounded-full border border-chart-1/20 font-medium">
              {doneCount} done ✓
            </span>
          ) : (
            <span className="text-xs bg-card px-2.5 py-1 rounded-full text-muted-foreground border border-border">
              {totalCount} tasks
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          <AnimatePresence>
            {pendingTasks.length === 0 && justCompletedTasks.length === 0 && serverCompletedTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-card border border-border border-dashed rounded-xl p-6 text-center"
              >
                <Check className="w-8 h-8 text-chart-1 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground text-sm">All clear for today. Great job!</p>
              </motion.div>
            ) : (
              <>
                {/* Pending tasks */}
                {pendingTasks.map((task) => {
                  const meta = getTaskMeta(task.priority);
                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.93, filter: "blur(3px)" }}
                      className="bg-card rounded-xl border border-border border-l-4 p-4 shadow-sm"
                      style={{ borderLeftColor: getPriorityBorderColor(task.priority) }}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-medium text-foreground text-sm leading-snug flex-1">{task.title}</h3>
                      </div>

                      {/* Metadata pills */}
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${meta.effortClass}`}
                        >
                          {meta.effortLabel}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full border text-muted-foreground bg-secondary border-border">
                          ~{meta.minutes} min
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 mt-3.5">
                        <Button
                          variant="outline"
                          className="flex-1 bg-chart-1/10 hover:bg-chart-1/20 text-chart-1 border-chart-1/20 h-9 rounded-lg text-xs font-medium"
                          onClick={() => handleCompleteTask(task.id)}
                        >
                          <Check className="w-3.5 h-3.5 mr-1.5" /> Done
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1 bg-card hover:bg-secondary text-foreground border-border h-9 rounded-lg text-xs font-medium"
                          onClick={() => setSelectedTask({ id: task.id, title: task.title })}
                        >
                          <SplitSquareHorizontal className="w-3.5 h-3.5 mr-1.5 text-primary" /> Break Down
                        </Button>
                        <Button
                          variant="ghost"
                          className="h-9 px-3 rounded-lg text-muted-foreground hover:text-foreground text-xs"
                          onClick={() => handleSkipTask(task.id)}
                        >
                          not today
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Locally completed tasks */}
                {justCompletedTasks.map((task) => (
                  <motion.div
                    key={`done-${task.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    className="bg-card rounded-xl border border-border border-l-4 p-4"
                    style={{ borderLeftColor: "hsl(var(--chart-1))" }}
                  >
                    <h3 className="text-sm font-medium text-foreground line-through">{task.title}</h3>
                    <span className="text-xs text-chart-1 mt-1 block">✓ Completed</span>
                  </motion.div>
                ))}

                {/* Server-completed tasks (from DB) */}
                {serverCompletedTasks.map((task) => (
                  <div
                    key={`server-${task.id}`}
                    className="bg-card rounded-xl border border-border border-l-4 p-4 opacity-40"
                    style={{ borderLeftColor: "hsl(var(--chart-1))" }}
                  >
                    <h3 className="text-sm font-medium text-foreground line-through">{task.title}</h3>
                    <span className="text-xs text-chart-1 mt-1 block">✓ Completed</span>
                  </div>
                ))}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Daily Habits — vertical list */}
      {(todayPlan?.habits.length ?? 0) > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-base font-semibold">Daily Habits</h2>
          <div className="space-y-2">
            {todayPlan?.habits.map((habit) => {
              const isCompleted = habit.completedToday || localHabits.has(habit.id);
              return (
                <div
                  key={habit.id}
                  className="bg-card rounded-xl p-3.5 border border-border flex items-center gap-3"
                >
                  <motion.button
                    whileTap={{ scale: 1.25 }}
                    onClick={() => !isCompleted && handleLogHabit(habit.id, true)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isCompleted
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-primary/40 bg-transparent hover:border-primary"
                    }`}
                  >
                    {isCompleted && <Check className="w-4 h-4" />}
                  </motion.button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        isCompleted ? "line-through text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {habit.title}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <Flame className={`w-3 h-3 ${habit.streak > 0 ? "text-chart-2" : ""}`} />
                      <span>{habit.streak} day streak</span>
                    </div>
                  </div>
                  {isCompleted && (
                    <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20 shrink-0">
                      Done
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Avoiding — full-width below habits */}
      {(todayPlan?.quitItems.length ?? 0) > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-base font-semibold">Avoiding</h2>
          <div className="space-y-2">
            {todayPlan?.quitItems.map((item) => {
              const localState = quitStates[item.id];
              const displaySuccess = localState !== undefined ? localState : item.successToday;

              return (
                <div
                  key={item.id}
                  className="bg-card rounded-xl p-3.5 border border-border flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <Flame className={`w-3 h-3 ${item.streak > 0 ? "text-chart-2" : ""}`} />
                      <span>{item.streak} day streak</span>
                    </div>
                  </div>

                  {displaySuccess === undefined || displaySuccess === null ? (
                    <div className="flex gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-xs bg-chart-1/10 text-chart-1 border-chart-1/20 hover:bg-chart-1/20 rounded-lg"
                        onClick={() => handleLogQuit(item.id, true)}
                      >
                        Resisted
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border-border hover:bg-secondary rounded-lg"
                        onClick={() => handleLogQuit(item.id, false)}
                      >
                        Slipped
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs shrink-0">
                      {displaySuccess ? (
                        <span className="text-chart-1 flex items-center gap-1 font-medium">
                          <Check className="w-3.5 h-3.5" /> Resisted!
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Tomorrow 💪</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly Progress */}
      {weeklySummary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card/50 rounded-xl p-4 border border-border border-dashed"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-foreground">This Week</span>
            <span className="text-sm text-muted-foreground">
              {weeklySummary.tasksCompleted}/{weeklySummary.tasksTotal} tasks
            </span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${weeklyPct}%` }}
              transition={{ duration: 1, delay: 0.4 }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            {(weeklySummary.streakDays ?? 0) > 0 && (
              <span>🔥 {weeklySummary.streakDays} day streak</span>
            )}
            <span className="ml-auto">{weeklyPct}% complete</span>
          </div>
        </motion.div>
      )}

      {/* Task Breakdown Drawer */}
      {selectedTask && (
        <TaskBreakdownDrawer
          taskId={selectedTask.id}
          taskTitle={selectedTask.title}
          userId={user?.userId || ""}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
