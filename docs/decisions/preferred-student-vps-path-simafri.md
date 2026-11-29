# Preferred Student VPS Path — Simafri via GitHub Education
Date: 2026-11-29
Status: BEST CURRENT LEAD; user eligibility likely, approval pending.

## Why this is the leading option
Simafri's official student VPS offer provides:
- 1 vCPU
- 2 GB ECC RAM
- 20 GB mirrored NVMe
- Root SSH access
- Encrypted nightly off-host backups, seven-day retention
- DDoS filtering and HTTPS
- Free for 10 months
- Technical assistance

Simafri accepts either:
1. Confirmation from a school that has partnered with Fondation Simafri, or
2. A GitHub Student Developer Pack holder (GitHub verifies student status).

Official offer: https://www.simafri.com/en/free-vps-for-students/

## User eligibility
GitHub's official eligibility rules state that students aged 13+ enrolled in a degree- or diploma-granting program, including high school, can apply with dated proof of current enrollment. Accepted evidence includes a current school ID, class schedule, transcript, or enrollment letter.
- GitHub eligibility: https://docs.github.com/en/education/about-github-education/github-education-for-students/apply-to-github-education-as-a-student
- Apply: https://education.github.com/pack/join

The user is 16 and in Class 10 ICSE, so age and high-school category appear to fit. GitHub makes the final verification decision. Do not claim approval before it is granted.

## Minimal required user action
1. Sign in to the user's connected GitHub account (pulseitlabs) in a browser.
2. Open GitHub Education's application page and submit current student proof. Prefer a document showing current enrollment and a date. Do not submit marksheets with unnecessary personal data if a school ID/class schedule/enrollment letter will suffice.
3. After GitHub Education approves the student status and Pack, apply to Simafri using the GitHub username and request the VPS.
4. Add a public SSH key to the Simafri client area when the server is provisioned. Never send the private SSH key to the provider or anyone else.

## Limits and cautions
- Simafri offer is 10 months, not permanent free hosting.
- It is subject to available stock.
- The user should not accept paid renewal or any bill. Set a reminder 30 days before expiry to export and migrate.
- Advertised 1 vCPU / 2 GB is at Paperclip's documented starting baseline; it has limited headroom. Use lean deployment, measure memory, and avoid running local model inference on the VM.
- Simafri's student offer advertises nightly encrypted backups and 7-day retention; still keep an independent encrypted backup.
- No production data until account, terms, access, actual VM allocation and restore path are verified.

## Decision
Prefer Simafri over GratisVPS, FreeVPS.edu.pl, or Xetropic if GitHub Student Developer Pack verification and VPS allocation succeed. Do not submit documents to lower-transparency hosts as a fallback.
