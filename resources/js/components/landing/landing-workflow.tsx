import { Workflow } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import WorkflowStep from '@/components/landing/workflow-step';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingWorkflow() {
    const { strings } = useLandingLanguage();

    return (
        <section className="border-t bg-muted/30 py-20 sm:py-24">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-6">
                    <SectionEyebrow icon={Workflow}>
                        {strings.workflow.eyebrow}
                    </SectionEyebrow>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {strings.workflow.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {strings.workflow.description}
                    </p>

                    <div className="mt-10">
                        {strings.workflow.steps.map((step, index) => (
                            <WorkflowStep
                                key={step.title}
                                index={index + 1}
                                title={step.title}
                                description={step.description}
                                isLast={
                                    index === strings.workflow.steps.length - 1
                                }
                            />
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-6">
                    <div className="sticky top-24 overflow-hidden rounded-3xl shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12),0_24px_48px_-16px_rgba(15,23,42,0.18)]">
                        <img
                            src="/images/landing/organized-team-collaboration.jpg"
                            alt={strings.workflow.photoAlt}
                            width={1200}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
