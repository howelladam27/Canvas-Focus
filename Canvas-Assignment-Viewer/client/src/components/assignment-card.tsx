import { format, formatDistanceToNow, isPast } from "date-fns";
import { CalendarIcon, ExternalLink, AlertCircle, Clock } from "lucide-react";
import { CanvasAssignment, CanvasCourse } from "@/lib/canvas-types";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/hooks/use-settings";

interface AssignmentCardProps {
  assignment: CanvasAssignment;
  course?: CanvasCourse;
  type: 'missing' | 'upcoming';
  index: number;
}

export function AssignmentCard({ assignment, course, type, index }: AssignmentCardProps) {
  const { settings } = useSettings();
  const isMissing = type === 'missing';
  
  const dueDate = assignment.due_at ? new Date(assignment.due_at) : null;
  const isOverdue = dueDate ? isPast(dueDate) : false;

  // Build direct Canvas link
  const canvasLink = settings 
    ? `${settings.baseUrl}/courses/${assignment.course_id}/assignments/${assignment.id}`
    : '#';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`p-5 flex flex-col justify-between group canvas-card ${isMissing ? 'canvas-card-missing' : 'canvas-card-upcoming'}`}
    >
      <div>
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className="font-bold text-lg leading-tight line-clamp-2 text-foreground group-hover:text-primary transition-colors">
            {assignment.name}
          </h3>
          <Badge 
            variant="outline" 
            className={`shrink-0 border bg-background/50 shadow-sm ${
              isMissing 
                ? 'text-destructive border-destructive/20 bg-destructive/5' 
                : 'text-[hsl(var(--success))] border-[hsl(var(--success))]/20 bg-[hsl(var(--success))]/5'
            }`}
          >
            {assignment.points_possible || 0} pts
          </Badge>
        </div>

        <p className="text-sm font-medium text-muted-foreground mb-4 line-clamp-1">
          {course?.name || `Course ${assignment.course_id}`}
        </p>
      </div>

      <div className="mt-auto space-y-3 pt-4 border-t border-border/50">
        {dueDate && (
          <div className="flex items-center gap-2 text-sm text-foreground/80 font-medium">
            {isMissing ? (
              <AlertCircle className="w-4 h-4 text-destructive" />
            ) : (
              <Clock className="w-4 h-4 text-[hsl(var(--success))]" />
            )}
            <span>
              {isOverdue ? 'Was due ' : 'Due '} 
              {formatDistanceToNow(dueDate, { addSuffix: true })}
            </span>
            <span className="text-muted-foreground ml-auto text-xs hidden sm:inline-block">
              {format(dueDate, "MMM d, h:mm a")}
            </span>
          </div>
        )}

        <a 
          href={canvasLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold text-sm transition-all duration-200"
        >
          Open in Canvas
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </motion.div>
  );
}
