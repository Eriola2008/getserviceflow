import AuthLayoutTemplate from '@/layouts/auth/auth-simple-layout';
import { AppLanguageProvider, useAppLanguage } from '@/lib/app-i18n';

function TranslatedAuthLayoutTemplate({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    const { strings } = useAppLanguage();
    const text = strings.authLayoutText;

    return (
        <AuthLayoutTemplate
            title={text[title] ?? title}
            description={text[description] ?? description}
        >
            {children}
        </AuthLayoutTemplate>
    );
}

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <AppLanguageProvider>
            <TranslatedAuthLayoutTemplate
                title={title}
                description={description}
            >
                {children}
            </TranslatedAuthLayoutTemplate>
        </AppLanguageProvider>
    );
}
