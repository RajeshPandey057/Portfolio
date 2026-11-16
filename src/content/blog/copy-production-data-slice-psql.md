---
title: 'Reproduce a production bug locally: copy a slice of related rows with psql'
seoTitle: 'Copy a slice of related PostgreSQL rows between databases with psql \copy'
description: 'A simple, repeatable way to move a handful of related records between PostgreSQL databases using three plain scripts: export, restore and clean-up, with the ordering rules and the data-privacy cautions that matter.'
pubDate: 'Nov 24 2026'
heroImage: '../../assets/psql-slice-cover.png'
heroImageAlt: 'A few related rows moving from one database to another through CSV files'
tags: ['postgresql', 'debugging', 'data', 'backend']
takeaways:
  - 'Export only the rows tied to a few reference IDs, including child tables reached through their parent key, instead of dumping whole tables.'
  - 'Keep three plain scripts: export, restore and delete, so the whole round trip is repeatable and reversible.'
  - 'Delete in child-first order, and mask personal data before it leaves production.'
draft: true
---

Some bugs only show up with real data. A batch job miscalculates for one particular record. A report disagrees with the source system for three invoices. You cannot reproduce it with test fixtures, and you do not want to restore a whole production database to your laptop to look at ten rows.

In my Java days I handled this with three small text files and `psql`. It is not clever, which is why it kept working. This post explains the pattern with a made-up schema.

## The idea

Pick a handful of reference IDs, for example ten order numbers that show the bug. Then:

1. **Export** every row connected to those IDs, from every related table, into CSV files.
2. **Restore** those CSV files into the target database.
3. **Delete** the same rows when you are done, so the environment goes back to how you found it.

Three scripts, one list of IDs. Because the same list appears in all three, the round trip is symmetrical.

## Step 1: export with `\copy`

`\copy` is a `psql` meta-command that runs the `COPY` on the client side. The file is written on the machine running `psql`, not on the database server, so you do not need file access on the server. That is what makes it practical when you are connecting to a remote database.

For the parent table, filter by your reference IDs:

```sql
\copy (
  select order_id, order_ref, status, total
  from public.orders
  where order_ref in ('A-1001', 'A-1002', 'A-1003')
) TO 'C:/work/db/orders.csv' DELIMITER ',' CSV HEADER
```

For child tables that do not carry the reference ID themselves, reach them through the parent key with a subquery:

```sql
\copy (
  select log_id, order_id, field_name, prior_value, current_value
  from public.order_audit_log
  where order_id in (
    select order_id from public.orders
    where order_ref in ('A-1001', 'A-1002', 'A-1003')
  )
) TO 'C:/work/db/order_audit_log.csv' DELIMITER ',' CSV HEADER
```

Use `CSV HEADER` so each file is readable and self-describing. Name the columns explicitly. Do not use `select *`.

## Step 2: restore with explicit columns

On the target database, `\copy ... FROM` loads the file back. List the columns in the same order as the export:

```sql
\copy public.orders (order_id, order_ref, status, total)
  FROM 'C:/work/db/orders.csv' DELIMITER ',' CSV HEADER
```

Naming the columns matters for two reasons. It survives column order differences between databases, and it fails loudly if the target schema has drifted from the source, which is usually exactly what you want to find out.

If your tables have foreign keys, restore parents before children.

## Step 3: delete in the right order

When you are done, remove the same rows. The ordering rule is the reverse of restore: children first, so you do not violate a foreign key, and any table you reach through a subquery on its parent must be deleted before that parent.

```sql
delete from public.order_audit_log
 where order_id in (
   select order_id from public.orders
   where order_ref in ('A-1001', 'A-1002', 'A-1003')
 );

delete from public.orders
 where order_ref in ('A-1001', 'A-1002', 'A-1003');
```

Notice the audit log is deleted first. If you delete `orders` first, the subquery finds nothing and the child rows are left behind as orphans.

## Rules I follow

- **One list of IDs, pasted into all three scripts.** Change it in one place and you will forget the others. I keep it at the top of each file as a comment so I can see they match.
- **Run the delete in a transaction first.** Wrap it in `begin;`, check the row counts, then `commit;` or `rollback;`.
- **Check counts after every step.** The number of exported rows, restored rows and deleted rows should line up with what you expect.
- **Never run the delete against the source.** Triple-check which connection you are on. A script that deletes the rows you just exported is dangerous in the wrong database.

## The privacy part

This pattern is easy, which makes it easy to misuse. Production tables often hold personal data: names, emails, phone numbers, addresses, partial card details. Moving it into a development database is exactly the kind of thing compliance rules exist to prevent.

Before you export:

- Check whether you are allowed to move that data at all, and to where.
- Leave sensitive columns out of the `select`, or replace them with masked values in the query itself (for example, `'user' || order_id || '@example.com'`).
- Delete the CSV files when you are finished. They are copies of production data sitting in a folder.

Often you can reproduce a bug with the financial and state columns alone, and you never needed the personal ones.

## When this is the wrong tool

- If you need a large or statistically representative dataset, use a proper masked snapshot or a subsetting tool.
- If the bug depends on data spread across many tables you have not mapped, start by mapping them. A missing table gives you a restore that works and a bug that does not reproduce.
- If you need this regularly, turn the scripts into a small parameterised tool, with the IDs as an argument instead of text pasted in three places.

## Why I still like it

Three text files, no extra tooling and no server access. You can read every line, review it with a colleague and run it again next month. For debugging, a boring and repeatable process beats a clever one.

For a larger-scale version of the same care, read [Zero-downtime subscription migration: WooCommerce to Stripe](/blog/zero-downtime-billing-migrations/).
