import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { useUIStore } from "../../store/ui.store";
import { Check, Zap } from "lucide-react";

export default function UpgradeModal() {
  const { activeModal, closeModal } = useUIStore();
  const isOpen = activeModal === "upgrade";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4 w-fit">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">Upgrade to Premium</DialogTitle>
          <DialogDescription className="text-center">
            Unlock advanced AI analysis, valuation tools, and unlimited portfolio tracking.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="grid gap-3">
            {[
              "Unlimited AI Analysis",
              "Advanced Valuation Models",
              "ROI Simulator",
              "Priority Support",
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>
        <DialogFooter className="sm:justify-center">
          <Button className="w-full sm:w-auto" onClick={closeModal}>
            Upgrade for $49/mo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
