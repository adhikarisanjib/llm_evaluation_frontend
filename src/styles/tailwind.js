export const cx = (...classes) => classes.filter(Boolean).join(' ');

const buttonBase = "inline-flex cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-[10px] border font-[650] no-underline [transition:.18s_ease] disabled:cursor-not-allowed disabled:opacity-[.55]";

const buttonVariants = {
  primary: "border-transparent bg-[linear-gradient(145deg,#7c8cff,#675ee5)] text-white shadow-[0_8px_22px_rgba(124,140,255,.19)] hover:-translate-y-px hover:brightness-[1.08]",
  secondary: "border-[#293a54] bg-[#111d2e] text-[#dbe6f5] hover:bg-[#17253a]",
  ghost: "border-[#27364d] bg-transparent text-[#b9c7da] hover:bg-[#17253a]",
};

export function buttonClass(variant = 'secondary', small = false) {
  const size = small ? "px-[9px] py-[6px] text-[11px]" : "px-[13px] py-[9px] text-[13px]";
  return cx(buttonBase, size, buttonVariants[variant]);
}

export const iconButtonClass = "grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border border-[#20314b] bg-[#101b2c] text-inherit [transition:.18s_ease]";

export const cardBaseClass = "rounded-[18px] border border-[#20314b] bg-[linear-gradient(180deg,rgba(15,27,45,.96),rgba(12,23,39,.96))] shadow-[0_10px_32px_rgba(0,0,0,.12)]";

const badgeBase = "inline-flex items-center rounded-full border px-2 py-1 text-[9px] font-[750] tracking-[.02em]";
const badgeVariants = {
  success: "border-[rgba(52,211,153,.22)] bg-[rgba(52,211,153,.09)] text-[#72e6bd]",
  danger: "border-[rgba(251,113,133,.2)] bg-[rgba(251,113,133,.09)] text-[#ff9bad]",
  warning: "border-[rgba(251,191,36,.2)] bg-[rgba(251,191,36,.09)] text-[#f7cc5c]",
  info: "border-[rgba(56,189,248,.2)] bg-[rgba(56,189,248,.09)] text-[#75d3fa]",
  neutral: "border-[#263852] bg-[#152136] text-[#a7b5c8]",
};

export function badgeClass(tone = 'neutral') {
  return cx(badgeBase, badgeVariants[tone] || badgeVariants.neutral);
}

const noticeBase = "mb-[17px] rounded-[11px] border px-[14px] py-[11px] text-[12px]";
const noticeVariants = {
  default: "border-[#20314b] bg-[#101c2d] text-[#b8c5d8]",
  success: "border-[rgba(52,211,153,.25)] bg-[rgba(52,211,153,.06)] text-[#8ee9c9]",
  danger: "border-[rgba(251,113,133,.25)] bg-[rgba(251,113,133,.06)] text-[#fba1af]",
};
export function noticeClass(tone = 'default') {
  return cx(noticeBase, noticeVariants[tone]);
}

export const fieldLabelClass = "flex flex-col gap-1.5";
export const fieldLabelTextClass = "text-[10px] font-bold text-[#9cadc3]";
export const fieldSmallClass = "font-normal text-[#64748b]";
export const inputClass = "w-full rounded-[9px] border border-[#263852] bg-[#0a1525] px-[11px] py-[10px] text-[12px] text-[#dce7f5] outline-none focus:border-[#6677d9] focus:shadow-[0_0_0_3px_rgba(124,140,255,.09)]";

export const tableClass = "w-full min-w-[720px] border-collapse [&_th]:border-b [&_th]:border-[#20314b] [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:text-[10px] [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-[.08em] [&_th]:text-[#74869f] [&_td]:border-b [&_td]:border-[rgba(32,49,75,.68)] [&_td]:px-4 [&_td]:py-[13px] [&_td]:text-[12px] [&_td]:text-[#b8c5d8] [&_tbody_tr:last-child_td]:border-b-0 [&_tbody_tr:hover]:bg-[rgba(124,140,255,.025)]";

export const sectionHeadingClass = "mb-4 flex items-start justify-between gap-[18px] [&_h2]:mb-1 [&_h2]:mt-0 [&_h2]:text-[16px] [&_h2]:tracking-[-.015em] [&_p]:m-0 [&_p]:text-[12px] [&_p]:text-[#8fa0b8]";
export const textLinkClass = "text-[12px] font-[650] text-[#9aa7ff] no-underline [transition:.18s_ease] hover:text-[#bdc4ff]";
export const tablePrimaryClass = "font-[650] text-[#e1e9f5]";
export const tableSecondaryClass = "mt-[3px] text-[10px] text-[#8fa0b8]";
export const tableEmptyClass = "p-[34px]! text-center! text-[#8fa0b8]";
