# Simple Voting System — Contract Guide

This document describes the Clarity contract `contracts/voting.clar`.

## Overview
- Purpose: provide a simple yes/no voting system directly on-chain.
- Multiple proposals can be created.
- Each proposal has:
  - Title, description
  - Start block height, end block height
  - Yes/No vote counters
  - Closed status
- Each account can vote only once per proposal.

## Data Structures
- **proposals (map)**: stores `{ proposer, title, description, start-height, end-height, yes, no, closed }`
- **voted (map)**: tracks `{ id, voter } → { seen: true }`
- **last-id (var)**: increments to assign unique proposal IDs.

## Public Functions

### `create-proposal`
```clarity
(define-public (create-proposal
  (title (string-utf8 100))
  (description (string-utf8 500))
  (duration uint)
) (response uint uint))