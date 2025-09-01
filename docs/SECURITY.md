# Security Considerations

The `voting.clar` contract follows Stacks and Clarity best practices.

## Threat Model
- **Replay / Double Voting**: prevented by tracking votes in the `voted` map.
- **Deadline Manipulation**: deadlines use block height, which is tamper-resistant.
- **Reentrancy**: Clarity language does not allow arbitrary reentrancy.
- **Unchecked Input**: string length is bounded; invalid IDs return errors.
- **Closed Proposals**: once closed, proposals cannot be modified.

## Error Codes
- `u101`: proposal not found
- `u102`: invalid duration
- `u103`: ended but not finalized
- `u104`: already closed
- `u105`: already voted

## Checklist
- [x] All state changes gated by conditions
- [x] Inputs validated and bounded
- [x] No external contract calls in sensitive logic
- [x] Explicit error codes for every failure case
- [x] Unit tests covering normal and edge cases

## Recommendations
- Review contract before mainnet deployment
- Use testnet deployment for dry runs
- Keep deployer keys secure