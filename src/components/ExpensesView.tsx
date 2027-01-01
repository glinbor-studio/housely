import { RADIUS, SIZE, SURFACE_SHADOW } from '../theme'
import { UNKNOWN_PERSON_COLOR } from '../domain/palette'
import { BalanceBars, PaymentFlows } from './ExpenseCharts'
import { ShareButton } from './ShareButton'
import { useRef, useState, type ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { m } from 'motion/react'
import { FADE } from '../motion'
import { formatDay } from '../domain/dates'
import { balances, settlementPayments, type Expense, type Payment } from '../domain/expenses'
import { formatEuros } from '../domain/money'
import { useTranslation } from '../i18n/useTranslation'
import { EmptyState } from './EmptyState'
import { ExpenseForm, type ExpenseDraft } from './ExpenseForm'
import { useLayer, type LayerProps } from './useLayer'
import { alpha } from '@mui/material/styles'
import { ExpenseIcon } from './ExpenseIcon'
import { EditIcon, TrashIcon } from './icons'
import { Group, MascotSays, PageBand, PageSheet, SectionLabel } from './Page'
import { PersonAvatar } from './PersonAvatar'

interface ExpensesViewProps extends LayerProps {
  // The name of the flat and its menus, at the top of the band
  header?: ReactNode
  expenses: Expense[]
  people: Array<{ id: string; name: string; color: string }>
  currentMemberId: string
  // Local calendar date of today, YYYY-MM-DD
  today: string
  busy: boolean
  error: string | null
  // When set, the shared summary mentions the closing date of the period
  periodCloseDate?: string
  flatName?: string
  // Each resolves to whether it was saved
  onAdd: (draft: ExpenseDraft) => Promise<boolean>
  onEdit: (expense: Expense, draft: ExpenseDraft) => Promise<boolean>
  onPay: (payment: Payment) => Promise<boolean>
  onDelete: (expenseId: string) => void
}

type Mode = { kind: 'list' } | { kind: 'adding' } | { kind: 'editing'; expense: Expense }

// How many expenses show before "see all"
const MAX_EXPENSES_SHOWN = 3
const SETTLE_LAYER = 'settle'

// A surface on the sheet for what is not a list of rows of its own (the balances, the payments)
const surface = {
  borderRadius: `${RADIUS.large}px`,
  boxShadow: SURFACE_SHADOW,
  px: 2,
  py: 0.5,
} as const

// The expenses of the flat. The first thing is where the person stands; then who owes whom, the payments
// that settle it, and every expense.
export const ExpensesView = ({
  header,
  expenses,
  people,
  currentMemberId,
  today,
  busy,
  error,
  periodCloseDate,
  flatName,
  onAdd,
  onEdit,
  onPay,
  onDelete,
  layer,
  onOpenLayer,
  onCloseLayer,
}: ExpensesViewProps) => {
  const { t, locale } = useTranslation()
  // The form to add or edit an expense is a layer: the back button closes it
  const layers = useLayer({ layer, onOpenLayer, onCloseLayer })
  const edited = expenses.find((item) => `expense:${item.id}` === layers.current)
  const mode: Mode =
    layers.current === 'expense:new'
      ? { kind: 'adding' }
      : edited
        ? { kind: 'editing', expense: edited }
        : { kind: 'list' }
  const closeForm = () => layers.close(layers.current ?? '')
  // The form replaces the button that opens it: when it goes away, the cursor goes back to that button, so
  // a keyboard or a screen reader does not lose its place. Closing can also come from the back button.
  const formWasOpen = useRef(false)
  const rememberFormOpen = (element: HTMLElement | null) => {
    if (element) formWasOpen.current = true
  }
  const focusAddButton = (element: HTMLButtonElement | null) => {
    if (element && formWasOpen.current) {
      formWasOpen.current = false
      element.focus()
    }
  }
  // The expense whose delete is waiting for a confirmation, and the one whose actions are shown
  const [deleting, setDeleting] = useState<string | null>(null)
  const [options, setOptions] = useState<string | null>(null)

  const nameOf = (id: string) => people.find((person) => person.id === id)?.name ?? '?'
  const colorOf = (id: string) =>
    people.find((person) => person.id === id)?.color ?? UNKNOWN_PERSON_COLOR
  const euros = (cents: number) => formatEuros(cents, locale)
  const net = balances(expenses)
  const payments = settlementPayments(net)
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date))
  // Only the latest ones show at first: the rest are behind "show more"
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? sorted : sorted.slice(0, MAX_EXPENSES_SHOWN)
  const unsettled = people.filter((person) => (net[person.id] ?? 0) !== 0)
  const mine = net[currentMemberId] ?? 0
  const standing = expenses.length === 0 ? 'empty' : mine > 0 ? 'owed' : mine < 0 ? 'owe' : 'even'

  const buildShareText = (): string => {
    const total = expenses.reduce((sum, e) => (e.kind === 'expense' ? sum + e.amountCents : sum), 0)
    const dateLabel = periodCloseDate ? formatDay(periodCloseDate, locale) : ''
    const header = periodCloseDate
      ? `${t('period.whatsapp.header', { name: flatName ?? '', date: dateLabel })}\n`
      : `${t('expenses.whatsapp.header', { name: flatName ?? '' })}\n`
    const totalLine = `💰 ${t('period.whatsapp.total', { amount: euros(total) })}\n`
    const balanceLines = people
      .filter((p) => net[p.id] !== undefined && net[p.id] !== 0)
      .map((p) =>
        net[p.id] > 0
          ? `${p.name}: +${euros(net[p.id])} (${t('period.whatsapp.owed')})`
          : `${p.name}: -${euros(-net[p.id])} (${t('period.whatsapp.owes')})`,
      )
      .join('\n')
    const balancesLine = balanceLines || t('expenses.whatsapp.settled')
    const paymentLines =
      payments.length > 0
        ? `\n${t('period.whatsapp.pending')}:\n` +
          payments
            .map((pmt) => `· ${nameOf(pmt.from)} → ${nameOf(pmt.to)}: ${euros(pmt.amountCents)}`)
            .join('\n')
        : ''
    const footer = periodCloseDate ? `\n${t('period.whatsapp.settle', { date: dateLabel })}` : ''
    return header + totalLine + balancesLine + paymentLines + footer
  }

  const pending = payments.reduce((sum, payment) => sum + payment.amountCents, 0)
  // Who owes the most is what the mascot talks about; the bubble opens the settle up
  const debtor = [...people].sort((a, b) => (net[a.id] ?? 0) - (net[b.id] ?? 0))[0]
  const debt = debtor ? -(net[debtor.id] ?? 0) : 0
  const mascotLine =
    expenses.length === 0
      ? t('expenses.mascot.empty')
      : debt > 0 && debtor
        ? debtor.id === currentMemberId
          ? t('expenses.mascot.you', { amount: euros(debt) })
          : t('expenses.mascot.debt', { name: debtor.name, amount: euros(debt) })
        : t('expenses.mascot.settled')
  const mood = standing === 'owe' ? 'worried' : standing === 'even' ? 'party' : 'happy'

  if (layers.current === SETTLE_LAYER) {
    return (
      <>
        <PageBand>
          <Box>
            <Button
              color="inherit"
              aria-label={t('expenses.back')}
              onClick={() => layers.close(SETTLE_LAYER)}
              sx={{ ml: -1, px: 1, fontWeight: 600 }}
            >
              <Box
                component="span"
                aria-hidden="true"
                sx={{ fontSize: 24, lineHeight: 1, mr: 0.5 }}
              >
                ‹
              </Box>
              {t('expenses.title')}
            </Button>
            <Typography variant="h5" component="h1">
              {t('expenses.settleUp')}
            </Typography>
            <Typography sx={{ color: 'band.secondary' }}>
              {payments.length > 0
                ? t('expenses.settleSubtitle', { n: payments.length })
                : t('expenses.settled')}
            </Typography>
          </Box>
        </PageBand>
        <PageSheet>
          {payments.length > 0 ? (
            <Stack component="section" aria-label={t('expenses.settleUp')} spacing={1.5}>
              <SectionLabel>{t('expenses.payments')}</SectionLabel>
              <Paper elevation={0} sx={surface}>
                <PaymentFlows
                  payments={payments}
                  currentMemberId={currentMemberId}
                  busy={busy}
                  nameOf={nameOf}
                  colorOf={colorOf}
                  euros={euros}
                  onPay={onPay}
                />
              </Paper>
            </Stack>
          ) : null}
          {expenses.length > 0 ? (
            <Stack spacing={0.75}>
              <ShareButton
                message={buildShareText()}
                label={t('expenses.shareAll')}
                variant="contained"
                fullWidth
              />
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                {t('expenses.shareHint')}
              </Typography>
            </Stack>
          ) : null}
          <Stack component="section" aria-label={t('expenses.balances')} spacing={1.5}>
            <SectionLabel>{t('expenses.balances')}</SectionLabel>
            {unsettled.length === 0 ? (
              <Typography color="text.secondary">{t('expenses.settled')}</Typography>
            ) : (
              <Paper elevation={0} sx={{ ...surface, py: 2 }}>
                <BalanceBars people={unsettled} net={net} euros={euros} />
              </Paper>
            )}
          </Stack>
          {error ? <Alert severity="error">{error}</Alert> : null}
        </PageSheet>
      </>
    )
  }

  return (
    <>
      <PageBand>
        {header}
        {/* Where the person stands: the amount says it in its color and in words */}
        <Box data-standing={standing}>
          <Typography variant="body2" sx={{ color: 'band.secondary' }}>
            {t(`expenses.hero.${standing}` as const)}
          </Typography>
          {standing === 'owed' || standing === 'owe' ? (
            <Typography
              variant="h3"
              component="p"
              sx={{ color: standing === 'owed' ? 'success.main' : 'error.main' }}
            >
              {euros(Math.abs(mine))}
            </Typography>
          ) : null}
        </Box>
        {unsettled.length > 0 ? (
          <Stack direction="row" useFlexGap spacing={0.75} sx={{ flexWrap: 'wrap' }}>
            {unsettled.map((person) => {
              const amount = net[person.id] ?? 0
              return (
                <Stack
                  key={person.id}
                  data-balance-chip
                  direction="row"
                  spacing={0.75}
                  sx={{
                    alignItems: 'center',
                    bgcolor: 'band.surface',
                    borderRadius: `${RADIUS.large * 2}px`,
                    py: 0.5,
                    pl: 0.5,
                    pr: 1.25,
                  }}
                >
                  <PersonAvatar name={person.name} color={person.color} size={SIZE.badge} />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: amount > 0 ? 'success.main' : 'error.main' }}
                  >
                    {`${amount > 0 ? '+' : '−'}${euros(Math.abs(amount))}`}
                  </Typography>
                </Stack>
              )
            })}
          </Stack>
        ) : null}
        <MascotSays
          mood={mood}
          text={mascotLine}
          onPress={payments.length > 0 ? () => layers.open(SETTLE_LAYER) : undefined}
        />
      </PageBand>
      <PageSheet>
        {mode.kind === 'list' ? (
          <Button
            ref={focusAddButton}
            variant="contained"
            size="large"
            fullWidth
            onClick={() => layers.open('expense:new')}
          >
            {t('expenses.add')}
          </Button>
        ) : (
          <Card variant="outlined" ref={rememberFormOpen}>
            <CardContent>
              <ExpenseForm
                people={people}
                currentMemberId={currentMemberId}
                today={today}
                initial={mode.kind === 'editing' ? mode.expense : undefined}
                busy={busy}
                error={error}
                onCancel={closeForm}
                onSave={async (draft) => {
                  const saved =
                    mode.kind === 'editing' ? await onEdit(mode.expense, draft) : await onAdd(draft)
                  if (saved) closeForm()
                }}
              />
            </CardContent>
          </Card>
        )}

        {/* Settling up is one row: how many payments are left, and a tap opens them */}
        <ButtonBase
          onClick={() => layers.open(SETTLE_LAYER)}
          sx={{
            justifyContent: 'flex-start',
            textAlign: 'left',
            gap: 1.5,
            px: 2,
            py: 1.5,
            bgcolor: 'background.paper',
            borderRadius: `${RADIUS.large}px`,
            boxShadow: SURFACE_SHADOW,
          }}
        >
          <Stack direction="row" aria-hidden="true" sx={{ '& > * + *': { ml: -1 } }}>
            {people.slice(0, 3).map((person) => (
              <PersonAvatar
                key={person.id}
                name={person.name}
                color={person.color}
                size={SIZE.avatarSm}
              />
            ))}
          </Stack>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }}>{t('expenses.settleUp')}</Typography>
            <Typography variant="body2" color="text.secondary">
              {payments.length === 0
                ? t('expenses.settled')
                : t(payments.length === 1 ? 'expenses.pendingOne' : 'expenses.pendingMany', {
                    n: payments.length,
                    amount: euros(pending),
                  })}
            </Typography>
          </Box>
          <Box component="span" aria-hidden="true" sx={{ color: 'text.secondary', fontSize: 22 }}>
            ›
          </Box>
        </ButtonBase>

        <SectionLabel
          action={
            sorted.length > MAX_EXPENSES_SHOWN ? (
              <Button size="small" onClick={() => setShowAll(!showAll)}>
                {showAll ? t('expenses.showLess') : t('expenses.seeAll', { n: sorted.length })}
              </Button>
            ) : null
          }
        >
          {t('expenses.latest')}
        </SectionLabel>
        {sorted.length === 0 ? (
          <EmptyState text={t('expenses.empty')} />
        ) : (
          <Group>
            {visible.map((expense) => {
              const own = expense.createdBy === currentMemberId
              const isPayment = expense.kind === 'payment'
              const title = isPayment
                ? t('expenses.paid', {
                    from: nameOf(expense.paidBy),
                    to: nameOf(expense.participants[0]),
                  })
                : expense.title
              const tint = isPayment ? null : colorOf(expense.paidBy)
              const row = (
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
                  {/* The kind of expense, in the color of who paid: told at a glance down the list */}
                  <Box
                    aria-hidden="true"
                    data-payer-color={tint ?? undefined}
                    sx={{
                      width: SIZE.avatarMd,
                      height: SIZE.avatarMd,
                      flexShrink: 0,
                      borderRadius: `${RADIUS.large - 2}px`,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: tint ? alpha(tint, 0.18) : 'action.hover',
                      color: tint ?? 'text.secondary',
                    }}
                  >
                    <ExpenseIcon title={expense.title} payment={isPayment} />
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography
                      variant="subtitle1"
                      component="h3"
                      sx={{ fontWeight: 700, lineHeight: 1.3, overflowWrap: 'anywhere' }}
                    >
                      {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {isPayment
                        ? formatDay(expense.date, locale)
                        : `${t('expenses.paidBy', { name: nameOf(expense.paidBy) })} · ${
                            expense.participants.length === people.length
                              ? t('expenses.splitAll')
                              : t('expenses.splitSome', { n: expense.participants.length })
                          } · ${formatDay(expense.date, locale)}`}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {euros(expense.amountCents)}
                  </Typography>
                </Stack>
              )
              return (
                <Box
                  key={expense.id}
                  component={m.li}
                  data-expense={expense.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={FADE}
                >
                  {/* Only who wrote it can change it: their rows open their actions when pressed */}
                  {own ? (
                    <ButtonBase
                      aria-label={t('expenses.optionsAria', {
                        title: isPayment ? t('expenses.payment') : expense.title,
                      })}
                      aria-expanded={options === expense.id}
                      onClick={() => setOptions(options === expense.id ? null : expense.id)}
                      sx={{ width: '100%', textAlign: 'left', px: 2, py: 1.25 }}
                    >
                      {row}
                    </ButtonBase>
                  ) : (
                    <Box sx={{ px: 2, py: 1.25 }}>{row}</Box>
                  )}
                  {own && options === expense.id ? (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ px: 2, pb: 1.25, justifyContent: 'flex-end' }}
                    >
                      {isPayment ? null : (
                        <Button
                          size="small"
                          startIcon={<EditIcon />}
                          aria-label={t('expenses.editAria', { title: expense.title })}
                          onClick={() => {
                            setOptions(null)
                            layers.open(`expense:${expense.id}`)
                          }}
                        >
                          {t('expenses.edit')}
                        </Button>
                      )}
                      <Button
                        size="small"
                        color="error"
                        startIcon={<TrashIcon />}
                        aria-label={t('expenses.deleteAria', {
                          title: isPayment ? t('expenses.payment') : expense.title,
                        })}
                        onClick={() => {
                          setOptions(null)
                          setDeleting(expense.id)
                        }}
                      >
                        {t('expenses.delete')}
                      </Button>
                    </Stack>
                  ) : null}
                  {deleting === expense.id ? (
                    <Alert
                      severity="warning"
                      sx={{ mx: 1, mb: 1 }}
                      action={
                        <Stack direction="row" spacing={1}>
                          <Button color="inherit" onClick={() => setDeleting(null)}>
                            {t('common.cancel')}
                          </Button>
                          <Button
                            color="error"
                            onClick={() => {
                              onDelete(expense.id)
                              setDeleting(null)
                            }}
                          >
                            {t('expenses.deleteConfirm')}
                          </Button>
                        </Stack>
                      }
                    >
                      {t('expenses.deleteText')}
                    </Alert>
                  ) : null}
                </Box>
              )
            })}
          </Group>
        )}

        {error && mode.kind === 'list' ? <Alert severity="error">{error}</Alert> : null}
      </PageSheet>
    </>
  )
}
