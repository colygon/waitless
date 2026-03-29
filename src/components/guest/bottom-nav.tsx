"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, UtensilsCrossed, ClipboardList, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  tableId: string;
};

const tabs = [
  { label: "Chat", icon: MessageSquare, path: "" },
  { label: "Menu", icon: UtensilsCrossed, path: "/menu" },
  { label: "Order", icon: ClipboardList, path: "/order" },
  { label: "Pay", icon: CreditCard, path: "/pay" },
];

export function BottomNav({ tableId }: Props) {
  const pathname = usePathname();
  const basePath = `/t/${tableId}`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-around">
        {tabs.map((tab) => {
          const href = `${basePath}${tab.path}`;
          const isActive =
            tab.path === ""
              ? pathname === basePath
              : pathname.startsWith(href);

          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 text-xs",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
