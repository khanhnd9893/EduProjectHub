const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'zip']
const MAX_FILE_SIZE = 100 * 1024 * 1024

export const FILE_RULE_TEXT = 'Định dạng PDF, DOC, DOCX, ZIP · tối đa 100 MB'

export function validateReportFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return 'Sai định dạng tệp. Chỉ chấp nhận PDF, DOC, DOCX hoặc ZIP.'
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return 'Tệp phải có dung lượng từ 1 byte đến 100 MB.'
  }
  return ''
}
