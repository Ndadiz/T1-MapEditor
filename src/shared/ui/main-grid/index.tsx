import * as React from 'react';
import Box from '@mui/material/Box';
interface Props{
  children: React.ReactNode;
}
export default function MainGrid({children} : Props) {
  return (
    <Box sx={{ width: '100%', maxWidth: "100%", 
    padding:'0 25px',
    height: '100%',
    flexGrow: 1,
    overflowY: 'auto'
    }}>
      {children}
    </Box>
  );
}
