import { describe, it, expect } from "vitest";
import { Cl } from "@stacks/transactions";

// Hesapları sürümden bağımsız güvenli almak için yardımcı:
function getAcc(accounts: any, key: string) {
  return (accounts && (accounts[key] ?? accounts.get?.(key))) || undefined;
}
function addr(acc: any): string {
  // Bazı sürümlerde {address: "..."} şeklinde, bazılarında direkt string olabilir
  return typeof acc === "string" ? acc : acc?.address;
}

describe("Simple Voting System", () => {
  it("create -> vote yes/no -> finalize", () => {
    // @ts-expect-error - simnet global (clarinet env enjekte eder)
    const accounts = simnet.getAccounts();

    const deployer = getAcc(accounts, "deployer");
    const alice    = getAcc(accounts, "wallet_1");
    const bob      = getAcc(accounts, "wallet_2");

    // Hesaplar gerçekten geldi mi?
    expect(deployer).toBeDefined();
    expect(alice).toBeDefined();
    expect(bob).toBeDefined();

    const deployerAddr = addr(deployer);
    const aliceAddr    = addr(alice);
    const bobAddr      = addr(bob);

    expect(typeof deployerAddr).toBe("string");
    expect(typeof aliceAddr).toBe("string");
    expect(typeof bobAddr).toBe("string");

    // 1) create proposal
    // @ts-expect-error - simnet global
    const create = simnet.callPublicFn(
      "voting",
      "create-proposal",
      [Cl.stringUtf8("Title"), Cl.stringUtf8("Desc"), Cl.uint(5)],
      deployerAddr
    );
    expect(create.result).toBeOk(Cl.uint(0));

    // 2) alice YES
    // @ts-expect-error
    const yes = simnet.callPublicFn(
      "voting",
      "vote",
      [Cl.uint(0), Cl.bool(true)],
      aliceAddr
    );
    expect(yes.result).toBeOk(Cl.bool(true));

    // 3) alice double-vote -> err u105
    // @ts-expect-error
    const twice = simnet.callPublicFn(
      "voting",
      "vote",
      [Cl.uint(0), Cl.bool(false)],
      aliceAddr
    );
    expect(twice.result).toBeErr(Cl.uint(105));

    // 4) bob NO
    // @ts-expect-error
    const no = simnet.callPublicFn(
      "voting",
      "vote",
      [Cl.uint(0), Cl.bool(false)],
      bobAddr
    );
    expect(no.result).toBeOk(Cl.bool(true));

    // 5) deadline'ı geç
    // @ts-expect-error
    simnet.mineEmptyBlock(5);

    // 5.a) finalize ETMEDEN sonra oy denemesi -> ERR-ENDED (u103)
    // @ts-expect-error
    const afterButNotFinalized = simnet.callPublicFn(
      "voting",
      "vote",
      [Cl.uint(0), Cl.bool(true)],
      bobAddr
    );
    expect(afterButNotFinalized.result).toBeErr(Cl.uint(103));

    // 6) finalize
    // @ts-expect-error
    const fin = simnet.callPublicFn(
      "voting",
      "finalize",
      [Cl.uint(0)],
      deployerAddr
    );
    expect(fin.result).toBeOk(Cl.bool(true));

    // 7) finalize SONRASI oy -> ERR-CLOSED (u104)
    // @ts-expect-error
    const after = simnet.callPublicFn(
      "voting",
      "vote",
      [Cl.uint(0), Cl.bool(true)],
      bobAddr
    );
    expect(after.result).toBeErr(Cl.uint(104));
  });
});