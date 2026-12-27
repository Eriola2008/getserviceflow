import {
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MessageCircle,
} from 'lucide-react';
import SectionEyebrow from '@/components/landing/section-eyebrow';
import { useLandingLanguage } from '@/lib/landing-i18n';

const CONTACT_METHODS = [
    {
        label: 'romdoneeriola007@gmail.com',
        href: 'mailto:romdoneeriola007@gmail.com',
        icon: Mail,
    },
    {
        label: 'WhatsApp: +229 51 96 46 54',
        href: 'https://wa.me/22951964654',
        icon: MessageCircle,
    },
];

const SOCIAL_LINKS = [
    {
        label: 'Instagram',
        href: 'https://www.instagram.com/dine_eriola/',
        icon: Instagram,
    },
    {
        label: 'Facebook',
        href: 'https://www.facebook.com/profile.php?id=61590504548904',
        icon: Facebook,
    },
    {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/abiola-odjoulari-romdone-eriola-523b8a457',
        icon: Linkedin,
    },
];

/**
 * Public contact section (owner request, 2026-12-24): a dedicated, always-visible-without-login
 * section on the homepage, separate from the footer's compact version — both surfaces link to
 * the same addresses so a visitor finds them either way.
 */
export default function LandingContact() {
    const { strings } = useLandingLanguage();

    return (
        <section id="contact" className="border-t py-20 sm:py-24">
            <div className="mx-auto w-full max-w-2xl px-4 text-center sm:px-6">
                <div className="flex justify-center">
                    <SectionEyebrow icon={Mail}>
                        {strings.contact.eyebrow}
                    </SectionEyebrow>
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    {strings.contact.title}
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                    {strings.contact.description}
                </p>

                <div className="mt-8 flex flex-col items-center gap-3">
                    {CONTACT_METHODS.map((method) => {
                        const Icon = method.icon;

                        return (
                            <a
                                key={method.label}
                                href={method.href}
                                target={
                                    method.href.startsWith('http')
                                        ? '_blank'
                                        : undefined
                                }
                                rel={
                                    method.href.startsWith('http')
                                        ? 'noopener noreferrer'
                                        : undefined
                                }
                                className="flex items-center gap-2 text-base font-medium text-foreground transition-colors hover:text-primary"
                            >
                                <Icon className="size-5 shrink-0" />
                                {method.label}
                            </a>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-center gap-5">
                    {SOCIAL_LINKS.map((social) => {
                        const Icon = social.icon;

                        return (
                            <a
                                key={social.label}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={social.label}
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <Icon className="size-6" />
                            </a>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
