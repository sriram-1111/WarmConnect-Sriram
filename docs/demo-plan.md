# Three-minute video script

Use fresh synthetic accounts in the approved deployment and hide credentials and browser storage. Until verified, explicitly label the video as a local demo. In mock mode use one tab and switch profiles, starting with Reset data. The sample store already has other lots. Select Mountain blankets by its identifier and compare per-lot changes.

| Time | Screen and narration |
|---|---|
| 0:00–0:18 | Landing. “A pledge can be mistaken for stock. WarmConnect tracks what arrived, what was reserved and what someone actually received.” |
| 0:18–0:42 | Donor offers 20 Mountain blankets, GOOD, Hill depot. Admin opens Donations. “The lot contributes zero until we see the blankets in person.” Receive once and show the 20-unit lot in Inventory. |
| 0:42–1:08 | Recipient requests 12 blankets at River shelter. Volunteer creates a high-priority assisted request for 14 at Pine shelter, reference Sample 42. Show the consent requirement. “Someone without a phone can ask for help through a trusted volunteer.” |
| 1:08–1:38 | Admin filters by priority and approves both. Reserve 8 from Mountain blankets for River. Try 13 for Pine. “The lot only has 12 left.” Show form rejection, then reserve 12 for Pine. Show the 4 and 2 units still needed. |
| 1:38–1:56 | Show the actual DynamoDB Local test result, or the live race result if run. “With ten items and two reservations for seven, only one succeeds. The other conflicts. Three remain.” Explain unique IDs and version checks. |
| 1:56–2:23 | Assign River's 8 units to Anu under Allocations. As Anu accept, start and report handoff. “Reporting the handoff leaves the delivery awaiting staff confirmation.” |
| 2:23–2:47 | Admin verifies in person and confirms. Reload History and the recipient view. “Eight have arrived. The request remains open until all twelve have been delivered.” |
| 2:47–3:00 | Show the diagram. “Cognito identifies each user. Lambda enforces their permissions. DynamoDB commits stock, demand and reservations together.” State actual deployment status and close. |

The UI checks limits before sending. For a server rejection use the shortage test, or keep an older allocation dialog open in a second authenticated admin session, consume stock from the first, then submit the stale dialog and show the 409. Do not present client validation as proof of database concurrency.
