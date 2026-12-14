import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[120px] w-full rounded-xl border border-[#D9D2C7] bg-white px-4 py-3 text-base leading-relaxed text-[#1D2643] shadow-sm placeholder:text-[#8992A3] focus-visible:border-[#43557E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43557E]/15 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
