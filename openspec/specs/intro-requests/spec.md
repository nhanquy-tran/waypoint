# intro-requests Specification

## Purpose
Lets a student ask another for an introduction and reveals both emails only when the other accepts.

## Requirements

### Requirement: Students send intro requests to visible students
`send_intro_request` SHALL create a pending request from a student to another student with a visible LinkUp profile, with a topic of 1–80 characters and a message of at most 300, and SHALL refuse hidden or non-student recipients and the sender themselves with SQLSTATE 22023.

#### Scenario: send and refusals
File: `supabase/tests/intro-requests.test.ts`
- **GIVEN** students Minh, Lan (visible profile) and Tuan (hidden profile), and counselor Hoa
- **WHEN** Minh sends a request to Lan with topic `Science fair team`, then to Tuan, to Hoa and to himself
- **THEN** the request to Lan is pending and the other three fail with SQLSTATE 22023

#### Scenario: one open request per pair
File: `supabase/tests/intro-requests.test.ts`
- **GIVEN** Minh has a pending request to Lan
- **WHEN** Minh sends another to Lan, and Lan sends one to Minh
- **THEN** both fail with SQLSTATE 23505

### Requirement: Only the recipient answers
`answer_intro_request` SHALL let only the recipient of a pending request accept or decline it, and a declined request SHALL allow a new request between the pair.

#### Scenario: decline then ask again
File: `supabase/tests/intro-requests.test.ts`
- **GIVEN** Minh's pending request to Lan
- **WHEN** Minh tries to accept it, Lan declines it, and Minh sends a new request to Lan
- **THEN** Minh's answer fails with SQLSTATE 42501, the first request is declined, and the new one is pending

### Requirement: Emails only after acceptance
`intro_contact` SHALL return the other person's email to the sender and recipient of an accepted request, and SHALL fail with 42501 for pending or declined requests and for anyone else.

#### Scenario: before and after accepting
File: `supabase/tests/intro-requests.test.ts`
- **GIVEN** Minh's pending request to Lan and student Tuan
- **WHEN** Minh calls `intro_contact`, Lan accepts, then Minh, Lan and Tuan call `intro_contact`
- **THEN** the first call fails with 42501, Minh gets Lan's email, Lan gets Minh's email, and Tuan's call fails with 42501

### Requirement: Requests are private to the pair
Students SHALL see only requests they sent or received and SHALL not write the table directly.

#### Scenario: a third student
File: `supabase/tests/intro-requests.test.ts`
- **GIVEN** Minh's request to Lan
- **WHEN** Tuan selects intro requests and Minh updates his request's status directly
- **THEN** Tuan sees none and the update fails with SQLSTATE 42501
