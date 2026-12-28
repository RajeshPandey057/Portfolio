---
title: 'Webhooks arrive twice, late, or never: a handler that copes'
seoTitle: 'Idempotent webhook handler with Postgres: retries, ordering, dead letters'
description: 'How I build webhook consumers that survive duplicates, retries and out-of-order events: one Postgres table to claim each event, a status code for each outcome, and a job that finds what never arrived.'
pubDate: 'Jan 6 2027'
heroImage: '../../assets/webhook-handler-cover.png'
heroImageAlt: 'One webhook event claimed once, then answered with 200, 429 or 500'
tags: ['backend', 'integrations', 'postgresql', 'reliability']
takeaways:
  - 'Claim each event in one atomic statement, with a lease, so a crashed worker does not block it forever.'
  - 'A status code is an instruction to the sender. Return an error only when trying again could help.'
  - 'Retries cannot recover an event that was never sent, so compare the two systems on a schedule.'
draft: true
---

A webhook looks like the easiest integration there is. Someone sends you a POST request, you save it, you return 200.

Then the same event arrives twice in the same second. An old update lands after a newer one. A bad record fails, gets sent again, and fails again, all night. I work on systems that sit between stores, payment providers and pharmacies, and most of the hard bugs I see there come down to one of these three.

This is the shape I use now. The code is a small example written for this post, not code from any employer.

## Claim the event before you do anything

Most senders promise to deliver an event at least once. That means twice is normal, and sometimes both copies arrive together.

The usual first attempt is "look up the ID, and if it is missing, process the event". Two copies arriving together both look, both find nothing, and both process. The check and the claim have to be one step, so I let the database do it:

```sql
create table webhook_events (
  source        text not null,
  event_id      text not null,
  status        text not null,  -- processing, done, failed, blocked
  attempts      int not null default 1,
  locked_until  timestamptz not null,
  last_error    text,
  primary key (source, event_id)
);
```

```sql
insert into webhook_events (source, event_id, status, locked_until)
values ($1, $2, 'processing', now() + interval '2 minutes')
on conflict (source, event_id) do update
  set status = 'processing',
      attempts = webhook_events.attempts + 1,
      locked_until = excluded.locked_until
  where webhook_events.status = 'failed'
     or (webhook_events.status = 'processing'
         and webhook_events.locked_until < now())
returning attempts;
```

If a row comes back, the event is yours. If nothing comes back, someone else has it or it is already finished.

The `locked_until` column is a lease. Without it, a worker that crashes halfway leaves the event in `processing` forever, and every retry is turned away as a duplicate. Set it longer than your slowest normal run.

One more detail: keep this record somewhere that reads its own writes at once. A search index usually shows new documents after a short delay, and duplicates arrive inside that delay.

## Finish in the same transaction as the work

A lease has a weak spot. A slow worker can lose its lease, a second worker can take over, and then the first one wakes up and finishes too.

So the business change and the `done` mark go in one transaction, and the mark checks that the attempt is still mine:

```sql
update webhook_events
set status = 'done'
where source = $1
  and event_id = $2
  and status = 'processing'
  and attempts = $3;
```

If this updates no rows, another worker owns the event, and I roll the whole transaction back.

This covers your own database. It does not cover a charge or an email you send along the way. For those, pass the event ID as an idempotency key if the other service supports one. If it does not, write the intent to a table in the same transaction and send it from there.

## The status code is an instruction

This is the part I used to get wrong. I thought of the response code as a report of what happened. The sender reads it as an order: 2xx means stop, and almost anything else means send it again.

Now picture an event that points to a subscription which belongs to a different account. No retry will fix that. If the handler throws and the framework turns it into a 500, you have asked for the same failure again and again until the sender gives up. The logs fill with errors, and the real ones hide among them.

So I decide what each outcome should ask for:

| What happened | Response | What the sender does |
| --- | --- | --- |
| Processed | `200` | Stops |
| Already processed | `200` | Stops |
| Another worker has it | `429` | Tries again later |
| Database down, timeout | `500` | Tries again later |
| Can never succeed | `200`, saved as `blocked` | Stops |

The `429` and the `500` lead to the same retry with most senders. I keep them apart for the people on call. A `429` is two copies meeting, which is expected. A `500` is something broken.

The last row feels wrong the first time you write it. You are answering "OK" to something that failed. But the message was received, and the problem is now yours, not the sender's. The condition is that a person finds out. A `blocked` row with no alert is a lost event with extra steps.

When I am not sure whether an error is permanent, I treat it as temporary. A few wasted retries cost less than a dropped event. A limit on attempts, with a dead-letter queue behind it, stops the ones I guessed wrong.

## Do not trust the order

"Paid" can arrive before "created". Yesterday's update can arrive after today's, especially when a retry is involved.

If the source gives you a version or an updated time, let the database refuse old news:

```sql
update orders
set status = $2, source_updated_at = $3
where id = $1
  and source_updated_at < $3;
```

If two changes can share the same timestamp, use a version number instead.

For the changes that matter most, such as moving a live subscription, I treat the event as a hint. It tells me something changed. I then read the current state from the source just before I commit. That costs one more API call, and it removes a whole group of bugs.

## Look for what never came

Everything so far handles events that arrive. Some do not. A webhook gets switched off in a settings page, an endpoint is down for longer than the sender keeps trying, or a deploy drops a route.

No handler can catch this, because it is never called. The answer is a scheduled job that asks the source what changed in the last day and compares it with what you have. I run the same kind of check in [billing migrations](/blog/zero-downtime-billing-migrations/), and I would build it before anything clever in the handler. It also tells you whether the rest of this post is working.

## Four tests worth writing

1. Send the same event twice at once. One change should be saved.
2. Stop the worker after the claim and before the commit. The event should finish after the lease ends.
3. Send the newer update first, then the older one. The newer one should stay.
4. Send an event that can never succeed. You should get a `200`, one `blocked` row, and an alert.

If those four pass, duplicates and retries stop being incidents. They become log lines.
