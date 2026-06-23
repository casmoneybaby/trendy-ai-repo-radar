"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 border px-4 font-mono text-xs font-bold uppercase tracking-normal transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "border-cyan-300 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(55,245,255,.18)] hover:-translate-y-0.5 hover:bg-cyan-300/20",
        secondary: "border-slate-700 bg-slate-950/50 text-slate-200 hover:border-cyan-300/70 hover:text-cyan-100",
        hot: "border-pink-400 bg-pink-500/10 text-pink-100 shadow-[0_0_24px_rgba(255,61,242,.16)] hover:-translate-y-0.5",
      },
    },
    defaultVariants: { variant: "secondary" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}

