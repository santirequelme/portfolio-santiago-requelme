import type { Metadata } from "next"
import Link from "next/link"
import { Frame } from "../_components/frame"

export const metadata: Metadata = {
  title: "Overbooked: design decisions",
  description: "Six decisions behind Overbooked, a concept for supervising an agent that acts on real people's behalf.",
  alternates: { canonical: "/overbooked/decisions" },
}

const DECISIONS = [
  {
    title: "Nothing reaches a guest until the end",
    body: [
      "Approving a move holds a room. It does not message anyone. All six messages go out together, with one last button.",
      "That single choice is what makes undo honest. A room can be released, but a message to a tired traveller can't be unsent, so the app says so before that step and only there.",
    ],
  },
  {
    title: "Routine moves are quick, delicate ones are not",
    body: [
      "If every move asks for the same click, people stop reading and approve everything. Routine moves can go in one batch. Children, access needs, anniversaries, Gold members or a high cost turn the key amber, and you have to open the move to approve it.",
      "The person sets where that line is, or removes the shortcut entirely.",
    ],
  },
  {
    title: "Show the alternative, not a confidence score",
    body: [
      "“87% confident” doesn't help anyone decide. Each move lists its reasons and then the other options, with what each one would cost and who else would have to move. Those numbers come from solving the whole plan again, not from an estimate.",
    ],
  },
  {
    title: "The agent bends no rule on its own",
    body: ["When nothing fits, it stops and says so. Then it offers every single change that would work, with its price, and the person chooses which rule gives way."],
  },
  {
    title: "Failure is part of the design",
    body: ["At some point a hotel stops answering. The agent says which one, says that no guest was told anything, and shows the new plan. Rooms already held stay held."],
  },
  {
    title: "One board for the whole night",
    body: ["A plan is hard to judge as a list. Each guest is a key on a hotel's row, so when a rule changes you watch the keys travel and see at once what your decision did."],
  },
]

export default function DecisionsPage() {
  return (
    <Frame>
      <main id="main-content" className="ob-read">
        <h1>How do you trust an agent with someone&rsquo;s night?</h1>
        <p className="ob-lead">
          Overbooked is a concept I designed and built to explore one question: what does a person need to see before letting an agent act for them? A hotel has six guests too many. The agent
          finds them beds. You stay responsible.
        </p>
        <Link href="/overbooked" className="dsx-btn dsx-btn--md dsx-btn--primary">Open the app</Link>
        <section id="video" className="ob-video">
          <h2>See it in 40 seconds</h2>
          <p>No time to try it? This is the real app: a plan, a hotel that stops answering, and a person who decides. It has no sound.</p>
          <video
            src="/videos/overbooked-demo.mp4"
            poster="/images/overbooked-demo-poster.webp"
            width={1080}
            height={1350}
            controls
            playsInline
            preload="none"
            aria-label="Overbooked in 40 seconds, no sound"
          />
        </section>
        {DECISIONS.map((d) => (
          <section key={d.title}>
            <h2>{d.title}</h2>
            {d.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <section>
          <h2>Built with my own design system</h2>
          <p>
            Buttons, badges, switches, the dialog and both themes come from <Link href="/design-system" className="ob-inline">Aura</Link>. The key board, the moves and the rules panel are specific
            to this app and use Aura&rsquo;s tokens.
          </p>
          <p>
            Using it in a real flow exposed problems a showcase had hidden: some badge text was too faint, and the dialog lost its colours and let keyboard focus escape. I fixed those in Aura, not
            here, so every product built with it gets the fix.
          </p>
        </section>
        <section>
          <h2>What is real and what is not</h2>
          <p>
            The planning is real: a small engine written in TypeScript searches the possible plans, respects every rule and is covered by tests, including one against brute force. It runs in your
            browser and calls no AI model.
          </p>
          <p>The hotels, guests and prices are invented. The hotel that stops answering is scripted, so everyone gets to see that moment. The code was written with AI assistance.</p>
        </section>
        <section>
          <h2>What I would test next</h2>
          <p>
            This hasn&rsquo;t been tested with hotel staff yet. I would start with two questions: do people open the amber keys because they care, or only because they have to? And do they read the
            message before sending it?
          </p>
        </section>
      </main>
    </Frame>
  )
}
