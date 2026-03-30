import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contactez-nous pour organiser votre événement.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Contact</h1>
      <p className="mt-4 text-muted-foreground">
        Vous avez un projet événementiel ? Parlez-nous en.
      </p>
      <div className="mt-10">
        <ContactForm />
      </div>
    </div>
  );
}
