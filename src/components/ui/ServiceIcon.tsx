import {
  Activity,
  CircleDot,
  ClipboardCheck,
  Crosshair,
  Disc,
  Droplet,
  Filter,
  Scale,
  Warehouse,
  Wrench,
} from "lucide-react";
import type { ServiceIconName } from "@/types/content";

interface ServiceIconProps {
  name: ServiceIconName;
  className?: string;
}

export function ServiceIcon({ name, className = "h-5 w-5" }: ServiceIconProps) {
  const props = {
    className,
    strokeWidth: 1.75,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "oil":
      return <Droplet {...props} />;
    case "filter":
      return <Filter {...props} />;
    case "brake":
      return <Disc {...props} />;
    case "diagnostic":
      return <Activity {...props} />;
    case "tire":
      return <CircleDot {...props} />;
    case "storage":
      return <Warehouse {...props} />;
    case "balance":
      return <Scale {...props} />;
    case "alignment":
      return <Crosshair {...props} />;
    case "inspection":
      return <ClipboardCheck {...props} />;
    case "wrench":
    default:
      return <Wrench {...props} />;
  }
}
