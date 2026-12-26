# CU-TEP Practice Platform: Project Plan (Draft 4)

Working title only. The app is an independent study tool and must say it is not affiliated with Chulalongkorn University.

## 1. Goal

A web app where students preparing for CU-TEP can:

1. Learn the exam structure and the grammar patterns it tests
2. Practise by pattern and take timed mock tests
3. See their progress from daily practice and mock test data
4. Get clear suggestions on what to practise next

**Core loop:** learn → practise → test → see weak areas → practise those areas

**Second goal:** a portfolio project for the M.Sc. CSIT application, showing database design, SQL analytics, full-stack development and a measurable research question.

## 2. Users

| Role | Can do |
|---|---|
| Student | Learn, practise, take mocks, see only their own data |
| Admin | Create, tag, review and publish questions and lessons |

## 3. Exam structure to support

| Section | Questions | Time | Parts |
|---|---|---|---|
| Listening | 30 | 30 min | Short dialogues 15, long dialogues 9, monologues 6 |
| Reading | 60 | 70 min | Cloze, short texts, long texts |
| Writing (error identification) | 30 | 30 min | Find the incorrect part of a sentence |
| **Total** | **120** | **130 min** | Four choices per question |

Store these numbers as data, not in code, so they can be corrected. **To verify:** the number of questions in each reading part, and the whole table against the official test centre.

## 4. Scope by version

### Version 1: grammar loop
- Interface, lessons and explanations in English, Thai and Burmese
- Sign up and log in
- Exam structure page
- Lessons for each grammar pattern
- Error identification practice with explanations
- Two practice modes: list (all questions on one page) and flashcards (one at a time, the card turns over after an answer)
- Reading practice: cloze and passages (moved from Version 2 on 23 December 2026)
- Listening practice with written scripts and no audio (moved from Version 3 on 23 December 2026)
- Every attempt saved
- Added on 23 December 2026: mistake notebook (1, 3 and 7 days), timed mock tests, daily plan until the exam
- Added on 23 December 2026: 100 academic word cards, read aloud, problem reports, lesson search and saved lessons, reasons in Thai and Burmese
- Added on 23 December 2026: 40 idiom cards, and a daily word, idiom and grammar tip
- Added on 23 December 2026: weekly recap, Monday to Sunday
- Added on 26 December 2026: two guides for the test, "Often tested points" and "How to answer Writing questions"
- Added on 23 December 2026: fish shop, paw prints, crown celebration
- Student dashboard
- Rule-based suggestions, grammar only
- Simple admin page for questions

### Version 2: full test practice
- More reading sets
- Timed mocks by section, then a full mock without listening
- Mock results and score trend
- Suggestions across all available sections

### Version 3: listening and research
- Listening practice and full 120-question mock
- Model that predicts the chance of a wrong answer, compared with the rule-based method
- Study with real students

### Not included
Payments, mobile app, social features, AI chat tutor, official score prediction.

### Solo working rules
- Work on one milestone at a time, and keep the app deployable after each one.
- Build and test with 3 patterns first (30 questions, all three languages). Add the other 13 patterns after the full loop works.
- Check each question twice, on different days: once when writing it, and once by answering it without seeing the key.
- Ask outside reviewers only for what you cannot check yourself, such as a translation or a doubtful answer key.
- Keep a short decision log in `DECISIONS.md`. It will help in the CSIT interview.

## 5. Tech stack

| Part | Choice |
|---|---|
| Web app | Next.js (App Router), TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Languages | next-intl, with one message file each for `en`, `th` and `my` |
| Fonts | Noto Sans, Noto Sans Thai, Noto Sans Myanmar |
| Database and login | Supabase (PostgreSQL, Auth, Row Level Security) |
| Analytics | SQL views |
| Prediction (Version 3) | Python, scikit-learn |
| Tests | Vitest for logic, Playwright for main flows |
| Hosting | Vercel (check current free-tier limits) |

## 6. Database

### Content
- **sections:** id, code, question_count, time_limit_sec
- **patterns:** id, section_id, code, sort_order
- **pattern_translations:** pattern_id, locale, name, description
- **lessons:** id, pattern_id, sort_order
- **lesson_translations:** lesson_id, locale, title, body_md, status
- **stimuli:** id, type (passage, cloze, audio), title, body, audio_url
- **questions:** id, section_id, pattern_id, stimulus_id (nullable), prompt, difficulty (1 to 3), status (draft, reviewed, published), author_note
- **choices:** id, question_id, position (1 to 4), text
- **answer_keys:** question_id, correct_choice_id
- **explanation_translations:** question_id, locale, explanation, status

`locale` is `en`, `th` or `my`. Each translation table has a unique key on its parent id and locale. Section names live in the message files.

### Activity
- **profiles:** user_id, display_name, role, preferred_locale, target_score, exam_date
- **practice_sessions:** id, user_id, mode (pattern, mixed, suggested), started_at, finished_at
- **mock_tests:** id, title, status
- **mock_test_questions:** mock_test_id, question_id, position
- **mock_attempts:** id, user_id, mock_test_id, started_at, expires_at, submitted_at
- **attempts:** id, user_id, question_id, choice_id (nullable if skipped), is_correct, time_spent_ms, practice_session_id (nullable), mock_attempt_id (nullable), created_at

Each attempt belongs to exactly one practice session or one mock attempt. Add a check constraint for this. A mock can hold only one attempt per question.

### Suggestions
- **recommendations:** id, user_id, pattern_id, rank, reason_code, reason_data (JSON), method (rule, model, random), created_at, clicked_at

### Security rules
1. Turn on Row Level Security for every table.
2. Students can read only their own activity.
3. Students must never read `answer_keys` or `explanation_translations` directly. The server checks each answer.
4. Practice returns the explanation after an answer. A mock returns answers only after it is submitted.
5. The server sets `is_correct`. The browser never sends it.
6. The server enforces mock time limits using `expires_at`.
7. Students cannot change their own `role`.
8. Views use `security_invoker = true` so they follow Row Level Security.

## 7. Languages

| Content | English | Thai | Burmese |
|---|---|---|---|
| Menus, buttons, dashboard, error messages | Yes | Yes | Yes |
| Exam structure page, lessons, explanations | Yes | Yes | Yes |
| Suggestion reasons | Yes | Yes | Yes |
| Questions, passages, audio, answer choices | Yes | No | No |

1. Exam content stays in English because the real exam is in English.
2. Keep English example sentences and grammar terms in every version, with the translation beside them. Example: "Preposition (คำบุพบท)".
3. The language switcher is on every page. Changing it must not end a practice session or mock test.
4. Save the choice to the user's profile. Before login, use a cookie.
5. If a published translation is missing, show English with a short notice.
6. Store Burmese as standard Unicode, never Zawgyi.
7. Use Western digits (0 to 9) for scores and timers in all three languages.
8. Allow taller lines for Thai and Burmese, and test for clipped marks, long buttons and line breaks on a phone.
9. Store suggestion reasons as a code plus data, then write the sentence in the user's language.

## 8. Grammar patterns for Version 1

| Code | Pattern |
|---|---|
| WORD_FORM | Word forms |
| SV_AGREE | Subject and verb agreement |
| TENSE | Verb tenses |
| PASSIVE | Active and passive voice |
| GER_INF | Gerunds and infinitives |
| PARTICIPLE | Participles |
| PRONOUN | Pronouns |
| REL_CLAUSE | Relative clauses |
| DETERMINER | Articles, determiners and quantity words |
| PREPOSITION | Prepositions |
| CONJUNCTION | Conjunctions and parallel structure |
| COMPARISON | Comparisons |
| CONDITIONAL | Conditionals |
| VERB_TYPE | Types of verbs |
| WORD_ORDER | Word order and inversion |
| WORD_CHOICE | Word choice and repeated words |
| SUBJUNCTIVE | Base verb after "suggest that" and similar words |
| MODIFIER | Opening phrases that do not match the subject |

Launch target: **10 questions per pattern, 180 in total.** The first set is in `questions.json`.

### Question file and answer checking
- `questions.json` holds the sentence, 4 choices, correct position, correction and explanation. Square brackets mark the 4 underlined parts. An empty correction means the part must be removed.
- **The app marks answers with code, never AI.** The server compares the chosen choice with `answer_keys.correct_choice_id`. The app makes no AI calls.
- `questions.json` contains the answers. Keep it on the server side, outside `public/`, and never import it into browser code.
- Run `node check-questions.mjs` before every import. It checks structure and key consistency. It cannot judge whether the English is correct.
- The import script fills `questions`, `choices`, `answer_keys` and `explanation_translations`. It must be safe to run twice.
- Keep imported questions as `draft`. A development-only setting may show drafts for testing.

## 9. Content rules

1. All questions and explanations must be original. Do not copy from prep books, websites or real exams.
2. Each question has one main pattern and exactly one correct answer.
3. Each explanation names the error, gives the correction and states the rule.
4. AI may draft questions, but they start as `draft`. A person must check them before `published`.
5. AI may draft translations, but a fluent speaker must review Thai and Burmese before each is published. Translations can be published one at a time.
6. Use clearly marked sample data during development.

## 10. Dashboard

| Component | Calculation |
|---|---|
| Streak | Consecutive days with at least 1 attempt |
| Weak points chart | Correct answers for each pattern in its last 20 attempts, weakest first, with a 70% goal line. Needs 10 attempts |
| Weekly progress chart | Percentage correct for each week, Monday to Sunday, Bangkok time |
| Lessons each day chart | Lessons marked as learnt on each of the last 7 days |
| All lessons chart | Lessons learnt, started and not started |
| Questions done | Count of answered attempts |
| Overall accuracy | Correct ÷ answered |
| Daily activity | Answered attempts per day, last 30 days |
| Pattern accuracy | Last 20 answered attempts per pattern, weakest first |
| Speed | Median time per question against exam pace |
| Mock trend | Correct answers by section for each mock |
| Practise next | Top 3 suggestions |

- Group days in the **Asia/Bangkok** time zone.
- Show "Not enough data" for a pattern with fewer than 10 attempts.
- Show mock results as raw correct answers. Do not present them as official CU-TEP scores.
- Include a helpful empty state for new users.

**SQL views:** `v_daily_activity`, `v_pattern_mastery`, `v_speed`, `v_mock_results`

## 11. Suggestion rules

1. Take each pattern's last 20 answered attempts.
2. Ignore patterns with fewer than 10 attempts.
3. Mark a pattern as weak when accuracy is below 70%.
4. Rank weak patterns by lowest accuracy. Break ties by slower median time.
5. If there are fewer than 3, fill the list with the least-practised patterns.
6. Always show the reason, for example: "Prepositions: 45% correct in your last 20 questions."
7. The button opens a 10-question set. Prefer unseen questions, then ones answered wrong before.

## 12. Pages

Every path starts with the language: `/en`, `/th` or `/my`. Example: `/my/dashboard`.

| Path | Page |
|---|---|
| `/` | Introduction |
| `/login` | Sign up and log in |
| `/exam` | Exam structure |
| `/learn` and `/learn/[pattern]` | Lessons |
| `/practice` and `/practice/[session]` | Practice |
| `/mock` and `/mock/[attempt]` | Mock tests |
| `/dashboard` | Progress and suggestions |
| `/admin/questions` | Question management |

## 13. Version 1 milestones

| # | Build | Done when |
|---|---|---|
| 1 | Project setup, login, three languages | A user can sign up, log in, log out and switch language on every page |
| 2 | Schema, security rules, seed data | Student A cannot read student B's data or any answer key |
| 3 | Exam page and lessons | All 18 patterns have a page in three languages, and missing translations fall back to English |
| 4 | Practice flow | A 10-question session saves every attempt with result and time. Mistakes come back after 1, 3 and 7 days. A mock test ends by itself after 30 minutes |
| 5 | SQL views | Results match hand-calculated sample data |
| 6 | Dashboard | Works with no data, little data and 30 days of data, on phone and desktop. The daily plan, fish shop and crown use the real answers |
| 7 | Suggestions | Tests cover every rule in section 11 |
| 8 | Admin page | An admin can add, review and publish a question, and see which translations are missing |
| 9 | Deploy | A new user can complete the core loop on the live site |

## 14. Research plan (Version 3)

**Question:** Do personalised suggestions improve scores more than random practice?

1. Give all participants a pre-test.
2. Randomly assign them to personalised or random practice.
3. Ask both groups to do the same number of questions.
4. Give a post-test of similar difficulty with different questions.
5. Compare score improvement, and report the group sizes and limits honestly.

Get consent, collect as little personal data as possible, and let participants delete their data. A small group will give early evidence, not proof.

## 15. Main risks

| Risk | Response |
|---|---|
| Writing questions takes longer than coding | Launch with grammar only |
| Wrong answer keys | Human review before publishing |
| Three languages multiply the writing: 180 explanations become 540 | Write and check English first, then translate one pattern at a time |
| Unnatural or wrong translations | Fluent reviewer for Thai and for Burmese |
| Building takes time from exam study | Limit work until the 9 January test |
| Too few users for the study | Start inviting testers during Version 2 |
| One person does everything | Follow the solo working rules in section 4 |
| Scope keeps growing | Finish Version 1 before starting Version 2 |

## 16. Open decisions

- [ ] App name
- [x] Languages: English, Thai and Burmese
- [ ] Default language for new visitors (suggested: English)
- [ ] Login method: email, Google or both
- [x] Solo project
- [ ] Who checks the questions
- [ ] Who reviews the Thai and Burmese translations

## 17. First prompt for Claude Code

> Read PLAN.md. We are building Version 1 only. Before writing code, list any problems or missing decisions in the plan. Then propose the folder structure and database migration for milestones 1 and 2, and wait for my approval. Work on one milestone at a time, and test it against its "Done when" condition before moving on.
