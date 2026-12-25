export default function WorkflowStep({
    index,
    title,
    description,
    isLast = false,
}: {
    index: number;
    title: string;
    description: string;
    isLast?: boolean;
}) {
    return (
        <div className="relative flex gap-4 pb-10 last:pb-0">
            {!isLast && (
                <span
                    className="absolute top-10 left-5 h-[calc(100%-1.5rem)] w-px bg-border"
                    aria-hidden="true"
                />
            )}

            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {index}
            </span>

            <div className="pt-1">
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
        </div>
    );
}
