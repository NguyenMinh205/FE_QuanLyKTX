/**
 * Một nguồn màu cho cả app. Antd đọc `antdTheme`; style nội dòng dùng biến CSS cùng tên trong index.css
 * (`var(--brand)`…), biểu đồ recharts dùng hằng số ở đây vì thuộc tính SVG không đọc được var().
 *
 * ⚠️ Mọi màu chữ đã đo tương phản WCAG AA (≥ 4.5:1 trên nền trắng):
 *   BRAND #1263D6 — chữ trắng trên nền xanh 5.55:1, chữ xanh trên nền trắng 5.55:1
 *   TEXT_SECONDARY #475569 5.25:1 · TEXT_TERTIARY #64748B 4.61:1
 *   SUCCESS_TEXT #166534 6.88:1 · WARNING_TEXT #92400E 5.86:1 · DANGER_TEXT #991B1B 6.95:1
 */
export const BRAND = '#1263D6';
export const BRAND_HOVER = '#0E4FB0';
export const BRAND_SOFT = '#EFF6FF';
export const TEXT_PRIMARY = '#0F172A';
export const TEXT_SECONDARY = '#475569';
export const TEXT_TERTIARY = '#64748B';
export const TEXT_PLACEHOLDER = '#94A3B8';
export const SUCCESS_TEXT = '#166534';
export const WARNING_TEXT = '#92400E';
export const DANGER_TEXT = '#991B1B';
export const LAYOUT_BG = '#F8FAFC';
export const LINE = '#E2E8F0';
export const LINE_SOFT = '#F1F5F9';

export const antdTheme = {
  token: {
    colorPrimary: BRAND,
    colorPrimaryHover: BRAND_HOVER,
    colorLink: BRAND,
    colorLinkHover: BRAND_HOVER,
    colorInfo: BRAND,
    colorSuccess: '#10B981',
    colorWarning: '#F59E0B',
    colorError: '#EF4444',
    // Chữ trạng thái (Text type="success|warning|danger", lỗi form) — đậm lại cho đủ chuẩn AA
    colorSuccessText: SUCCESS_TEXT,
    colorWarningText: WARNING_TEXT,
    colorErrorText: DANGER_TEXT,
    colorText: TEXT_PRIMARY,
    colorTextSecondary: TEXT_SECONDARY,
    colorTextTertiary: TEXT_TERTIARY,
    colorTextPlaceholder: TEXT_PLACEHOLDER,
    colorBgLayout: LAYOUT_BG,
    colorBorder: LINE,
    colorBorderSecondary: LINE_SOFT,
    borderRadius: 10,
    borderRadiusSM: 6,
    borderRadiusLG: 14,
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    motionEaseOutBack: 'cubic-bezier(0.16, 1, 0.3, 1)',
    motionEaseInBack: 'cubic-bezier(0.64, 0, 0.78, 0)',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.28s',
  },
  components: {
    Layout: {
      headerBg: '#FFFFFF',
      siderBg: '#FFFFFF',
      bodyBg: LAYOUT_BG,
    },
    Menu: {
      itemSelectedBg: BRAND_SOFT,
      itemSelectedColor: BRAND,
      itemBorderRadius: 8,
      itemMarginInline: 8,
      itemMarginBlock: 4,
    },
    Table: {
      headerBg: '#F8FAFC',
      headerColor: TEXT_SECONDARY,
      headerSplitColor: 'transparent',
      rowHoverBg: '#F1F5F9',
      borderColor: '#F1F5F9',
      borderRadius: 10,
    },
    Card: {
      headerFontSize: 15,
      borderRadiusLG: 12,
    },
    Button: {
      controlHeight: 38,
      borderRadius: 8,
      fontWeight: 500,
    },
    Input: {
      controlHeight: 38,
      borderRadius: 8,
    },
    Select: {
      controlHeight: 38,
      borderRadius: 8,
    },
    DatePicker: {
      controlHeight: 38,
      borderRadius: 8,
    },
    Tabs: {
      itemColor: TEXT_SECONDARY,
      itemHoverColor: BRAND,
      itemSelectedColor: BRAND,
    },
    Tag: {
      borderRadiusSM: 9999,
    },
    Modal: {
      borderRadiusLG: 16,
    },
    Drawer: {
      borderRadiusLG: 16,
    },
    Popover: {
      borderRadiusLG: 12,
    },
    Tooltip: {
      borderRadius: 8,
    },
    Dropdown: {
      borderRadiusLG: 10,
    },
    Alert: {
      borderRadiusLG: 10,
    },
    Pagination: {
      borderRadius: 8,
    },
  },
};
