# Same Bones

Two problems can wear different clothes and have the same bones. See the bones before you solve.

**Try it:** https://mh87-cloud.github.io/same-bones/

![Three cards. The first two have the same cloth. Under the X-ray sheet the second and the third show the same bones.](preview.png)

## The problem

In a textbook the heading ("Exercise 5: Percentages") tells students which method to use. The heading does the thinking. In the exam it is gone, and a student who got everything right in the exercise may no longer know what kind of problem is in front of them.

## What the page does

It never asks for an answer. You only say which problems are the same underneath.

1. **Look.** Three problems. Which two are the same underneath? An X-ray sheet then shows their bones: what you know and what is missing, drawn to scale.
2. **Pair eight.** Drag the X-ray sheet over any card, or press the X-ray button on it.
3. **Eight new cards without the X-ray.** See how many pairs you find by bones.
4. **Dress the bones yourself.** Two people, one phone. One writes a story that fits four bare bones, the other says which bones the story has. The page does not judge: if they differ, they talk.
5. **Take the headings off your homework.** Type which exercises you have already learned, for example 4A, numbers 1 to 20. You get the question numbers back as a mixed list to copy or print, with three lines under each question: I know, I am looking for, the bones.
6. **A class without phones.** Print the eight cards with their bones on the back. Groups of four pair them, then turn them over. There is also a paper check to print: eight new problems to pair and then to solve, and a page for the teacher.

The four kinds of bones:

| You know | Missing |
|---|---|
| the whole | a part |
| a part | the whole |
| the total and the difference | one share |
| the whole and the size of one piece | the number of pieces |

## How to use it

Open the page on a phone or a computer. There is no account. Nothing you type is saved or sent. After the first visit it also works without a connection.

## How it was tested

Numbers from `results.js`, saved on 28 December 2026:

- 164 automatic checks, all passed. Every card answer is worked out again from the data that draws its bones, and the numbers in the words are compared with that data.
- All 105 ways to pair eight cards counted. By luck: no right pair in 60 ways, one in 32, two in 12, four in 1.
- 10,000 made-up homeworks with 141,813 questions: 0 numbers outside their range, 0 repeats.
- Side by side questions from the same exercise: 82.5% when left exercise by exercise, 15% after mixing. In 2,389 lists it could not be avoided, mostly homeworks with one exercise.

You can run the 164 checks yourself at the bottom of the page.

**I tested the whole page myself, and friends tried it too.** The checks show that the page works as designed. They do not show that it helps anyone learn.

## What it cannot do

- It has 19 cards on the screen, 8 more for the paper check, and four kinds of bones.
- Real problems often have more than one step.
- It can't check the stories you write.
- The mixer does not read your book. It only changes the order of question numbers.
- It has not been measured yet whether it helps students learn.

## How we would know that it works

This is the trial we plan. It has not been done.

1. One class is split in two halves by lot.
2. For 20 minutes, one half sorts sixteen problems with Same Bones. The other half solves the same sixteen under headings, as usual.
3. A week later everybody gets the paper check (in the page: **Print the paper check**): eight new problems, first to pair, then to solve. The person who counts does not know who was in which half.
4. Set beforehand: it works if the Same Bones half solves on average at least one more of the eight problems. More right pairs alone do not count, because only that half has practised pairing. (By luck a person finds 0.57 right pairs out of 4.)
5. If not, the pairing game changes or goes, and only the mixer, which has a trial behind it, stays.

## What is old and what is new here

Old and proven: drawing problems as bars, and mixed practice.

New here: cloth that tempts you to the wrong pair, sorting without solving, a friend as the judge of your own story, and a mixer for any book.

## Does mixing help?

In a study with physics problems, beginners sorted them by what the story shows, experts by the principle underneath (Chi and others, 1981). In a school trial with 54 classes and 787 students in the US, mixed homework gave 61% on a surprise test a month later, and the same problems in blocks gave 38% (Rohrer and others, 2020). That trial tested mixing, not this page.

## Sources

- Rohrer, Dedrick, Hartwig and Cheung (2020). <a href="https://eric.ed.gov/?id=EJ1237752" target="_blank" rel="noopener">A randomized controlled trial of interleaved mathematics practice</a>. Journal of Educational Psychology, 112(1), 40-52.
- Chi, Feltovich and Glaser (1981). <a href="https://asu.elsevierpure.com/en/publications/categorization-and-representation-of-physics-problems-by-experts-/" target="_blank" rel="noopener">Categorization and representation of physics problems by experts and novices</a>. Cognitive Science, 5, 121-152.

## How to run it

Double click `index.html`. Or serve the folder with any web server, for example `python -m http.server`, and open the address it shows. There is nothing to install or build.

## Licence

MIT, see `LICENSE`.

The font, Lexend, is under the SIL Open Font License: see `fonts/OFL-lexend.txt`.
