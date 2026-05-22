import { useBreakdownTask } from "@workspace/api-client-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Play, Clock, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  taskId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function TaskBreakdownDrawer({ taskId, isOpen, onClose }: Props) {
  const breakdownMutation = useBreakdownTask();
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen && taskId) {
      breakdownMutation.mutate({ taskId });
      setCheckedSteps({});
    }
  }, [isOpen, taskId]); // Intentionally not including breakdownMutation to avoid loops

  const data = breakdownMutation.data;
  const isLoading = breakdownMutation.isPending;

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="bg-card border-border px-2">
        <DrawerHeader className="text-left px-4">
          <DrawerTitle className="text-xl flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Micro-Steps
          </DrawerTitle>
          <DrawerDescription>
            {isLoading ? "AI is breaking this down..." : data?.taskTitle}
          </DrawerDescription>
        </DrawerHeader>

        <div className="p-4 overflow-y-auto max-h-[50vh]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Making it bite-sized...</p>
            </div>
          ) : data ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-chart-2 bg-chart-2/10 w-fit px-3 py-1 rounded-full border border-chart-2/20 mb-6">
                <Clock className="w-4 h-4" />
                <span>Est. {data.totalEstimatedMinutes} mins total</span>
              </div>

              <div className="space-y-3">
                {data.steps.map((step) => (
                  <div 
                    key={step.id} 
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                      checkedSteps[step.id] ? 'bg-secondary/50 border-border opacity-60' : 'bg-background border-border shadow-sm'
                    }`}
                  >
                    <Checkbox 
                      id={step.id} 
                      className="mt-0.5 w-5 h-5 rounded-md border-primary/50 data-[state=checked]:bg-primary"
                      checked={!!checkedSteps[step.id]}
                      onCheckedChange={(c) => setCheckedSteps(prev => ({ ...prev, [step.id]: !!c }))}
                    />
                    <div className="grid gap-1 flex-1">
                      <label 
                        htmlFor={step.id} 
                        className={`text-sm font-medium leading-tight cursor-pointer ${checkedSteps[step.id] ? 'line-through' : ''}`}
                      >
                        {step.label}
                      </label>
                      <span className="text-xs text-muted-foreground">{step.estimatedMinutes} min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-destructive">Failed to load breakdown.</div>
          )}
        </div>

        <DrawerFooter className="px-4 pb-8">
          <Button 
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-base"
            disabled={isLoading}
          >
            <Play className="w-4 h-4 mr-2" /> Start 25m Focus Timer
          </Button>
          <Button variant="ghost" onClick={onClose} className="h-12 rounded-xl text-muted-foreground">
            Close
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
