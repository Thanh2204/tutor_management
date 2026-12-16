export const DIFFICULTY_META: Record<
  string,
  { label: string; short: string; badgeClass: string }
> = {
  NHAN_BIET: {
    label: "Nhận biết",
    short: "NB",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  THONG_HIEU: {
    label: "Thông hiểu",
    short: "TH",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  VAN_DUNG: {
    label: "Vận dụng",
    short: "VD",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  VAN_DUNG_CAO: {
    label: "Vận dụng cao",
    short: "VDC",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const QUESTION_TYPE_META: Record<string, { label: string; badgeClass: string }> = {
  TRAC_NGHIEM: { label: "Trắc nghiệm 4 lựa chọn", badgeClass: "bg-blue-50 text-[#123b6d]" },
  DUNG_SAI: { label: "Đúng / Sai", badgeClass: "bg-indigo-50 text-indigo-700" },
  TRA_LOI_NGAN: { label: "Trả lời ngắn", badgeClass: "bg-cyan-50 text-cyan-800" },
  DIEN_KET_QUA: { label: "Điền kết quả", badgeClass: "bg-teal-50 text-teal-800" },
  DIEN_KHUYET: { label: "Điền khuyết công thức", badgeClass: "bg-sky-50 text-sky-800" },
  TU_LUAN: { label: "Tự luận", badgeClass: "bg-purple-50 text-purple-700" },
  THUC_TE: { label: "Bài toán thực tế", badgeClass: "bg-emerald-50 text-emerald-700" },
  CHUNG_MINH: { label: "Chứng minh", badgeClass: "bg-violet-50 text-violet-700" },
  TIM_LOI_SAI: { label: "Tìm lỗi sai trong lời giải", badgeClass: "bg-rose-50 text-rose-700" },
  HOAN_THIEN: { label: "Hoàn thiện các bước giải", badgeClass: "bg-amber-50 text-amber-800" },
};
