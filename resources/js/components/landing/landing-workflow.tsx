import { Workflow } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import WorkflowStep from '@/components/landing/workflow-step';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingWorkflow() {
    const { strings } = useLandingLanguage();

    return (
        <section className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto w-full max-w-3xl px-4 text-center sm:px-6">
                <div className="flex justify-center">
                    <SectionEyebrow icon={Workflow}>
                        {strings.workflow.eyebrow}
                    </SectionEyebrow>
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    {strings.workflow.title}
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                    {strings.workflow.description}
                </p>

                <div className="mt-10 text-left">
                    {strings.workflow.steps.map((step, index) => (
                        <WorkflowStep
                            key={step.title}
                            index={index + 1}
                            title={step.title}
                            description={step.description}
                            isLast={index === strings.workflow.steps.length - 1}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
