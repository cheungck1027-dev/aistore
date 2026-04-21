import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 格式化港幣金額 */
export function formatPrice(amount: number, currency = 'HKD') {
  if (amount === 0) return '免費'
  return new Intl.NumberFormat('zh-HK', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount)
}

/** 計算創作者收入（扣除平台10%） */
export function calcCreatorRevenue(amount: number, commissionRate = 0.10) {
  return amount * (1 - commissionRate)
}

/** 格式化數字（大數字縮寫）*/
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

/** 生成 URL slug */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

/** 截斷文字 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}

/** 格式化相對時間（廣東話）*/
export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const diff = Date.now() - d.getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours   = Math.floor(diff / 3_600_000)
  const days    = Math.floor(diff / 86_400_000)

  if (minutes < 1)  return '剛剛'
  if (minutes < 60) return `${minutes} 分鐘前`
  if (hours < 24)   return `${hours} 小時前`
  if (days < 30)    return `${days} 天前`
  return d.toLocaleDateString('zh-HK')
}
