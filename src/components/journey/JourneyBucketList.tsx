"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { BucketListItem } from "@/types/journey";

export function JourneyBucketList({ items }: { items: BucketListItem[] }) {
  const router = useRouter();

  async function toggleComplete(item: BucketListItem) {
    const supabase = createClient();
    const { error } = await supabase
      .from("bucket_list_locations")
      .update({ is_completed: !item.is_completed })
      .eq("id", item.id);
    if (error) toast.error(error.message);
    else router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Remove this bucket item?")) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("bucket_list_locations")
      .delete()
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Removed");
      router.refresh();
    }
  }

  if (!items.length) {
    return (
      <div className="app-card card">
        <div className="card-body py-12 text-center">
          <p className="text-base-content/70">No bucket list items yet.</p>
          <Link href="/journey/bucket/add" className="btn btn-primary btn-sm mt-4">
            Add dream venue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="journey-glass p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-base-content/70">
                {item.city}, {item.state} · {item.item_type.replace("_", " ")}
              </p>
              {item.target_date && (
                <p className="text-muted text-xs">Target: {item.target_date}</p>
              )}
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-square"
                onClick={() => toggleComplete(item)}
                title={item.is_completed ? "Mark incomplete" : "Mark completed"}
              >
                <Check
                  className={`h-4 w-4 ${item.is_completed ? "text-success" : ""}`}
                />
              </button>
              <Link
                href={`/journey/bucket/${item.id}/edit`}
                className="btn btn-ghost btn-sm btn-square"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-square text-error"
                onClick={() => remove(item.id)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
