import { config, type IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn } from "@/lib/utils";

config.autoAddCss = false;

export function FaIcon({
  icon,
  className,
  spin = false,
}: {
  icon: IconDefinition;
  className?: string;
  spin?: boolean;
}) {
  return (
    <FontAwesomeIcon
      icon={icon}
      spin={spin}
      aria-hidden="true"
      className={cn("shrink-0", className)}
    />
  );
}
