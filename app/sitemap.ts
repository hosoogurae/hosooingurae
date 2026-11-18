import type { MetadataRoute } from "next";
import { LISTINGS_PAGE_SIZE } from "./lib/listingPagination";
import { getAllListings } from "./lib/listings";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

// 요청할 때마다 DB에서 새로 만듭니다(캐시 없음).
//
// 예전엔 `revalidate = 3600`(1시간마다 재생성, ISR)이었는데, 프로덕션에서
// 2026-11-11 배포 시점 내용이 일주일 넘게 그대로 나가는 사고가 있었습니다
// (삭제된 매물 95건이 계속 나오고, 그 뒤 등록한 매물 15건은 빠짐). ISR
// 경로는 Supabase 조회(fetch)까지 Data Cache에 같이 저장되는 구조라 어느
// 한쪽만 멈춰도 옛 결과가 나갑니다. force-dynamic은 라우트 캐시를 끄고
// 모든 fetch를 no-store로 강제하므로(Next 문서: fetchCache='force-no-store'와
// 같음) 두 경로를 한 번에 없앱니다. sitemap은 크롤러만 가끔 요청해서 매번
// 조회해도 부담이 없습니다.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // getAllListings()의 기본값(includeDrafts 미지정)은 공개 조건(published +
  // 광고중/협의중)을 적용합니다 — 상세 페이지(getListingById)와 같은 함수
  // (app/lib/publicListingCondition.ts)라서 sitemap에 있는 매물 주소는
  // 상세 페이지에서도 열립니다.
  const listings = await getAllListings();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL!, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/listings`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/sise`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/sell`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/notices`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.1 },
  ];

  // /listings는 필터 없는 기본 목록을 페이지 단위(LISTINGS_PAGE_SIZE)로
  // 나눠 보여줍니다(app/listings/page.tsx 참고). 필터 조합까지 sitemap에
  // 넣으면 조합이 지나치게 많아지므로, 기본(필터 없음) 정렬의 목록
  // 페이지들만 넣습니다 — 이미 들고 있는 listings 배열 길이로 페이지 수를
  // 계산해서 추가 쿼리 없이 만듭니다. 1페이지는 위 staticPages의
  // "/listings"와 같은 주소라 2페이지부터만 추가합니다.
  const listingsTotalPages = Math.max(1, Math.ceil(listings.length / LISTINGS_PAGE_SIZE));
  const listingsPaginationPages: MetadataRoute.Sitemap = Array.from(
    { length: Math.max(0, listingsTotalPages - 1) },
    (_, index) => ({
      url: `${SITE_URL}/listings?page=${index + 2}`,
      changeFrequency: "daily",
      priority: 0.6,
    }),
  );

  const listingPages: MetadataRoute.Sitemap = listings.map((listing) => ({
    url: `${SITE_URL}/listings/${listing.id}`,
    // DB의 updated_at 그대로입니다(값이 없으면 lastmod를 아예 안 씁니다 —
    // 지금 시각 같은 추정값으로 채우지 않음).
    lastModified: listing.updatedAt ?? undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...listingsPaginationPages, ...listingPages];
}
