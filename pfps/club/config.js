/**
 * 國小課後社團點名與動態追蹤系統 — 跨校通用設定檔
 * 未來跨校複製或本校正式上線時，僅須修改本檔設定：
 *   1. GAS_API_URL 留空時，自動進入「互動示範模式」（使用虛構測試名單，零真實個資）。
 *   2. 填入部署完成之 GAS 網頁應用程式網址後，即自動切換為正式連線模式。
 */
window.CLUB_TRACK_CONFIG = {
  SCHOOL_NAME: '彭福國民小學',
  SYSTEM_TITLE: '課後社團點名與動態追蹤系統',
  TERM_LABEL: '115學年度第1學期',
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbw36d2zStEM76hfPI3WK-ZK2EUb1ZEnxIsgkMawtxBv2WuPIDGDZxMn2O8KnnmZxNiP9g/exec',
  DEMO_MODE_ENABLED: true,
  LEAVE_PHONE: '86866589 轉 704',
  POLL_SECONDS: 15,
  IDLE_LOGOUT_MINUTES: 30,
  GOING_OVERDUE_MINUTES: 10
};
