import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const limits = atom({ plugin: 'kontingent', key: 'limits' } as const, [] as Limit[])
const isOpen = atom({ plugin: 'kontingent', key: 'isOpen' } as const, false)


const NAMES: Record<string, string> = {
  five_hour: '5 Std.',
  seven_day: 'Woche',
}

function remaining(resetsAt: string | undefined, now: number): string {
  if (!resetsAt) return ''
  const ms = Date.parse(resetsAt) - now
  if (!(ms > 0)) return 'jetzt'
  const min = Math.round(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  return d > 0 ? `${d} T ${h} h` : h > 0 ? `${h} h ${m} min` : `${m} min`
}

// Reset-Zeitpunkt in deutscher Ortszeit, z. B. "Mi 23.12. 13:00".
function resetAt(resetsAt: string | undefined, withDate: boolean): string {
  if (!resetsAt) return ''
  const date = new Date(resetsAt)
  try {
    const opts: Intl.DateTimeFormatOptions = withDate
      ? { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }
      : { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }
    return new Intl.DateTimeFormat('de-DE', opts).format(date).replace(',', '')
  } catch {
    const two = (n: number) => String(n).padStart(2, '0')
    const t = `${two(date.getHours())}:${two(date.getMinutes())}`
    return withDate ? `${two(date.getDate())}.${two(date.getMonth() + 1)}. ${t}` : t
  }
}

function levelColor(p: number) {
  return p >= 90 ? 'error' : p >= 70 ? 'warning' : 'success'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const usage = await $.session.usage()
    await update($, limits, () => usage.rateLimits.map(l => ({ ...l })))
    return result
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      await update($, limits, () => e.rateLimits.map(l => ({ ...l })))
    }
    return next(e)
  })

  // Fußzeile unter dem Eingabefeld: kleiner Klick-Text, Hover zeigt den Tooltip.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const list = (await read($, limits)).filter(l => l.kind in NAMES)
    if (list.length === 0) return next(e)

    const { Box, Text, Button } = $.ui.resolve(e)
    const open = await read($, isOpen)
    const toggle = () => update($, isOpen, v => !v)

    const label = open ? 'Kontingent ▾' : 'Kontingent ▴'

    const own = (
      <Button key="kontingent" plain onPress={toggle}>
        <Text color={levelColor(Math.max(...list.map(l => l.percentUsed)))}>{label}</Text>
      </Button>
    )

    if (e.props.modes.length === 0) return own
    return (
      <Box flexDirection="row" gap="sm">
        {await next(e)}
        {own}
      </Box>
    )
  })

  // Kasten: schwebt über dem Eingabefeld, nimmt keinen Platz ein (Zelle der Breite 0),
  // erscheint nach Klick auf "Kontingent" in der Fußzeile.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const list = (await read($, limits)).filter(l => l.kind in NAMES)
    if (list.length === 0 || !(await read($, isOpen))) return next(e)

    const now = await $.clock.now()
    const { Box, Text } = $.ui.resolve(e)
    const BAR = 16

    return (
      <Box width={0} height={0}>
        <Box
          position="absolute"
          anchor="above"
          right={0}
          flexDirection="column"
          paddingX={1}
          borderStyle="round"
          borderColor="promptBorder"
          backgroundColor="userMessageBackground"
        >
          {list.map(l => {
            const p = Math.max(0, Math.min(100, Math.round(l.percentUsed)))
            const isWeek = l.kind === 'seven_day'
            return (
              <Box key={l.kind} flexDirection="row" gap={1}>
                <Text dimColor>{(NAMES[l.kind] ?? '').padEnd(6)}</Text>
                <Box width={BAR} height={1} alignItems="center">
                  <Box width={BAR} height={0.4} backgroundColor="promptBorder">
                    <Box width={`${p}%`} height="100%" backgroundColor={levelColor(p)} />
                  </Box>
                </Box>
                <Text bold color={levelColor(p)}>{`${p} %`.padStart(5)}</Text>
                <Text dimColor>
                  {l.resetsAt
                    ? `Reset ${resetAt(l.resetsAt, isWeek)} (in ${remaining(l.resetsAt, now)})`
                    : ''}
                </Text>
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  })
}
