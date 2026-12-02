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
