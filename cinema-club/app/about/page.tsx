import { Banner } from '@/components/banner';

export default async function AboutPage() {
    return (
        <main className = "flex flex-col items-center">
            <Banner />

            <section className="max-w-3xl px-6 py-16 text-center -mt-[10vh] z-1">
                <p className="text-lg leading-relaxed text-bone-dim">
                    Cinema is, at its core, a conversation between the filmmaker and the audience,
                    between the past and the present, between each of us as we engage with the
                    stories that shape our understanding of the world. With that in mind, our
                    journey begins.
                </p>
            </section>
        </main>
    );
}