import SignIn from "@pages/sign-in";
import MapEditor from "@widgets/user-edit";

export const privateRoutes = [
    {path:'/map/create', element:<MapEditor />},
    {path:'/map/:id', element:<MapEditor />},
    {path:'/map/draw', element:<MapEditor />}
]

export const publicRoutes = [
    {path:'/login', element: <SignIn />},
    {path:'/map/create', element:<MapEditor />},
    {path:'/map/:id', element:<MapEditor />},
]