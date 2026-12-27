import { ChevronDown, CircleHelp } from 'lucide-react';
import { useState } from 'react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useLandingLanguage } from '@/lib/landing-i18n';

function FaqItem({ question, answer }: { question: string; answer: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className="rounded-3xl border border-white/20 bg-card/70 shadow-lg shadow-black/5 backdrop-blur-xl dark:border-white/10"
        >
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 p-5 text-left">
                <span className="font-semibold text-foreground">
                    {question}
                </span>
                <ChevronDown
                    className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </CollapsibleTrigger>
            <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0">
                <p className="px-5 pb-5 text-sm text-muted-foreground">
                    {answer}
                </p>
            </CollapsibleContent>
        </Collapsible>
    );
}

export default function LandingFaq() {
    const { strings } = useLandingLanguage();

    return (
        <section id="faq" className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
                <div className="text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={CircleHelp}>
                            {strings.faq.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.faq.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.faq.description}
                    </p>
                </div>

                <div className="mt-10 flex flex-col gap-4">
                    {strings.faq.items.map((item) => (
                        <FaqItem
                            key={item.question}
                            question={item.question}
                            answer={item.answer}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
