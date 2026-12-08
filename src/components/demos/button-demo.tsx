import { Plus } from "lucide-react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { useFakeAction } from "@/components/demos/use-fake-action";

const VARIANTS: { variant: ButtonVariant; label: string }[] = [
  { variant: "primary", label: "Primary" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
  { variant: "link", label: "Link" },
  { variant: "success", label: "Success" },
  { variant: "warning", label: "Warning" },
  { variant: "info", label: "Info" },
  { variant: "destructive", label: "Destructive" },
];

export default function ButtonDemo() {
  const [state, run] = useFakeAction(1600, 0);

  return (
    <div className="flex w-full max-w-[34rem] flex-col items-center justify-center gap-10">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {VARIANTS.map(({ variant, label }) => (
          <Button key={variant} variant={variant}>
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button variant="secondary" size="sm">Small</Button>
        <Button variant="secondary">Medium</Button>
        <Button variant="secondary" size="lg">Large</Button>
        <Button variant="secondary" size="icon" aria-label="Add item">
          <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button loading={state === "loading"} onClick={() => run()}>
          Save changes
        </Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
      </div>
    </div>
  );
}
