"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

// 사무소에서 관리자 화면(/admin)을 하루에도 여러 번 열기 때문에 그대로
// 집계하면 방문 수가 부풀려집니다. 공식 문서의 beforeSend 방식대로
// /admin 경로 이벤트는 null을 반환해 전송하지 않습니다.
// (beforeSend는 함수라서 서버 컴포넌트인 루트 layout에서 직접 넘길 수
// 없으므로 이 클라이언트 컴포넌트로 감쌉니다.)
function isAdminPath(url: string): boolean {
  try {
    const { pathname } = new URL(url);
    return pathname === "/admin" || pathname.startsWith("/admin/");
  } catch {
    return false;
  }
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (isAdminPath(event.url)) return null;
  return event;
}

export function VercelAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
