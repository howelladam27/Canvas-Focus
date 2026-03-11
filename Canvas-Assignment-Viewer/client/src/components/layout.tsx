import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Settings, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsDialog } from "./settings-dialog";
import { useSettings } from "@/hooks/use-settings";

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings, isLoaded } = useSettings();

  // Force open settings if not configured
  const needsSettings = isLoaded && !settings;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative">
      {/* Decorative background element */}
      <div className="absolute top-0 inset-x-0 h-[30vh] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />

      <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-lg shadow-primary/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-none tracking-tight">Canvas Focus</h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-0.5">Assignment Viewer</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="text-muted-foreground hover:text-foreground"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSettingsOpen(true)}
              className="bg-background/50 border-border"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <SettingsDialog 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen} 
        forceOpen={needsSettings} 
      />
    </div>
  );
}
