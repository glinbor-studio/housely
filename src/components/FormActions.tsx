import type { ReactNode } from 'react'
import { Button, Stack } from '@mui/material'

interface FormActionsProps {
  // Back or Cancel: a quiet text button on the left
  backLabel: string
  onBack: () => void
  // The main button of the form; it takes the rest of the row, so it is easy to reach with a thumb
  children: ReactNode
}

// The buttons at the end of every form of the app, in the same place and with the same weight
export const FormActions = ({ backLabel, onBack, children }: FormActionsProps) => (
  <Stack
    direction="row"
    spacing={1}
    data-form-actions=""
    sx={{ '& > :last-child': { flexGrow: 1 } }}
  >
    <Button onClick={onBack}>{backLabel}</Button>
    {children}
  </Stack>
)
