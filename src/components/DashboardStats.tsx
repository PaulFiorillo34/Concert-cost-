"use client";

import type { Concert } from "@/types/concert";
import {
  bestValueConcert,
  costPerHour,
  formatCurrency,
  formatNumber,
  highestFunConcert,
  mostExpensiveConcert,
  totalCost,
} from "@/lib/concert-calculations";
import { motion, useReducedMotion } from "motion/react";
import {
  Calendar,
  DollarSign,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

function StatCard({
  title,
  value,
  desc,
  icon: Icon,
  index,
}: {
  title: string;
  value: string;
  desc?: string;
  icon: LucideIcon;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="app-card card min-h-[7.5rem]"
    >
      <div className="card-body gap-1 p-4">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary/10 p-2">
            <Icon className="h-4 w-4 text-primary" aria-hidden />
          </div>
          <p className="text-muted font-medium uppercase tracking-wide">
            {title}
          </p>
        </div>
        <p className="text-lg font-semibold leading-tight sm:text-xl">{value}</p>
        {desc && <p className="text-muted text-xs">{desc}</p>}
      </div>
    </motion.div>
  );
}

export function DashboardStats({ concerts }: { concerts: Concert[] }) {
  const count = concerts.length;
  const totalSpent = concerts.reduce((sum, c) => sum + totalCost(c), 0);
  const avgCost = count ? totalSpent / count : 0;
  const avgFun = count
    ? concerts.reduce((s, c) => s + Number(c.fun_rating), 0) / count
    : 0;

  const perHourValues = concerts
    .map((c) => costPerHour(c))
    .filter((v): v is number => v !== null);
  const avgCostPerHour = perHourValues.length
    ? perHourValues.reduce((a, b) => a + b, 0) / perHourValues.length
    : 0;

  const best = bestValueConcert(concerts);
  const expensive = mostExpensiveConcert(concerts);
  const mostFun = highestFunConcert(concerts);

  const stats = [
    { title: "Total concerts", value: String(count), icon: Calendar },
    {
      title: "Total amount spent",
      value: formatCurrency(totalSpent),
      icon: Wallet,
    },
    {
      title: "Average cost per concert",
      value: formatCurrency(avgCost),
      icon: DollarSign,
    },
    {
      title: "Average fun rating",
      value: count ? formatNumber(avgFun, 1) : "—",
      desc: "Out of 10",
      icon: Star,
    },
    {
      title: "Average cost per hour",
      value: perHourValues.length ? formatCurrency(avgCostPerHour) : "—",
      icon: TrendingUp,
    },
    {
      title: "Best value concert",
      value: best ? best.concert_name : "—",
      desc: best ? "Highest fun for your money" : undefined,
      icon: Sparkles,
    },
    {
      title: "Most expensive concert",
      value: expensive ? expensive.concert_name : "—",
      desc: expensive ? formatCurrency(totalCost(expensive)) : undefined,
      icon: Ticket,
    },
    {
      title: "Highest fun rating",
      value: mostFun ? mostFun.concert_name : "—",
      desc: mostFun ? `${mostFun.fun_rating}/10` : undefined,
      icon: Star,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <StatCard key={stat.title} {...stat} index={i} />
      ))}
    </div>
  );
}
