# Judge demonstration

Use synthetic accounts exclusively. With verified AWS access, start with isolated test accounts and a clean demo stack. Use separate browser profiles, password recovery and individual invitations through approved channels. Judges can use time-limited test identities provisioned by the operator or watch a supervised session. Never publish credentials, enable a production role picker or record tokens. Disable test profiles when judging ends.

For the development fallback run `npm run dev`, open http://localhost:5178, click Start empty once, then Log in. Announce the synthetic local adapter. Keep the banner visible. Switch roles via Sign out in the same tab. Refresh preserves records. Reset data restores the original fixtures. Keep the separate race test terminal ready per testing-plan.md.

## Three-minute script

| Time | Show and say |
|---|---|
| 0:00–0:20 | “A pledge of ten blankets is not ten blankets ready to hand out. WarmConnect follows the physical goods all the way to verified delivery.” Offer ten Mountain blankets in GOOD condition at Hill depot. |
| 0:20–0:38 | As NGO admin show zero available, then Donations → Receive donation. Confirm and show ten available. “Only staff who received the lot can add it to stock.” |
| 0:38–1:05 | A recipient asks for seven blankets at River shelter with HIGH urgency. A volunteer creates an assisted request for four at Pine shelter, MEDIUM urgency, Sample 42, with consent. “An account or smartphone is optional for the person receiving help.” |
| 1:05–1:33 | Approve both. Show the shortage of one. “Urgency and approval order make this choice explainable. Seven for River leaves three for Pine. Staff decide.” Review River's suggestion and allocate seven. |
| 1:33–1:52 | Show a separate run of the DynamoDB Local test with isolated records. “Two admins each try to reserve seven of ten. One succeeds, one conflicts, three remain.” Only describe this as live AWS if the authorized cloud test actually ran. |
| 1:52–2:20 | Allocations → Assign volunteer. As assigned volunteer accept, start delivery, report handoff. “The volunteer cannot mark this delivered.” |
| 2:20–2:45 | Admin opens Deliveries and verifies in person. Confirm, open History and refresh. “We still have three in stock. Now seven count as delivered.” Show completed recipient and verified donor total. |
| 2:45–3:00 | Show architecture and actual deployment status. “Cognito identifies the caller, Lambda checks staff privileges and DynamoDB commits the linked changes together.” |

## Five-minute extended script

Use the same quantities and roles. Prepare the sample accounts before starting.

- 0:00–0:40. Show the public page and the problem of double-counted pledges. Submit the ten blankets. Inspect the donor timeline and zero verified impact.
- 0:40–1:15. Show inventory before and after staff receipt. Explain the conditional version check and demonstrate the blocked duplicate in the test output.
- 1:15–2:00. Submit River's request and show that an assisted request needs consent. Enter only the sample reference and delivery point. Staff filter the queue by priority and approve both.
- 2:00–2:40. Inspect supply versus demand, the shortage and recommendation explanations. Reserve seven after explicit review. Show that the next allocation can cover only three of four. No beneficiary is rejected by the ranking.
- 2:40–3:15. Run the isolated race. Explain the two version conditions and unique allocation key. Point to HTTP 201, HTTP 409 and three remaining. Return to the unchanged demonstration dataset.
- 3:15–4:00. Assign River's delivery. Switch to the volunteer on mobile, inspect both locations, accept, start and report handoff. Show the awaiting-confirmation stage.
- 4:00–4:35. Verify as staff. Inspect confirmed history, activity and the donor's count after refresh. Show the recipient's remaining total of zero and seven confirmed.
- 4:35–5:00. Export the aggregate CSV and point out the absence of names and addresses. Show the architecture diagram, CI result, what was verified locally and what remains to test on AWS.
