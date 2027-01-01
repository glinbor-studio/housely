import type { SvgIconProps } from '@mui/material'
import { expenseKind } from '../domain/expenseKinds'
import { BoltIcon, CartIcon, ReceiptIcon, TransferIcon, WifiIcon } from './icons'

interface ExpenseIconProps extends SvgIconProps {
  title: string
  // A payment between two people: its title is not a kind of expense
  payment?: boolean
}

const ICONS = {
  shopping: CartIcon,
  utilities: BoltIcon,
  internet: WifiIcon,
  other: ReceiptIcon,
} as const

// The symbol of an expense in the list, guessed from its title. It is decoration: the title says it.
export const ExpenseIcon = ({ title, payment = false, ...props }: ExpenseIconProps) => {
  const Icon = payment ? TransferIcon : ICONS[expenseKind(title)]
  return <Icon aria-hidden="true" {...props} />
}
