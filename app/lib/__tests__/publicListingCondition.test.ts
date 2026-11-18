import { describe, expect, it } from "vitest";
import {
  applyPublicListingCondition,
  PUBLIC_DEAL_STATUSES,
} from "../publicListingCondition";

/** Supabase 쿼리 빌더 대신, 어떤 조건이 붙었는지만 기록하는 가짜 빌더. */
function recordingQuery() {
  const calls: Array<[string, string, unknown]> = [];
  const query = {
    calls,
    eq(column: string, value: unknown) {
      calls.push(["eq", column, value]);
      return query;
    },
    in(column: string, values: unknown[]) {
      calls.push(["in", column, values]);
      return query;
    },
  };
  return query;
}

describe("applyPublicListingCondition", () => {
  it("공개(published) + 광고중/협의중 조건만 붙인다", () => {
    const query = recordingQuery();
    applyPublicListingCondition(query);
    expect(query.calls).toEqual([
      ["eq", "status", "published"],
      ["in", "deal_status", ["advertising", "negotiating"]],
    ]);
  });

  it("계약완료·보류는 공개 대상이 아니다", () => {
    expect(PUBLIC_DEAL_STATUSES).not.toContain("completed");
    expect(PUBLIC_DEAL_STATUSES).not.toContain("hold");
  });
});
