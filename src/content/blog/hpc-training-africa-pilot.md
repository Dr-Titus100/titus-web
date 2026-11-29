---
title: "Teaching supercomputing to students in Africa: what a small pilot taught us"
description: "In a paper published in November 2026, my co-authors and I reported on a free online program that trained African students in high-performance computing and gave them real projects to work on."
date: 2026-11-29T13:25:00Z
tags: ["Research"]
---

High-performance computing, or HPC, means using many processors at once to solve problems that are too big for an ordinary computer. Weather forecasts, drug design, climate models and the training of large AI systems all depend on it. Researchers who can use HPC can ask bigger questions.

Many students in Africa never get that chance. Their universities often have no supercomputer, few courses on parallel computing and few mentors who use these tools. We wanted to test whether a short, free, online program could help close that gap, and what would get in the way.

The paper, "Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study," appeared in the *Journal of Computational Science Education* (volume 17, issue 2) in November 2026. I wrote it with James Afful, Onyeka Onyenemezu, Brian Kyanjo, Benjamin Atribawuni Asaaga and Joseph Oppong Akowuah. It reports on the first run of the Center for Computational Research and Education (CCRE), a program that introduces students and early-career researchers in Africa to computational research.

## How the program worked

We advertised the program for more than two months on LinkedIn, WhatsApp and Instagram. Twenty-four people applied, and we selected 12 for a required preparatory course of four modules on Google Classroom. Six completed all four modules and moved on to the main phase. There they attended training sessions on Linux, remote computing, job scheduling, scripting and version control, then worked in mentored teams on projects that ran on real HPC hardware. Office hours, talks from guest researchers and a final presentation rounded it out.

We surveyed participants before the program (six responses) and after it (five responses).

## Where the students started

The survey before the program showed how wide the gap was:

- Five of the six had no access to HPC resources at all.
- Three had never had any HPC training.
- None had taken a full course on the subject.

Their goals were clear and shared. All six wanted HPC skills, a community of peers, experience writing software together and methods for their own research fields. Five wanted to strengthen their CV for graduate school.

## What stood in their way, before and after

We asked about barriers in both surveys. Here is how many students named each one:

| Barrier | Before (of 6) | After (of 5) |
| --- | --- | --- |
| No access to HPC hardware | 5 | 5 |
| No mentors | 6 | 5 |
| Cost | 5 | 5 |
| No suitable curriculum | 4 | 1 |
| No peers to learn with | 4 | 3 |
| Poor internet | 1 | 1 |

The one barrier the program clearly reduced was curriculum. Before, four of six said they had nothing suitable to learn from. Afterward, only one of five did. The program gave them material and structure.

The other barriers barely moved, and that makes sense. A few weeks of training can't give a student a supercomputer, pay for computing time or put a mentor at their home university. Those are problems of infrastructure and funding, and training alone can't fix them.

## What the students thought

The students rated the program 4.2 out of 5 on average. Four gave it a 4 and one gave it a 5. All five said they would recommend it to others. Two of the five named the team project on real HPC hardware as the most useful part. Three of the five said internet problems made them miss some sessions or content, even though only one listed internet as a barrier. No one said connectivity stopped them from taking part.

We also asked what they planned to do next:

- Five planned to apply to graduate school.
- Five planned to apply to other HPC programs.
- Four planned to use HPC methods in their current research or coursework.
- Four planned to share what they learned with others.
- Two planned to help build computing capacity at their own institutions.
- One planned to pursue a role in research computing or data science.

## What the students built

The two team projects show what students can do once they get access and guidance.

**A faster reactor model.** One team built a machine learning model that predicts the thermal and fluid behaviour of a 10-megawatt research reactor used for testing materials. Full simulations of this kind are slow. The team used HPC to generate 1,000 runs of PLTEMP/ANL version 4.3, a standard reactor code, and trained three kinds of models to reproduce the results: random forest, gradient boosting and a neural network. Gradient boosting gave the best predictions. They turned it into a simple web tool with Streamlit, so a user can get an answer in seconds instead of running the full simulation.

**A brain tumour classifier.** The other team trained three image recognition networks (EfficientNetB3, VGG16 and DenseNet121) on brain MRI scans and combined them so they vote on each prediction. They used a method called Grad-CAM to highlight which parts of each scan drove the decision, so a doctor could check whether the model was looking in sensible places. They also deployed this as a web app.

## The limits of a pilot

This was a small pilot, and we were careful not to claim too much from it:

- Only six students finished, and only five answered the final survey.
- The two surveys weren't linked to individual students, so we couldn't track how each person changed.
- Everything was self-reported. We didn't test skills before and after.

So these results describe one small group's experience. They suggest what works, but they don't prove it.

## What we recommend

Based on the pilot, we suggested five changes for future programs:

1. Give each student an anonymous ID, so surveys before and after can be matched person by person.
2. Track how students use each module, to see where they get stuck or drop out.
3. Offer low-bandwidth versions of the material, such as recorded sessions and downloadable slides, for students with poor internet.
4. Invite past participants back to mentor new cohorts, which addresses the mentor gap and builds a community.
5. Partner with universities, national laboratories, HPC centres and cloud-credit programs to give students computing time on real hardware.

More broadly, we argued that building HPC skills in Africa rests on four things working together. Students need **access** to real computing resources, **preparation** through a suitable curriculum, **mentored practice** on real problems, and **sustainability** through alumni mentors, institutional partnerships and long-term computing access. Our pilot showed progress on preparation and mentored practice. Access and sustainability will take partnerships beyond what a volunteer program can do alone.

## Sources

- Afful, J., Nyarko Nde, T., Onyenemezu, O., Kyanjo, B., Asaaga, B. A. and Akowuah, J. O. (2026). Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study. *Journal of Computational Science Education*, 17(2). [https://doi.org/10.22369/issn.2153-4136/17/2/3](https://doi.org/10.22369/issn.2153-4136/17/2/3)
