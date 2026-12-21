import type { Metadata } from "next";
import { REPO_URL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

const UPDATED = "December 21, 2026";

export default function Privacy() {
  return (
    <div className="wrap">
      <article className="prose">
        <h1>Privacy policy</h1>
        <p>Last updated {UPDATED}.</p>

        <h2>The short version</h2>
        <p>
          {SITE_NAME} does not have accounts, does not set cookies, does not run analytics or ads, and does not sell or
          share data. Your answers are scored in your browser. The only thing the site keeps is an anonymous tally of
          where results land on the map.
        </p>

        <h2>What happens to your answers</h2>
        <ul>
          <li>Your answers are scored in your browser and turned into two numbers, which go into the result link.</li>
          <li>
            When you finish, your answers are sent once to our server, which works out which of 400 squares on the map
            your result falls in and adds one to that square. The answers themselves are then discarded.
          </li>
          <li>
            The tally holds only those 400 counts and a running total. It holds no answers, IP addresses, device
            details or dates, so no entry can be traced back to you.
          </li>
          <li>
            While you take the test, your progress is kept in your browser&apos;s session storage so a refresh does not
            lose it. It is deleted when you finish or close the tab, and never leaves your device.
          </li>
        </ul>

        <h2>Abuse protection</h2>
        <p>
          To stop people from flooding the map, the server limits how often one connection can submit. It does this by
          combining your IP address with a secret value and hashing it, which gives an id that cannot be turned back
          into your IP. That id is kept for up to one hour and then deleted automatically. Your IP address itself is
          never stored by {SITE_NAME}.
        </p>

        <h2>Result links and share images</h2>
        <p>
          A result link contains only your two scores. Anyone you send it to can see that result, but nothing in it
          identifies you. Share images are made from those same two numbers.
        </p>

        <h2>Services we rely on</h2>
        <ul>
          <li>
            Vercel hosts the site. Like any web host, it processes request details such as IP addresses to deliver pages
            and keep the service secure, and may keep short-lived logs under its own privacy policy.
          </li>
          <li>Upstash stores the anonymous tally and the temporary rate-limit ids described above.</li>
        </ul>
        <p>Fonts are served from this site. No third-party scripts, trackers or embeds are loaded.</p>

        <h2>Your rights</h2>
        <p>
          Because we keep no personal data, there is nothing we can look up, export or delete for you. The anonymous
          tally cannot be linked to any person. If you are in the EU, UK or California, the same applies under GDPR, UK
          GDPR and CCPA.
        </p>

        <h2>Children</h2>
        <p>The site is meant for a general audience and does not knowingly collect personal data from anyone.</p>

        <h2>Changes and contact</h2>
        <p>
          If this policy changes, the date at the top will change with it. Questions can be raised as an issue on the{" "}
          <a href={`${REPO_URL}/issues`} className="text-link">
            project&apos;s GitHub page
          </a>
          , where the code for the site is also public.
        </p>
      </article>
    </div>
  );
}
