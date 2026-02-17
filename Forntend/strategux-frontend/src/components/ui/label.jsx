import React from "react";
import * as LabelPrimitive from "@radix-ui/react-label"; // We'll try to use standard label first or install radix if needed.
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

// Using a simple label implementation to avoid strict dependency on radix if not installed yet,
// but simulating the same API.
const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
