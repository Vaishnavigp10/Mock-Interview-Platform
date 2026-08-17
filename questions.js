// questions.js
// The question bank. Kept separate from script.js so you can extend a track
// or add a new one (e.g. "system-design") without touching app logic.

const QUESTION_BANK = {
  dsa: [
    "Explain how you'd find the two numbers in an array that sum to a target value. What's the time complexity of your approach?",
    "Walk me through the difference between BFS and DFS. When would you reach for one over the other?",
    "How would you detect a cycle in a linked list? Explain the approach out loud, no code needed.",
    "What is dynamic programming, and how do you recognize when a problem calls for it?",
    "Explain how a hash map achieves average O(1) lookup. What causes it to degrade?",
    "Given a sorted array, how would you find an element in it faster than a linear scan?",
    "Explain the difference between a stack and a queue, and give a real scenario where each is the right tool.",
    "How would you check if a binary tree is balanced? Describe your approach.",
  ],
  backend: [
    "Walk me through what happens, end to end, when a request hits a Django view.",
    "Explain the difference between Django's ORM `select_related` and `prefetch_related`, and when you'd use each.",
    "How would you design a database schema for a system with users, posts, and comments?",
    "What's the difference between SQL and NoSQL databases, and how would you decide between them for a project?",
    "Explain how you'd secure a REST API — think authentication, authorization, and common vulnerabilities.",
    "What is database indexing, and what's the trade-off of adding more indexes?",
    "Explain the concept of middleware in a web framework, using an example from your own projects.",
    "How would you handle a slow database query in production? Walk through your debugging process.",
  ],
  frontend: [
    "Explain the difference between `let`, `const`, and `var` — and a bug each one can cause if misused.",
    "Walk me through how the browser's event loop handles a `setTimeout` versus a `Promise`.",
    "What's the difference between CSS Grid and Flexbox, and how do you decide which to use?",
    "Explain what happens during React's reconciliation process when state changes.",
    "How would you make a web page accessible to someone using a screen reader?",
    "What's the difference between `localStorage`, `sessionStorage`, and cookies?",
    "Explain event delegation in JavaScript and why it's useful for dynamic lists.",
    "How would you optimize a web page that's loading slowly on mobile?",
  ],
  hr: [
    "Tell me about a project you're proud of. What made it hard, and how did you get through it?",
    "Describe a time you disagreed with a teammate. How did you handle it?",
    "Where do you see yourself using these skills two years from now?",
    "Tell me about a time you had to learn something completely new in a short amount of time.",
    "Why do you want to intern with us specifically, and not somewhere else?",
    "Describe a mistake you made in a project. What did you do after realizing it?",
    "How do you prioritize when you have multiple deadlines at once?",
    "What's a piece of feedback you received that changed how you work?",
  ],
};

const TRACK_LABELS = {
  dsa: "DSA & Problem Solving",
  backend: "Backend & Django",
  frontend: "Frontend & Web",
  hr: "HR & Behavioral",
};

/**
 * Returns `count` questions for a track, shuffled, without repeats
 * within a single session.
 */
function getQuestionSet(track, count) {
  const pool = [...QUESTION_BANK[track]];
  const chosen = [];
  while (chosen.length < count && pool.length > 0) {
    const i = Math.floor(Math.random() * pool.length);
    chosen.push(pool.splice(i, 1)[0]);
  }
  return chosen;
}