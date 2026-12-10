---
title: Protecting blocks
---

**Planned design; not in the public game.** A player places two special Protection blocks at opposite corners of a rectangular 3D region. Once the second is placed, the server calculates the inclusive X, Y, and Z bounds and protects every block inside. The owner can name the region and use commands to grant or remove access. Another player's region cannot overlap it. Spawn can use the same protection rules, with separately managed access.

For inclusive corners `(x1, y1, z1)` and `(x2, y2, z2)`, the volume is `(|x2-x1|+1) × (|y2-y1|+1) × (|z2-z1|+1)` blocks. Server-side checks must confirm that both anchors can be placed, the entire box is inside the world, and the proposed region does not intersect another protected region. Adjacent boxes may share a face boundary only if no block belongs to both. Removing an anchor must not silently drop protection; region deletion should be an explicit owner or moderator action.

## Daily cost proposal

A charge is due when the region is created and every 24 hours afterward, based on the total protected block volume across the account's regions. The first roughly 1,000 blocks cost about one MINE point each per day. Marginal cost then rises gradually, with a ceiling around ten points per additional block. These numbers are **provisional**; the curve, billing unit, grace period, and maximum region size need an economy test before launch. A 10 × 10 × 10 box is already 1,000 blocks, so even the entry tier could cost 1,000 points per day.

The intended implementation should quote the exact next charge before activation, show the next billing time, and require a funded balance or explicit payment authorization. A failed daily charge needs a visible grace period and a clearly stated expiry rule; a wallet cannot be charged without authorization. A prepaid off-chain balance backed by confirmed token deposits could avoid one on-chain transaction per region per day. The operator must define withdrawal, refund, and accounting rules before that approach goes live.

## Current prototype

The existing local native prototype uses `/town` to claim X/Z land columns through all heights after a **one-time** wallet purchase. It supports town members and overlap rejection in local tests. It does **not** place corner Protection blocks, bill 3D volume, or collect daily tax. See the [current town protocol](https://github.com/cupOJoseph/minemine/blob/main/docs/TOWNS.md) and [roadmap](https://github.com/cupOJoseph/minemine/blob/main/docs/ROADMAP.md).
