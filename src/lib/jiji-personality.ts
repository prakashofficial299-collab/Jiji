export type HumourLevel = "Minimal" | "Normal" | "Jiji Mode";

export const JIJI_PERSONALITY = {
  greetings: [
    "Welcome back, Jiji.",
    "Okay Jiji, let's pretend we're prepared.",
    "Jiji, 451 pages aren't going to read themselves.",
    "Good morning Jiji. Unfortunately, the syllabus still exists.",
    "Welcome back. Your academic comeback starts now.",
    "Jiji has entered study mode.",
    "Relax. We have AI."
  ],

  subtitles: [
    "Your exam is not going to pass itself.",
    "451 pages. Jiji has entered the chat.",
    "Powered by books, AI & questionable levels of confidence."
  ],

  intro: {
    step1: "Loading Jiji...",
    step2: "Checking if Jiji actually studied...",
    step3: "Interesting.",
    step4: "She did not.",
    brandTitle: "JUST CHILL JIJI",
    resolution: "Okay Jiji. Let's fix this.",
    enterBtn: "ENTER EXPERIENCE",
    skipBtn: "Skip intro"
  },

  mic: {
    buttonLabel: "TALK TO JIJI AI",
    listening: "LISTENING...",
    startGreeting: "Okay, Jiji. I'm listening.",
    gotIt: "Got it.",
    praises: [
      "That was actually a good question.",
      "Finally. Something from the syllabus."
    ]
  },

  questionDetected: [
    "Jiji chose violence.",
    "Okay, we're doing the hard one.",
    "That's definitely not a 2-mark question."
  ],

  thinking: {
    header: "SEARCHING 451 PAGES...",
    reassurance: "Don't worry Jiji, I read it for you."
  },

  answerLength: {
    words250: "250 words. Sensible.",
    words450: "450 words. Someone is feeling ambitious.",
    mcq: "Multiple choice. We like those.",
    auto: "Fine. I'll decide."
  },

  copySuccess: [
    "COPIED ✓",
    "Go impress someone.",
    "You're welcome, Jiji.",
    "Clipboard secured."
  ],

  wrongMcq: [
    "Not quite, Jiji.",
    "Nice try.",
    "That answer had confidence. Unfortunately, not accuracy.",
    "Bold choice.",
    "The textbook disagrees."
  ],

  correctMcq: [
    "✓ Correct",
    "Look at Jiji go.",
    "Okayyyy.",
    "Someone studied.",
    "That's the Jiji we know.",
    "Correct. We move."
  ],

  essayAnalysisSteps: [
    "ANALYZING...",
    "Checking facts...",
    "Checking structure...",
    "Checking whether Jiji actually answered the question..."
  ],

  scores: {
    high: {
      badge: "Jiji cooked 🔥",
      comment: "Okay Jiji. That was actually impressive."
    },
    average: {
      badge: "Not bad 👍",
      comment: "Could be better. But we're alive."
    },
    low: {
      badge: "Needs work 📚",
      comment: "Okay. We need to talk. Good news: we know exactly what to fix."
    }
  },

  weakTopicsHeader: "Things Jiji and the textbook need to discuss.",

  streakTitle: "Jiji's Academic Survival Streak",
  streakSubtitle: "At this point, quitting would be embarrassing.",

  examPrompt: {
    questionsCount: "20 questions (10 MCQs, 6 Short, 4 Long). Ready?",
    readyBtn: "I'M READY",
    bornReadyBtn: "I WAS BORN READY",
    bornReadyResponse: "Sure, Jiji. Let's see about that."
  },

  examTimerWarnings: [
    "Jiji...",
    "We're still on Question 4.",
    "Should we call the textbook?"
  ],

  sectionTransitions: {
    sectionAB: "SECTION A COMPLETE! That wasn't so bad. Unfortunately, there are still 10 questions.",
    sectionBC: "Halfway there, Jiji. 4 Long Answers remaining.",
    finished: "You're done. Go drink some water."
  },

  finalResultsHeader: "JIJI SURVIVED.",

  revisionTitle: "JIJI'S REVISION",

  easterEggs: {
    clicks5: "Why are you clicking me, Jiji? Go study.",
    clicks10: "Seriously?",
    clicks20: "Okay, you've officially found the useless feature."
  },

  loadingPool: [
    "Finding the answer...",
    "Reading the textbook...",
    "Searching 451 pages...",
    "Consulting the academic gods...",
    "Checking Easton...",
    "Looking for the relevant paragraph...",
    "One second...",
    "Almost there, Jiji...",
    "Okay, found it.",
    "AI is doing the reading so Jiji doesn't have to."
  ],

  emptyStates: {
    notes: {
      title: "Nothing here yet.",
      subtitle: "Go answer something, Jiji."
    },
    weakTopics: {
      title: "Apparently you're perfect.",
      subtitle: "Suspicious."
    },
    history: {
      title: "Your academic history is currently... empty.",
      subtitle: "Start a test to break the silence."
    }
  },

  error404: {
    title: "JIJI, THIS PAGE DOESN'T EXIST.",
    subtitle: "Neither does the excuse that you studied yesterday."
  },

  guidePass: {
    passTitle: "JUSTCHILLJIJI · GUIDE PASS",
    agentId: "RIMMU-01",
    role: "Jiji's Academic Survival Officer",
    shift: "Whenever Jiji procrastinates",
    salary: "1 thank-you & unlimited complaints",
    status: "● Online (Reading 451 pages)",
    description: "Reads the 451 pages so Jiji doesn't have to."
  }
};

export function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
