import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import Navbar from "../layouts/navbar/Navbar.jsx";
import FeedbackModal from "@/components/common/FeedbackModal";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function MainLayout() {
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
    redirectTo: null
  });

  const closeFeedback = () => {
    if (feedback.redirectTo) {
      navigate(feedback.redirectTo);
    }

    setFeedback({
      ...feedback,
      open: false,
      redirectTo: null
    })
  };

  return (
    <>
      <Navbar setFeedback={setFeedback} />
      <Box
        py={2}
        sx={{
          px: {
            xs: 1, // mobile
            sm: 4, // tablet
            md: 20, // desktop
          },
        }}
      >
        <Outlet />
        <FeedbackModal
          open={feedback.open}
          status={feedback.status}
          message={feedback.message}
          onClose={closeFeedback}
        />
      </Box>
    </>
  );
}
