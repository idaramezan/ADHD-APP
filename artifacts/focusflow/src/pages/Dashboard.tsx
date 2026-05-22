import { useEffect, useState } from "react";
import { 
  useGetTodayPlan, 
  useGetMorningMessage, 
  useGetWeeklySummary,
  getGetTodayPlanQueryKey,
  useCompleteTask,
  useSkipTask,
  useLogHabit,
  useLogQuitItem
} from "@workspace/api-client-react";
import { useAuth } from "@/store/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Loader2, 
  Sparkles, 
  Check, 
  X, 
  ChevronRight, 
  Flame, 
  SplitSquareHorizontal,
  Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import TaskBreakdownDrawer from "@/components/TaskBreakdownDrawer";
import HabitRing from "@/components/HabitRing";

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const { data: todayPlan, isLoading: planLoading } = useGetTodayPlan(user?.userId || "");
  const { data: morningMessage } = useGetMorningMessage(user?.userId || "");
  const { data: weeklySummary } = useGetWeeklySummary(user?.userId || "");

  const completeTask = useCompleteTask();
  const skipTask = useSkipTask();
  const logHabit = useLogHabit();
  const logQuitItem = useLogQuitItem();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  if (planLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const handleCompleteTask = (taskId: string) => {
    completeTask.mutate({ taskId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey(user!.userId) })
    });
  };

  const handleSkipTask = (taskId: string) => {
    skipTask.mutate({ taskId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey(user!.userId) })
    });
  };

  const handleLogHabit = (habitId: string, completed: boolean) => {
    logHabit.mutate({ habitId, data: { completed } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey(user!.userId) })
    });
  };

  const handleLogQuit = (quitItemId: string, success: boolean) => {
    logQuitItem.mutate({ quitItemId, data: { success } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey(user!.userId) })
    });
  };

  const pendingTasks = todayPlan?.tasks.filter(t => t.status === 'pending').slice(0, 3) || [];

  return (
    <div className="flex flex-col gap-6 p-4 pb-8">
      {/* Header */}
      <div className="flex justify-between items-center mt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Today</h1>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center overflow-hidden">
          <span className="font-semibold text-primary">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
        </div>
      </div>

      {/* AI Coach Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl p-5 border border-border shadow-lg relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50" />
        <div className="relative z-10 flex gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-card-foreground text-sm font-medium leading-relaxed">
              {morningMessage?.message || "Good morning! Ready for a gentle start?"}
            </p>
            {morningMessage?.energyTip && (
              <div className="flex items-center gap-1.5 text-xs text-primary mt-2 bg-primary/10 w-fit px-2 py-1 rounded-md">
                <Sparkles className="w-3 h-3" />
                <span>{morningMessage.energyTip}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Focus Tasks */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <span>Today's Focus</span>
          <span className="text-xs bg-card px-2 py-0.5 rounded-full text-muted-foreground border border-border">
            {todayPlan?.tasksCompleted || 0}/{todayPlan?.tasksTotal || 0}
          </span>
        </h2>
        
        <div className="space-y-3">
          <AnimatePresence>
            {pendingTasks.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-card border border-border border-dashed rounded-xl p-6 text-center"
              >
                <Check className="w-8 h-8 text-chart-1 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground text-sm">All clear for today. Great job!</p>
              </motion.div>
            ) : (
              pendingTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                  className="bg-card rounded-xl border border-border p-4 shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-medium text-foreground">{task.title}</h3>
                      {task.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{task.description}</p>}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      className="flex-1 bg-chart-1/10 hover:bg-chart-1/20 text-chart-1 border-chart-1/20 h-10 rounded-lg"
                      onClick={() => handleCompleteTask(task.id)}
                    >
                      <Check className="w-4 h-4 mr-2" /> Done
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 bg-card hover:bg-secondary text-foreground border-border h-10 rounded-lg"
                      onClick={() => setSelectedTaskId(task.id)}
                    >
                      <SplitSquareHorizontal className="w-4 h-4 mr-2 text-primary" /> Break Down
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="w-10 h-10 rounded-lg text-muted-foreground hover:text-foreground"
                      onClick={() => handleSkipTask(task.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Habits & Quits Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Habits */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Habits</h2>
          {todayPlan?.habits.length === 0 && (
            <p className="text-xs text-muted-foreground">No habits set.</p>
          )}
          {todayPlan?.habits.map((habit) => (
            <div key={habit.id} className="bg-card rounded-xl p-3 border border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HabitRing 
                  size={36} 
                  progress={habit.completedToday ? 100 : 0} 
                  strokeWidth={3}
                  activeColor="var(--chart-4)" // primary
                  onClick={() => !habit.completedToday && handleLogHabit(habit.id, true)}
                />
                <div>
                  <p className="text-xs font-medium text-foreground">{habit.title}</p>
                  <div className="flex items-center text-[10px] text-muted-foreground gap-1">
                    <Flame className={`w-3 h-3 ${habit.streak > 0 ? 'text-chart-2' : ''}`} />
                    <span>{habit.streak} day streak</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quits */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Avoiding</h2>
          {todayPlan?.quitItems.length === 0 && (
            <p className="text-xs text-muted-foreground">No avoid items set.</p>
          )}
          {todayPlan?.quitItems.map((item) => (
            <div key={item.id} className="bg-card rounded-xl p-3 border border-border">
              <p className="text-xs font-medium text-foreground mb-2">{item.title}</p>
              {item.successToday === undefined || item.successToday === null ? (
                <div className="flex gap-1.5">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1 h-7 text-[10px] bg-chart-1/10 text-chart-1 border-chart-1/20 hover:bg-chart-1/20"
                    onClick={() => handleLogQuit(item.id, true)}
                  >
                    Resisted
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1 h-7 text-[10px] text-muted-foreground hover:text-foreground"
                    onClick={() => handleLogQuit(item.id, false)}
                  >
                    Slipped
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs">
                  {item.successToday ? (
                    <span className="text-chart-1 flex items-center"><Check className="w-3 h-3 mr-1"/> Saved it!</span>
                  ) : (
                    <span className="text-muted-foreground">Try again tomorrow</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Mini Summary */}
      {weeklySummary && (
        <div className="bg-card/50 rounded-xl p-4 border border-border border-dashed mt-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Weekly Progress</span>
            <span className="text-sm font-medium text-foreground">{weeklySummary.tasksCompleted}/{weeklySummary.tasksTotal} Tasks</span>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedTaskId && (
        <TaskBreakdownDrawer 
          taskId={selectedTaskId} 
          isOpen={!!selectedTaskId} 
          onClose={() => setSelectedTaskId(null)} 
        />
      )}
    </div>
  );
}
