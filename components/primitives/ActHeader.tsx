import { Reveal } from "@/components/primitives/Reveal";

interface ActHeaderProps {
  actNumber?: string;
  label?: string;
  coordinates?: string;
  headlineRegular: string;
  headlineItalic: string;
  headlineSuffix?: string;
  sub?: string;
  className?: string;
}

export function ActHeader({
  headlineRegular,
  headlineItalic,
  headlineSuffix = "",
  sub,
  className = "",
}: ActHeaderProps) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <Reveal as="h2" mode="lines" className="display-xl text-ink">
        {headlineRegular}
        <em>{headlineItalic}</em>
        {headlineSuffix}
      </Reveal>
      {sub && (
        <Reveal as="p" delay={0.12} className="body-editorial">
          {sub}
        </Reveal>
      )}
    </div>
  );
}
