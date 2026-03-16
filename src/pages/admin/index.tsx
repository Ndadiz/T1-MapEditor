import Header from '@shared/ui/header'
import SideMenu from '@shared/ui/sidebar'
import { Box } from '@mui/material'
import MainGrid from '@shared/ui/main-grid'
import { Outlet, useLocation } from 'react-router-dom'
import MenuContent from '@shared/ui/menu-content'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DrawIcon from '@mui/icons-material/Draw';

const mainListItems = [
  { text: 'Главная', icon: <HomeRoundedIcon />, path:'/' },
  { text: 'Создать карту', icon: <AddCircleIcon />, path:'/map/create' },
  {text: 'Нарисовать свою карту', icon: <DrawIcon />, path:'/map/draw'}
];

export default function Admin() {
  const location = useLocation();
  
  // Определяем, нужно ли скрывать sidebar
  const hideSidebar = location.pathname === '/map/create' || /^\/map\/\d+$/.test(location.pathname) ||  location.pathname === '/map/draw';

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {!hideSidebar && <SideMenu content={<MenuContent items={mainListItems}/>}/>}
      <Box
        component="main"
        sx={{ 
          flexGrow: 1,
          display: 'flex', 
          flexDirection: 'column', 
          height: '100vh',
        }}
      >
        <Header />
        <MainGrid>
          <Outlet />
        </MainGrid>
      </Box>
    </Box>
  );
}