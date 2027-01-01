import { useState } from 'react'
import { Button, Stack, Typography } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { FlatRow } from './FlatRow'

interface SavedFlatItem {
  flatId: string
  name: string
}

interface SavedFlatsProps {
  flats: SavedFlatItem[]
  // The flat that is open now: it is marked and it cannot be opened again
  currentFlatId: string | null
  onOpen: (flatId: string) => void
}

const MAX_FLATS_SHOWN = 3

// The flats that this device already knows, shown on the start screen so a person can go back to one
export const SavedFlats = ({ flats, currentFlatId, onOpen }: SavedFlatsProps) => {
  const { t } = useTranslation()
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? flats : flats.slice(0, MAX_FLATS_SHOWN)
  return flats.length === 0 ? null : (
    <Stack spacing={1}>
      <Typography variant="h6" component="h2">
        {t('flats.device')}
      </Typography>
      <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {visible.map((flat) => (
          <FlatRow
            key={flat.flatId}
            name={flat.name}
            current={flat.flatId === currentFlatId}
            onOpen={() => onOpen(flat.flatId)}
          />
        ))}
      </Stack>
      {flats.length > MAX_FLATS_SHOWN ? (
        <Button sx={{ alignSelf: 'center' }} onClick={() => setShowAll(!showAll)}>
          {showAll
            ? t('history.showLess')
            : t('history.showMore', { n: flats.length - MAX_FLATS_SHOWN })}
        </Button>
      ) : null}
    </Stack>
  )
}
