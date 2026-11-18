import type { DealStatus, ListingStatus } from "../data/listings";

/**
 * "손님에게 보여도 되는 매물"의 단일 정의입니다: 공개(published) +
 * 광고중/협의중. 계약완료(completed)·보류(hold)는 status가 published여도
 * 제외합니다 — 관리자가 status를 따로 안 바꿔도 거래가 끝났거나 보류된
 * 매물이 계속 광고되는 사고를 막기 위함입니다.
 *
 * 공개 목록(getAllListings/getListingsPage → /listings, sitemap.xml)과
 * 상세(getListingById → /listings/[id])가 모두 이 함수 하나를 씁니다.
 * 예전엔 두 곳에 같은 조건이 따로 적혀 있어서, 한쪽만 바뀌면 sitemap에는
 * 있는데 상세는 404인 주소가 생길 수 있었습니다.
 */
export const PUBLIC_LISTING_STATUS: ListingStatus = "published";
export const PUBLIC_DEAL_STATUSES: readonly DealStatus[] = ["advertising", "negotiating"];

export function applyPublicListingCondition<
  Q extends {
    eq(column: string, value: unknown): Q;
    in(column: string, values: unknown[]): Q;
  },
>(query: Q): Q {
  return query
    .eq("status", PUBLIC_LISTING_STATUS)
    .in("deal_status", [...PUBLIC_DEAL_STATUSES]);
}
