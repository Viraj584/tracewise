# Library and certification write-ups

Expanded all 129 book notes with reader guidance and a specific reading focus. Revised all 53 certification assessments to describe tested skills, role fit and when to sit the exam. Every certification has format and preparation or eligibility fields. The five role-specific baseline credentials now carry the essential rating. All catalog IDs were retained.

The Red Hat entry follows the current RHCE in Ansible path. The OffSec entry distinguishes the lifetime OSCP from the renewable OSCP+ awarded by the practical exam. The Google Data Analytics entry describes the course series and capstone. [Red Hat credential requirements](https://www.redhat.com/en/services/certification/red-hat-certified-engineer-in-ansible) and [OffSec credential update](https://www.offsec.com/blog/everything-you-need-to-know-about-the-oscp-plus/)

The books and certifications content gates passed through Node's tsx loader. Every book has two sentences, and every certification has both requested metadata fields. No entries were skipped. Lint passed with warnings elsewhere. The project TypeScript check reported an unused `mountIds` declaration in `src/content/linux/distros.ts` at line 28, outside the library task.
