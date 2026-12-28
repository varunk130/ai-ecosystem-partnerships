/** Three ways through the same product, depending on what you care about. */
export interface TourStep {
  href: string;
  title: string;
  notice: string;
}
export interface Tour {
  id: string;
  name: string;
  question: string;
  steps: TourStep[];
}

export const TOURS: Tour[] = [
  {
    id: 'product', name: 'Product', question: 'What did you build, what did you reject, and how do you know it works?',
    steps: [
      { href: '#/how', title: 'The decisions', notice: 'Start with what I chose, what I rejected and what broke in my first version.' },
      { href: '#/room/dovemarsh', title: 'The problem, live', notice: 'Start the agents. Then switch the message check off, start again and watch what our agent gives away.' },
      { href: '#/safety', title: 'The test', notice: 'The same 100 negotiations under three designs. Then write your own message and try to get it through.' },
      { href: '#/approvals', title: 'Where people decide', notice: 'Start every deal at once. Only the ones that need a person land here.' },
      { href: '#/results', title: 'What to measure', notice: 'The outcomes, and the launch gates I would hold a real pilot to.' },
    ],
  },
  {
    id: 'market', name: 'Go-to-market', question: 'Which deals need a partner, which partner, and what does it cost?',
    steps: [
      { href: '#/briefs', title: 'The pipeline', notice: 'Six open deals. Each one is stuck on something a partner can fix.' },
      { href: '#/briefs/bramblemoor', title: 'One deal brief', notice: 'The blocker, the ranked partners and the reasons behind each score.' },
      { href: '#/agents', title: 'The agents at work', notice: 'Run a plan. Six of our agents and two partner agents research, rank, ask and write it up.' },
      { href: '#/skills/cloud-marketplace-gtm', title: 'A skill you can take', notice: 'The method the agent follows, plus a finished example.' },
      { href: '#/results', title: 'Revenue and payout', notice: 'What closed, what we owe partners and who gets credit.' },
    ],
  },
  {
    id: 'partnerships', name: 'Partnerships', question: 'How do you protect both sides and still get to a deal?',
    steps: [
      { href: '#/room/harborwend', title: 'Two partners, one deal', notice: 'One registered it first. The other is a better match. You decide.' },
      { href: '#/room/orchardfell', title: 'No overlap', notice: 'Start the agents. They stop and ask for a person when the limits do not meet.' },
      { href: '#/room/quarrywend', title: 'Terms change late', notice: 'Approve for both sides. Then the partner sends a longer contract.' },
      { href: '#/skills/negotiation-prep', title: 'The method', notice: 'How to prepare a negotiation like these, with a finished example.' },
      { href: '#/results', title: 'Credit and payout', notice: 'Who gets paid, how much, and why.' },
    ],
  },
];
