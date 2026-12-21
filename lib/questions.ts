// Two axes:
//   x: valence. -1 = anti-AI, +1 = pro-AI.
//   y: control. -1 = bottom-up (people, markets, communities decide), +1 = top-down (governments, institutions decide).
// key: what "Strongly agree" pushes toward. +1 means agreeing moves the score up that axis, -1 means down.
// Questions alternate axes and directions so neighbors don't feel the same.

export type Axis = "x" | "y";

export type Question = {
  id: number;
  axis: Axis;
  key: 1 | -1;
  text: string;
};

const raw: Omit<Question, "id">[] = [
  { axis: "x", key: 1, text: "AI will make most people's lives better over the next 20 years." },
  { axis: "y", key: 1, text: "Governments should have to approve powerful AI models before they are released." },
  { axis: "x", key: -1, text: "Using AI to make art is disrespectful to human artists." },
  { axis: "y", key: -1, text: "Open-source AI should stay legal no matter how capable it gets." },
  { axis: "x", key: 1, text: "I would trust an AI's medical diagnosis if it were proven more accurate than human doctors." },
  { axis: "y", key: 1, text: "There should be an international treaty that limits how powerful AI systems can get." },
  { axis: "x", key: -1, text: "The world would be better off if modern AI had never been invented." },
  { axis: "y", key: -1, text: "If people don't like AI, they should stop using it rather than pass laws against it." },
  { axis: "x", key: 1, text: "AI tutors could give every kid a better education than most get today." },
  { axis: "y", key: 1, text: "My government should build and own its own advanced AI, like a national lab." },
  { axis: "x", key: -1, text: "Training AI on people's work without their permission is theft." },
  { axis: "y", key: -1, text: "AI regulation will mostly end up protecting big tech companies from competition." },
  { axis: "x", key: 1, text: "The jobs AI creates will outweigh the jobs it replaces." },
  { axis: "y", key: 1, text: "AI companies should be legally liable when their models cause serious harm." },
  { axis: "x", key: -1, text: "Talking to AI chatbots is making people lonelier." },
  { axis: "y", key: -1, text: "Workers and unions, not lawmakers, are the best defense against AI taking jobs." },
  { axis: "x", key: 1, text: "AI will speed up science enough to cure diseases that are incurable today." },
  { axis: "y", key: 1, text: "Governments should be able to ban AI from certain jobs, like teaching or therapy." },
  { axis: "x", key: -1, text: "I would rather read a worse article written by a person than a better one written by AI." },
  { axis: "y", key: -1, text: "Anyone should be able to run any AI model on their own computer without asking permission." },
  { axis: "x", key: 1, text: "Kids should be taught to use AI tools in school." },
  { axis: "y", key: 1, text: "Winning the AI race against rival countries should be a top government priority." },
  { axis: "x", key: -1, text: "AI is making students worse at thinking for themselves." },
  { axis: "y", key: -1, text: "Boycotting companies that use AI does more good than waiting for new laws." },
  { axis: "x", key: 1, text: "A company that replaces workers with AI to cut costs is making a reasonable decision." },
  { axis: "y", key: 1, text: "Creators should be paid, by law, whenever their work is used to train AI." },
  { axis: "x", key: -1, text: "The energy and water AI uses are not worth what it gives us." },
  { axis: "y", key: -1, text: "The market will sort out which uses of AI are good and which are bad." },
  { axis: "x", key: 1, text: "Eventually, humanity should hand most work over to machines." },
  { axis: "y", key: 1, text: "The most powerful AI should be controlled by a few trusted institutions, not available to everyone." },
];

export const QUESTIONS: Question[] = raw.map((q, i) => ({ ...q, id: i }));

export const ANSWERS = [
  { value: -2, label: "Strongly disagree" },
  { value: -1, label: "Disagree" },
  { value: 0, label: "Not sure" },
  { value: 1, label: "Agree" },
  { value: 2, label: "Strongly agree" },
] as const;
