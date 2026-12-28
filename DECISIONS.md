# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-23 | The name is Mawlo TEP | It joins Max and Milo and is easy to spell |
| 2026-12-23 | Students study with Max (calm) or Milo (playful) | It should feel like studying with a friend |
| 2026-12-23 | Buddy messages are prewritten, with no AI | The plan does not allow AI calls in the app |
| 2026-12-23 | No person reviews the Thai and Burmese text | Owner's choice. This changes PLAN.md section 9, rule 5. Some wording may sound unnatural |
| 2026-12-23 | Website only | No mobile app, but every page must work on a phone |
| 2026-12-23 | The repository must be private | `content/questions.json` holds the answer key |
| 2026-12-23 | On the login page, the cats cover their eyes while a password is typed | It is friendly and shows both personalities |
| 2026-12-23 | Students hear a cat introduce himself before they can choose him | The choice should feel like meeting a friend |
| 2026-12-23 | Email and password login first; Google login can come later | One method is enough to test the core loop |
| 2026-12-23 | New students must confirm their email with a link | Password reset needs a real address |
| 2026-12-23 | Email links open a page with a button | Some email apps open links to scan them, which would use up a one-time link |
| 2026-12-23 | Changing a password needs an email link | Someone using a borrowed or stolen device cannot change it |
| 2026-12-23 | Each email is written in all three languages | One template works for everyone |
| 2026-12-23 | The browser never talks to Supabase directly | Every request goes through our server, so there is less to protect |
| 2026-12-23 | New tables give students no access until a migration allows it | A forgotten rule then blocks data and does not leak it |
| 2026-12-23 | `/` shows an introduction to visitors and a study home to students | One address to remember. The full dashboard comes in milestone 6 |
| 2026-12-23 | Students collect fish treats, not points: 1 for each answer and 1 more if it is correct. Skipping gives none, and fish are never lost | It rewards effort, so a wrong answer still feels okay |
| 2026-12-23 | Cat levels for each pattern: box (under 10 answers), kitten (below 70%), clever (70 to 89%), purr-fect (90% or more) | Same limits as PLAN.md section 11. The real percentage is always shown too |
| 2026-12-23 | "Study buddy" in Burmese is "စာကြည့်ဖော်" | Correction from the owner. Use this word everywhere |
| 2026-12-23 | The fish bowl shows today's answers and is full at 10 | One practice set is 10 questions, so it is a small daily goal |
| 2026-12-23 | 16 patterns, not 13. Added verb types, word order and word choice | The owner's Writing book has 16 chapters, and Thai prep sites list these topics too. No official list of topics was found |
| 2026-12-23 | No questions are copied from the Writing book, and the study pack's practice test is not used | The book is copyrighted. The owner plans to take that test on 26 December, so it should stay unseen |
| 2026-12-23 | Lesson examples never repeat a practice question | A lesson must not give away an answer. `check-lessons.mjs` checks this |
| 2026-12-23 | Reading practice moves from Version 2 to Version 1 | The owner asked for it. Reading is 60 of the 120 exam questions |
| 2026-12-23 | A Reading set has 60 questions: 15 cloze, 15 on short texts and 30 on long texts | The total is from PLAN.md. The split inside it is our estimate, because no official numbers were found |
| 2026-12-23 | Each reading answer stores the words in the text that prove it | Code can check that the proof is really there, and students can see it after answering |
| 2026-12-23 | Mock exams found by the owner are used only to compare structure and topics. No question or text is copied, and the files stay out of the repository | They belong to other authors. One (cuprep, not official) splits Reading into 15 cloze, 5 short-text and 40 long-text questions; our set is 15, 15 and 30 |
| 2026-12-23 | 18 patterns, not 16. Added subjunctive and modifiers | A mock exam tests both and our questions did not cover them |
| 2026-12-23 | The Reading set is now 15 cloze, 5 short-text and 40 long-text questions. Two spare short texts are extra practice | This replaces our own 15, 15 and 30 estimate. It matches the cuprep mock exam, which is not official |
| 2026-12-23 | Listening practice joins Version 1 as written scripts, with no audio: 15 short dialogues, 9 questions on long dialogues and 6 on talks | The owner asked for it. Reading a script trains the question types but not the ear, so pages must say that it is not the same as the real test |
| 2026-12-23 | The private preview shows draft questions with every answer removed. The student copies a code and `content/mark.mjs` marks it | The preview has no server, and answers must never reach the browser before submitting |
| 2026-12-23 | Two practice modes: list and flashcards. The flashcard turns over only after the server has saved an answer | The owner asked for it. Showing the answer first would break the rule about answers in the browser |
| 2026-12-23 | Every choice gets its own reason, right or wrong, in `content/choice-notes.json` | The owner likes how their book explains answers. A separate file leaves the original questions unchanged |
| 2026-12-23 | Lessons follow this order: meaning, rules with examples, common words, common mistakes, tip, exercises with full reasons | This is the book's teaching order. All words and examples are our own, because the book is copyrighted |
| 2026-12-23 | Lesson exercises show their answer in the page. They are teaching examples, never scored and never the same as a practice question | The rule about hidden answers protects practice and test questions |
| 2026-12-23 | The dashboard has four charts: weak points (bars with a 70% goal line), weekly progress (line), lessons each day (stacked blocks) and all lessons (ring) | The owner asked for charts. Every chart also has its numbers in words, so colour is never the only sign. 70% is our own goal, not an official pass mark |
| 2026-12-23 | A pattern needs 10 answers before it appears in the weak-points chart | A percentage from 2 or 3 answers would mislead students |
| 2026-12-23 | Three mock Writing tests of 30 questions and 30 minutes. No question is in two of them. The clock runs from a saved end time | A refresh cannot stop the clock or lose the answers |
| 2026-12-23 | The daily plan uses fixed rules in `src/lib/plan.ts`: lessons first, Saturday tests, review in the last days. A missed lesson moves to the next days | No AI, easy to test, and it works for any exam date |
| 2026-12-23 | Mistakes come back after 1, 3 and 7 days (`src/lib/progress.ts`). A wrong answer starts again at 1 day | Simple spaced review that a student can understand |
| 2026-12-23 | Fish can be spent in the shop, but buying never lowers the total earned | Keeps the rule that fish are never lost |
| 2026-12-23 | Listening can be read aloud with the voice of the device, local voices first. The words start hidden | Free, no AI service. It is not the same as the real recordings, and the page says so |
| 2026-12-23 | The 100 academic words are our own choice with our own examples. Thai and Burmese meanings are not checked by a person yet | We have no official list |
| 2026-12-23 | No leaderboard, chat or predicted CU-TEP score | Much work, little learning, and we have no official data for a prediction |
| 2026-12-23 | The preview keeps progress in the browser only. The real website will keep it in the database | The preview has no server |
| 2026-12-23 | 40 idiom cards, and "Today's three": one word, one idiom and one grammar tip, chosen from the date in Bangkok | Everyone sees the same three on one day, with no AI and nothing to store. The idioms are our own choice, and the translations are not checked by a person yet |
| 2026-12-23 | The weekly recap runs Monday to Sunday, Bangkok time. A pattern needs 3 answers in the week to be called strongest or weakest | It matches the weekly chart, and one lucky answer should not decide it |
| 2026-12-26 | The rules from the owner's 16-chapter grammar notes were added to the 18 lessons as "More rules and traps" and "Quick check", with new example sentences | The notes follow a published book. Grammar rules are free to teach, but its sentences are not ours to copy |
| 2026-12-26 | "Often tested points" and "How to answer Writing questions" are guides in `content/guides.json`, not lessons | They have no question pattern of their own, so the 18 lessons and their progress stay the same |
| 2026-12-28 | Vercel shows the preview until the question database and Supabase are ready. The settings are in `vercel.json` | The real website cannot run without Supabase. The preview has no answer key, but its draft questions can be seen by anyone with the link |

## To do before the site goes live (milestone 9)

- Set up an email service (SMTP). Supabase's built-in email is only for testing.
- Copy the email templates and login settings from `supabase/` to the live project.
- Supabase limits logins per IP address, and all our requests come from one server. Send the student's address with each request, or many students logging in together could be blocked.
- Add a privacy page and account deletion.
- Check the exam table (120 questions, 130 minutes) on the official test centre page.
