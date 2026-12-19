import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { About, Education } from "@/components/about";
import { Work } from "@/components/work";
import { Skills } from "@/components/skills";
import { Contact, SiteFooter } from "@/components/contact";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 outline-none"
      >
        <Hero />
        <About />
        <Education />
        <Work />
        <Skills />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
