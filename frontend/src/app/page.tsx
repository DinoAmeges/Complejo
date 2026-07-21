import { Hero } from '@/components/landing/hero';
import { Services } from '@/components/landing/services';
import { WhyChooseUs } from '@/components/landing/why-choose-us';
import { Testimonials } from '@/components/landing/testimonials';
import { Stats } from '@/components/landing/stats';
import { FAQ } from '@/components/landing/faq';
import { Contact } from '@/components/landing/contact';

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <WhyChooseUs />
      <Stats />
      <Testimonials />
      <FAQ />
      <Contact />
    </>
  );
}
