import { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { CocktailDetail } from "./CocktailDetail";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, " ")} - MixMate`,
  };
}

export default async function CocktailDetailPage({ params }: Props) {
  const { slug } = await params;
  return (
    <>
      <Navbar />
      <CocktailDetail slug={slug} />
    </>
  );
}
