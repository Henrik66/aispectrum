import type { Metadata } from "next";
import Link from "next/link";
import ResultView from "@/components/ResultView";
import { parseScore, quadrantFor } from "@/lib/scoring";
import { BASE_PATH, SITE_NAME } from "@/lib/site";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { x, y } = await searchParams;
  const score = parseScore(x, y);
  if (!score) return { title: "Result", robots: { index: false } };
  const q = quadrantFor(score);
  const image = `${BASE_PATH}/api/og?x=${score.x}&y=${score.y}`;
  return {
    title: q.name,
    description: q.summary,
    robots: { index: false },
    openGraph: {
      title: `${q.name} | ${SITE_NAME}`,
      description: q.summary,
      images: [{ url: image, width: 1200, height: 630, alt: `${q.name} on the ${SITE_NAME} compass` }],
    },
    twitter: { card: "summary_large_image", title: `${q.name} | ${SITE_NAME}`, images: [image] },
  };
}

export default async function ResultPage({ searchParams }: Props) {
  const { x, y } = await searchParams;
  const score = parseScore(x, y);
  if (!score) {
    return (
      <div className="wrap prose">
        <h1>No result here</h1>
        <p>This link is missing its result. Take the test to get your own.</p>
        <p>
          <Link href="/quiz" className="btn btn-solid">
            Take the test
          </Link>
        </p>
      </div>
    );
  }
  return <ResultView score={score} />;
}
