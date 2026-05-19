import type { Concert } from "@/types/concert";
import { COST_FIELDS } from "@/lib/constants";

export type CostBreakdown = {
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
};

export function getCostValues(concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"]>) {
  return {
    ticket_cost: Number(concert.ticket_cost),
    ticket_fees: Number(concert.ticket_fees),
    parking_cost: Number(concert.parking_cost),
    food_drink_cost: Number(concert.food_drink_cost),
    merchandise_cost: Number(concert.merchandise_cost),
    lodging_cost: Number(concert.lodging_cost),
    travel_cost: Number(concert.travel_cost),
    other_cost: Number(concert.other_cost),
  };
}

export function totalCostFromCosts(costs: CostBreakdown): number {
  return (
    costs.ticket_cost +
    costs.ticket_fees +
    costs.parking_cost +
    costs.food_drink_cost +
    costs.merchandise_cost +
    costs.lodging_cost +
    costs.travel_cost +
    costs.other_cost
  );
}

export function totalCost(concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"]>): number {
  return totalCostFromCosts(getCostValues(concert));
}

export function costPerHour(
  concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"] | "hours_at_event">,
): number | null {
  const hours = Number(concert.hours_at_event);
  if (!hours || hours <= 0) return null;
  return totalCost(concert) / hours;
}

export function funPerDollar(
  concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"] | "fun_rating">,
): number | null {
  const cost = totalCost(concert);
  if (!cost || cost <= 0) return null;
  return Number(concert.fun_rating) / cost;
}

export function funPointsPer100(
  concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"] | "fun_rating">,
): number | null {
  const ratio = funPerDollar(concert);
  if (ratio === null) return null;
  return ratio * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatNumber(amount: number, digits = 2): string {
  return amount.toFixed(digits);
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getMainCostCategories(
  concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"]>,
): { label: string; amount: number }[] {
  const costs = getCostValues(concert);
  return COST_FIELDS.map(({ key, label }) => ({
    label,
    amount: costs[key],
  }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function categoryTotals(concerts: Concert[]) {
  const totals: Record<string, number> = {};
  for (const { key, label } of COST_FIELDS) {
    totals[label] = concerts.reduce(
      (sum, c) => sum + Number(c[key as keyof CostBreakdown]),
      0,
    );
  }
  return Object.entries(totals)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));
}

export function concertLabel(concert: Concert): string {
  const name = concert.concert_name.trim();
  if (name.length <= 22) return name;
  return `${name.slice(0, 20)}…`;
}

export function bestValueConcert(concerts: Concert[]): Concert | null {
  if (!concerts.length) return null;
  return [...concerts].sort((a, b) => {
    const aVal = funPerDollar(a) ?? -1;
    const bVal = funPerDollar(b) ?? -1;
    if (bVal !== aVal) return bVal - aVal;
    return Number(b.fun_rating) - Number(a.fun_rating);
  })[0];
}

export function mostExpensiveConcert(concerts: Concert[]): Concert | null {
  if (!concerts.length) return null;
  return [...concerts].sort((a, b) => totalCost(b) - totalCost(a))[0];
}

export function highestFunConcert(concerts: Concert[]): Concert | null {
  if (!concerts.length) return null;
  return [...concerts].sort(
    (a, b) => Number(b.fun_rating) - Number(a.fun_rating),
  )[0];
}
