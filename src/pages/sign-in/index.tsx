import Login from "@widgets/login";
import { Box } from "@mui/material";
export default function SignIn() {
  return (
    <Box
      sx={(theme) => ({
        backgroundColor: theme.palette.background.paper,
        height: "100%",
        width: "100%",
        display: "flex",
        alignItems: "center",
        padding: "50px 50px",
      })}
    >
      <Login />
      <Box
        sx={{
          border: "none",
          borderRadius: "15px",
          width:'50%',
          height: "800px",
          display: {
          xs: 'none', 
          sm: 'none',  
          md: 'block',
        }
        }}
        aria-label="hidden"
      >
        <img
          src="/login_img.jpg"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: 15,
          }}
        />
      </Box>
    </Box>
  );
}
