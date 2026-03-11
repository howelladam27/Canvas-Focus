import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/hooks/use-settings";
import { Settings2, Link as LinkIcon, KeyRound } from "lucide-react";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  forceOpen?: boolean;
}

export function SettingsDialog({ open, onOpenChange, forceOpen }: SettingsDialogProps) {
  const { settings, setSettings } = useSettings();
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    if (settings) {
      setUrl(settings.baseUrl);
      setToken(settings.token);
    }
  }, [settings, open]);

  const handleSave = () => {
    if (!url || !token) return;
    setSettings({ baseUrl: url, token });
    if (!forceOpen) {
      onOpenChange(false);
    }
  };

  const isFormValid = url.trim().length > 0 && token.trim().length > 0;

  return (
    <Dialog open={open || forceOpen} onOpenChange={forceOpen ? () => {} : onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary" />
            Canvas Configuration
          </DialogTitle>
          <DialogDescription>
            Enter your Canvas institution URL and a generated API token. We connect directly from your browser.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="url" className="text-foreground font-semibold">Canvas URL</Label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="url"
                placeholder="https://canvas.instructure.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-9 bg-background/50 focus:bg-background transition-colors"
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Include the full protocol, e.g. https://...</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="token" className="text-foreground font-semibold">API Token</Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="token"
                type="password"
                placeholder="7~abC123..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="pl-9 bg-background/50 focus:bg-background transition-colors"
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Found in Canvas Profile {"->"} Settings {"->"} New Access Token</p>
          </div>
        </div>
        <DialogFooter>
          <Button 
            onClick={handleSave} 
            disabled={!isFormValid}
            className="w-full sm:w-auto font-semibold shadow-md shadow-primary/10"
          >
            Save Configuration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
