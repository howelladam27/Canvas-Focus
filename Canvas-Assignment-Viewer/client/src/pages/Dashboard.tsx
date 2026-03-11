import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { useSettings } from "@/hooks/use-settings";
import { useCanvasCourses, useCanvasAssignments, refreshCanvasData } from "@/hooks/use-canvas";
import { AssignmentCard } from "@/components/assignment-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, CheckCircle2, Loader2, BookX, RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export function Dashboard() {
  const { settings } = useSettings();
  const { data: courses, isLoading: loadingCourses, error: courseError } = useCanvasCourses(settings);
  const { data: assignments, isLoading: loadingAssignments } = useCanvasAssignments(settings, courses);

  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("missing");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    refreshCanvasData();
    // Give time for the queries to start refetching
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const filteredMissing = useMemo(() => {
    if (!assignments?.missing) return [];
    if (selectedCourseId === "all") return assignments.missing;
    return assignments.missing.filter(a => a.course_id.toString() === selectedCourseId);
  }, [assignments, selectedCourseId]);

  const filteredUpcoming = useMemo(() => {
    if (!assignments?.upcoming) return [];
    if (selectedCourseId === "all") return assignments.upcoming;
    return assignments.upcoming.filter(a => a.course_id.toString() === selectedCourseId);
  }, [assignments, selectedCourseId]);

  if (!settings) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
          <BookX className="w-16 h-16 text-muted" />
          <h2 className="text-2xl font-display font-bold">Welcome to Canvas Focus</h2>
          <p className="text-muted-foreground max-w-md">Please configure your Canvas URL and API token to get started.</p>
        </div>
      </Layout>
    );
  }

  if (courseError) {
    return (
      <Layout>
        <Alert variant="destructive" className="max-w-2xl mx-auto mt-8">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>
            Failed to connect to Canvas. Please check your URL and Token settings.
            <br/>
            Error details: {(courseError as Error).message}
          </AlertDescription>
        </Alert>
      </Layout>
    );
  }

  const isLoading = loadingCourses || loadingAssignments;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header Controls */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center bg-card p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <TabsList className="grid w-full grid-cols-2 p-1 bg-secondary rounded-xl">
              <TabsTrigger 
                value="missing" 
                className="rounded-lg data-[state=active]:bg-background data-[state=active]:text-destructive data-[state=active]:shadow-sm transition-all"
              >
                Missing
                {!isLoading && (
                  <span className="ml-2 bg-destructive/10 text-destructive text-xs py-0.5 px-2 rounded-full font-bold">
                    {filteredMissing.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger 
                value="upcoming"
                className="rounded-lg data-[state=active]:bg-background data-[state=active]:text-[hsl(var(--success))] data-[state=active]:shadow-sm transition-all"
              >
                Upcoming
                {!isLoading && (
                  <span className="ml-2 bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] text-xs py-0.5 px-2 rounded-full font-bold">
                    {filteredUpcoming.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            </Tabs>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              size="sm"
              variant="outline"
              className="gap-2"
              data-testid="button-refresh"
            >
              <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <div className="w-full md:w-64">
            <Select value={selectedCourseId} onValueChange={setSelectedCourseId} disabled={isLoading}>
              <SelectTrigger className="w-full bg-background border-border rounded-xl">
                <SelectValue placeholder="Filter by course..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="font-semibold">All Courses</SelectItem>
                {courses?.map(course => (
                  <SelectItem key={course.id} value={course.id.toString()}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-card/50 rounded-3xl border border-dashed border-border">
              <div className="bg-background p-4 rounded-full shadow-inner mb-6">
                <Loader2 className="w-12 h-12 text-muted-foreground animate-spin" />
              </div>
              <h3 className="text-xl font-display font-bold text-foreground mb-2">
                {loadingCourses ? 'Loading courses...' : 'Loading assignments...'}
              </h3>
              {!loadingCourses && courses && (
                <div className="space-y-3 w-full max-w-sm">
                  <p className="text-muted-foreground">
                    Processing assignments from <span className="font-semibold text-foreground">{courses.length} {courses.length === 1 ? 'course' : 'courses'}</span>
                  </p>
                  <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300 animate-pulse"
                      style={{ width: '100%' }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">This may take a moment depending on the number of assignments...</p>
                </div>
              )}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "missing" && (
                <motion.div
                  key="missing"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  {filteredMissing.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredMissing.map((assignment, idx) => (
                        <AssignmentCard 
                          key={assignment.id} 
                          assignment={assignment} 
                          course={courses?.find(c => c.id === assignment.course_id)}
                          type="missing"
                          index={idx}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState 
                      icon={<CheckCircle2 className="w-16 h-16 text-[hsl(var(--success))]/50" />}
                      title="You're all caught up!"
                      description="No missing assignments from the last 14 days."
                    />
                  )}
                </motion.div>
              )}

              {activeTab === "upcoming" && (
                <motion.div
                  key="upcoming"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  {filteredUpcoming.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredUpcoming.map((assignment, idx) => (
                        <AssignmentCard 
                          key={assignment.id} 
                          assignment={assignment} 
                          course={courses?.find(c => c.id === assignment.course_id)}
                          type="upcoming"
                          index={idx}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState 
                      icon={<CheckCircle2 className="w-16 h-16 text-muted-foreground/30" />}
                      title="Clear Horizon"
                      description="No assignments due in the next 7 days."
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </Layout>
  );
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-card/50 rounded-3xl border border-dashed border-border">
      <div className="bg-background p-4 rounded-full shadow-inner mb-6">
        {icon}
      </div>
      <h3 className="text-2xl font-display font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm">{description}</p>
    </div>
  );
}
