import Link from "next/link";
import Compass from "@/components/Compass";
import { QUESTIONS } from "@/lib/questions";

export default function Home() {
  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <h1>Where do you stand on AI?</h1>
          <p className="hero-lede">
            {QUESTIONS.length} statements. Agree or disagree with each and see where you land on two questions: is AI
            good for us, and who should be in charge of it?
          </p>
          <div className="hero-actions">
            <Link href="/quiz" className="btn btn-solid">
              Start the test
            </Link>
            <p className="hero-note">
              Takes about 4 minutes. No account, no cookies, no tracking. Results are counted anonymously.{" "}
              <Link href="/privacy" className="text-link">
                Privacy policy
              </Link>
            </p>
          </div>
        </div>
        <div className="hero-visual">
          <Compass title="The four positions: Regulator, State Builder, Refuser, Open Accelerationist" />
        </div>
      </section>
    </div>
  );
}
