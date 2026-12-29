import { Box, CircularProgress, Typography } from '@mui/material'
import React from 'react'

const Loading = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, py: 4 }}>
    <CircularProgress size={24} />
    <Typography color="text.secondary">読み込み中...</Typography>
  </Box>
)

export default Loading
