"use client";
import { ReactNode } from "react";
import { motion } from "motion/react";

interface PageWrapperProps {
  children: ReactNode;
  pageKey: string;
}

export function PageWrapper({ children, pageKey }: PageWrapperProps) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 0.15,
        ease: "linear",
      }}
    >
      {children}
    </motion.div>
  );
}
