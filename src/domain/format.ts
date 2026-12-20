/** «Июнь» → «июня» */
export function monthGen(label: string) {
  const l = label.toLowerCase()
  return l === 'август' ? 'августа' : l.replace(/ь$/, 'я')
}

/** «Июнь» → «июню» */
export function monthDat(label: string) {
  return label.toLowerCase().replace(/ь$/, 'ю')
}

/** 520 → «8 ч 40 мин» */
export function formatMinutes(total: number) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return m ? `${h} ч ${m} мин` : `${h} ч`
}

/** plural(5, ['контакт', 'контакта', 'контактов']) → «контактов» */
export function plural(n: number, forms: [string, string, string]) {
  const a = Math.abs(Math.round(n)) % 100
  const b = a % 10
  if (a > 10 && a < 20) return forms[2]
  if (b > 1 && b < 5) return forms[1]
  if (b === 1) return forms[0]
  return forms[2]
}

export const WARM_FORMS: [string, string, string] = ['тёплый контакт', 'тёплых контакта', 'тёплых контактов']
