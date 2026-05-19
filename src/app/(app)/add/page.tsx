import { AddConcertForm } from "@/components/AddConcertForm";
import { PageHeader } from "@/components/PageHeader";

export default function AddConcertPage() {
  return (
    <div className="page-sections">
      <PageHeader
        title="Add Concert"
        description="Log a show you went to and what it cost. You can always add more later."
      />
      <AddConcertForm />
    </div>
  );
}
