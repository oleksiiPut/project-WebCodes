import Hero from "@/components/Hero/Hero";
import About from "@/components/About/About";
import OurAuthors from "@/components/OurAuthors/OurAuthors";
import Join from "@/components/Join/Join";
import Popular from "@/components/Popular/Popular";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Popular
        title="Популярні статті"
        desktopPerPage={3}
        tabletPerPage={4}
        mobilePerPage={4}
      />
      <OurAuthors />
      <Join />
    </>
  );
}
