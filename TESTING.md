# AquaTrack Test Records

Tested locally with `npm run dev`. Each row is marked Pass or Fail, with notes if something was different.

## 1. Role access

Date tested: December 2, 2026. Accounts used: logged out, Venice Everdeen (customer), Test Staff (staff), Test Delivery (delivery). Result: 22 of 22 checks passed.

| #   | Account                    | Address          | Expected                                  | Result |
| --- | -------------------------- | ---------------- | ----------------------------------------- | ------ |
| 1   | Logged out                 | /customer        | Sent to the login page                    | Pass   |
| 2   | Logged out                 | /staff           | Sent to the login page                    | Pass   |
| 3   | Logged out                 | /delivery        | Sent to the login page                    | Pass   |
| 4   | Logged out                 | /api/faq         | An unauthorized (401) message and no data | Pass   |
| 5   | Customer (Venice Everdeen) | /customer        | Catalog opens                             | Pass   |
| 6   | Customer (Venice Everdeen) | /staff           | Page is not shown                         | Pass   |
| 7   | Customer (Venice Everdeen) | /staff/inventory | Page is not shown                         | Pass   |
| 8   | Customer (Venice Everdeen) | /staff/faq       | Page is not shown                         | Pass   |
| 9   | Customer (Venice Everdeen) | /staff/chat-logs | Page is not shown                         | Pass   |
| 10  | Customer (Venice Everdeen) | /staff/sales     | Page is not shown                         | Pass   |
| 11  | Customer (Venice Everdeen) | /delivery        | Page is not shown                         | Pass   |
| 12  | Staff (Test Staff)         | /staff           | Incoming orders page opens                | Pass   |
| 13  | Staff (Test Staff)         | /staff/inventory | Page opens                                | Pass   |
| 14  | Staff (Test Staff)         | /staff/faq       | Page opens                                | Pass   |
| 15  | Staff (Test Staff)         | /staff/chat-logs | Page opens                                | Pass   |
| 16  | Staff (Test Staff)         | /staff/sales     | Page opens                                | Pass   |
| 17  | Staff (Test Staff)         | /delivery        | Page is not shown                         | Pass   |
| 18  | Staff (Test Staff)         | /customer        | Page is not shown                         | Pass   |
| 19  | Delivery (Test Delivery)   | /delivery        | Delivery list opens                       | Pass   |
| 20  | Delivery (Test Delivery)   | /staff           | Page is not shown                         | Pass   |
| 21  | Delivery (Test Delivery)   | /staff/sales     | Page is not shown                         | Pass   |
| 22  | Delivery (Test Delivery)   | /customer        | Page is not shown                         | Pass   |

## 2. Price and stock

Date tested: December 2, 2026. The status buttons (confirm, preparing, ready for pickup, completed, assign delivery, out for delivery, delivered) were tested when the staff and delivery pages were built and are not repeated here. This section checks the price and the stock rules with two orders. Result: 8 of 8 checks passed.

Product used (the same refill product in both orders): 5-Gallon Water Refill (Round Dispenser Container), price 100 pesos

Stock before testing (S0): TYPE-S0-HERE

Order A (pickup) #7353CE5C, Order B (delivery) #5859F1B0

| #   | Account    | Action                                                                                           | Expected                                                                | Result |
| --- | ---------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------ |
| 1   | Test Staff | Open /staff/inventory and write down the stock of the product above as S0                        | Stock number is shown                                                   | Pass   |
| 2   | Venice     | Place Order A: pickup, 1 of the product                                                          | Order opens as Pending; total equals the product price; no delivery fee | Pass   |
| 3   | Venice     | Place Order B: delivery, 1 of the same product, date tomorrow, any slot, address and valid phone | Order opens as Pending; total equals the product price plus 30 pesos    | Pass   |
| 4   | Venice     | Open Order A and click Cancel order                                                              | Status becomes Cancelled                                                | Pass   |
| 5   | Venice     | Look at Order A again                                                                            | No Cancel button is shown                                               | Pass   |
| 6   | Test Staff | Open /staff/inventory                                                                            | Stock is S0 minus 1 (B reserved one, A was cancelled and returned)      | Pass   |
| 7   | Test Staff | Open Order B and click Reject, type the reason "Test rejection"                                  | Status becomes Rejected and the reason is shown                         | Pass   |
| 8   | Test Staff | Open /staff/inventory                                                                            | Stock is back to S0 (the rejected unit was returned)                    | Pass   |
