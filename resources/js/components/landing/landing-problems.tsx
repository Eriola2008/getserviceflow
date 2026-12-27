import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

export default function LandingProblems() {
    const { strings } = useLandingLanguage();
    const copy = strings.problems;

    return (
        <section className="py-20 sm:py-24">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center">
                        <SectionEyebrow icon={AlertTriangle}>
                            {copy.eyebrow}
                        </SectionEyebrow>
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        {copy.title}
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {copy.description}
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
                    <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-7 backdrop-blur-sm">
                        <ul className="flex flex-col divide-y divide-destructive/10">
                            {copy.problems.map((item) => (
                                <li
                                    key={item.title}
                                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                                >
                                    <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
                                    <div>
                                        <h3 className="font-semibold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-3xl border border-success/20 bg-success/5 p-7 backdrop-blur-sm">
                        <h3 className="mb-2 text-sm font-semibold tracking-wide text-success uppercase">
                            {copy.solutionsTitle}
                        </h3>
                        <ul className="flex flex-col divide-y divide-success/10">
                            {copy.solutions.map((item) => (
                                <li
                                    key={item.title}
                                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                                >
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
                                    <div>
                                        <h3 className="font-semibold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
