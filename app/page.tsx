import Hero from "@/components/Hero";
import Sources from "@/components/Sources";

export const revalidate = 3600; // hero price refreshes hourly

export default function HomePage() {
  return (
    <>
      <Hero />
      <Sources />
    </>
  );
}
