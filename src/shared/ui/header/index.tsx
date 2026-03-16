import Stack from '@mui/material/Stack';
import NavbarBreadcrumbs from '../breadcrumbs';
import { Button } from '@mui/material';
import { observer } from 'mobx-react-lite';
import { logout } from '@shared/api/auth';
import authStore from 'app/providers/store/userStore';
const Header = observer(() => {
  const handleLogout = () => {
    logout()
    authStore.setIsAuth(false)
  };
  return (
    <Stack
      direction="row"
      sx={{
        display: { xs: 'flex', md: 'flex' },
        width: '100%',
        alignItems: { xs: 'flex-start', md: 'center' },
        justifyContent: 'space-between',
        maxWidth: "100%",
        pt: 1.5,
        padding: {xs:'15px 20px 0 80px', sm:'15px 20px 0 80px', md:1.5},
        height:'auto'
      }}
      spacing={2}
    >
      <NavbarBreadcrumbs />
       <Button variant="outlined" onClick={handleLogout}>Выйти</Button>
    </Stack>
  );
})

export default Header
