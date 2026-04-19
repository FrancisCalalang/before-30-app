const QUOTES = [
  { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
  { text: "Every action you take is a vote for the type of person you wish to become.", author: "James Clear" },
  { text: "The most powerful thing you can do is make your defaults point in the right direction.", author: "James Clear" },
  { text: "You don't have to be the victim of your environment. You can also be the architect of it.", author: "James Clear" },
  { text: "Habits are the compound interest of self-improvement.", author: "James Clear" },
  { text: "The first rule of compounding: never interrupt it unnecessarily.", author: "Charlie Munger" },
  { text: "It is not the man who has too little, but the man who craves more, that is poor.", author: "Seneca" },
  { text: "The obstacle is the way.", author: "Marcus Aurelius" },
  { text: "Waste no more time arguing what a good man should be. Be one.", author: "Marcus Aurelius" },
  { text: "You have power over your mind, not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius" },
  { text: "Dwell on the beauty of life. Watch the stars, and see yourself running with them.", author: "Marcus Aurelius" },
  { text: "The quality of your life is determined by the quality of your questions.", author: "Farnam Street" },
  { text: "Most people overestimate what they can do in a day, and underestimate what they can do in a year.", author: "Bill Gates" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "We suffer more often in imagination than in reality.", author: "Seneca" },
  { text: "If you want to go fast, go alone. If you want to go far, go together.", author: "African Proverb" },
  { text: "Clarity about what matters provides clarity about what does not.", author: "Cal Newport" },
  { text: "The biggest risk is not taking any risk. In a world that's changing quickly, the only strategy that is guaranteed to fail is not taking risks.", author: "Mark Zuckerberg" },
  { text: "Knowledge is not enough; we must apply. Willing is not enough; we must do.", author: "Goethe" },
  { text: "Invert, always invert. Turn a situation or problem upside down. Look at it backwards.", author: "Charlie Munger" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "Small disciplines repeated with consistency every day lead to great achievements gained slowly over time.", author: "John Maxwell" },
  { text: "It's not about how much you do, but how much love you put into what you do.", author: "Mother Teresa" },
  { text: "The difference between who you are and who you want to be is what you do.", author: "Unknown" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
  { text: "Between stimulus and response there is a space. In that space is our power to choose our response.", author: "Viktor Frankl" },
  { text: "What gets measured gets managed.", author: "Peter Drucker" },
  { text: "The chains of habit are too weak to be felt until they are too strong to be broken.", author: "Samuel Johnson" },
  { text: "Almost every failure in adult life can be traced to the fact that we've been taught to fear failure.", author: "Warren Buffett" },
  { text: "The goal is not to be perfect by the end. The goal is to be better today.", author: "Simon Sinek" },
  { text: "In the long run, we shape our lives and we shape ourselves. The process never ends until we die.", author: "Eleanor Roosevelt" },
  { text: "You are the average of the five people you spend the most time with.", author: "Jim Rohn" },
  { text: "A year from now you may wish you had started today.", author: "Karen Lamb" },
]

export function getDailyQuote() {
  const today = new Date()
  const dayOfYear = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  )
  return QUOTES[dayOfYear % QUOTES.length]
}
