import { useGetGoals } from "@workspace/api-client-react";
import { useAuth } from "@/store/useAuth";
import { Loader2, Target, Calendar } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";

export default function PlanView() {
  const { user } = useAuth();
  const { data: goals, isLoading } = useGetGoals(user?.userId || "");

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 pb-8">
      <div className="mt-2 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Your Plan</h1>
        <p className="text-sm text-muted-foreground">The big picture of what we're working towards.</p>
      </div>

      <div className="space-y-4">
        {(!goals || goals.length === 0) ? (
          <div className="bg-card border border-border border-dashed rounded-xl p-8 text-center">
            <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <h3 className="font-medium text-foreground">No goals set yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Go to settings to reset your plan.</p>
          </div>
        ) : (
          <Accordion type="single" collapsible className="w-full space-y-3">
            {goals.map((goal) => (
              <AccordionItem key={goal.id} value={goal.id} className="bg-card border border-border rounded-xl px-4 overflow-hidden border-b-0">
                <AccordionTrigger className="hover:no-underline py-4 text-left">
                  <div className="flex flex-col gap-2 w-full pr-4">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-foreground">{goal.title}</span>
                      <span className="text-xs text-primary font-medium">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-1.5 bg-secondary" indicatorClassName="bg-primary" />
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4">
                  {goal.why && (
                    <div className="bg-secondary/50 p-3 rounded-lg text-sm text-muted-foreground italic border border-border/50">
                      "{goal.why}"
                    </div>
                  )}
                  
                  {goal.deadline && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Target: {new Date(goal.deadline).toLocaleDateString()}</span>
                    </div>
                  )}

                  <div className="space-y-2 mt-4">
                    <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Milestones</h4>
                    {goal.tasks.length === 0 && <p className="text-xs text-muted-foreground">No tasks generated for this goal.</p>}
                    <div className="space-y-2">
                      {goal.tasks.map(task => (
                        <div key={task.id} className="flex items-center gap-3 text-sm">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            task.status === 'completed' ? 'bg-chart-1 border-chart-1' : 'border-muted-foreground/30'
                          }`}>
                            {task.status === 'completed' && <div className="w-1.5 h-1.5 bg-card rounded-full" />}
                          </div>
                          <span className={task.status === 'completed' ? 'text-muted-foreground line-through opacity-70' : 'text-card-foreground'}>
                            {task.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>

    </div>
  );
}
