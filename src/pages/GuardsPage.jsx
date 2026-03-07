import { Box, Typography, Grid, TextField, Button } from "@mui/material";
import GuardsTable from "@/components/guards/GuardsTable";
import GuardFormModal from "@/components/guards/GuardFormModal";
import { Add } from "@mui/icons-material";
import EmptyState from "@/components/common/EmptyState";
import { useEffect, useMemo } from "react";
import { useAuth } from "@/app/hooks";
import { listenGuards } from "@/services/guardService";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";
import { useGuardsPageState } from "@/features/guards/useGuardsPageState";
import { canAddGuard } from "@/utils/planLimit";
import { useNavigate } from "react-router-dom";

export default function GuardsPage() {
  const { user, subscriptions } = useAuth();
  const { state, dispatch } = useGuardsPageState();
  const navigate = useNavigate();
  const {
    guards,
    loading,
    open,
    openConfirm,
    selected,
    search,
    feedback
  } = state;

  // ======================
  // 🔥 LISTEN FIRESTORE
  // ======================
  useEffect(() => {
    if (!user?.workspaceId) return;

    dispatch({ type: "SET_LOADING", payload: false });

    const unsubscribe = listenGuards(
      user.workspaceId,
      (data) => {
        dispatch({ type: "SET_GUARDS", payload: data });
      },
      (error) => {
        console.error(error);
        dispatch({ type: "SET_LOADING", payload: true });
        dispatch({
          type: "SET_FEEDBACK",
          payload: {
            open: true,
            status: "error",
            message: "Penjaga tidak ditemukan!",
          },
        });
      },
    );

    return () => unsubscribe?.();
  }, [user?.workspaceId, dispatch]);



  // ======================
  // 🔍 FILTER & HANDLE
  // ======================
  const filtered = useMemo(() => {
    return guards.filter((g) =>
      g.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [guards, search]);
  const handleAdd = () => {
    if (!canAddGuard(subscriptions, guards.length)) {
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Limit penjaga sudah tercapai. Silahkan upgrade 🚀",
          redirectTo: "/pricing",
        },
      });
      return;
    }

    dispatch({ type: "OPEN_MODAL", payload: null });
  };
  const handleEdit = (guard) => {
    dispatch({ type: "OPEN_MODAL", payload: guard });
  };
  const closeFeedback = () => {
    if (feedback.redirectTo) {
      navigate(feedback.redirectTo);
    }

    dispatch({
      type: "SET_FEEDBACK",
      payload: { ...feedback, open: false, redirectTo: null },
    });
  };

  // ======================
  // 🌀 STATE LOADING
  // ======================
  if (!loading) {
    return (
      <AnimatedLoading text="Menyiapkan Penjaga..." />
    );
  }

  // ======================
  // 🖥️ UI
  // ======================
  return (
    <>
      {guards.length !== 0 ? (
        <Box mb={10}>
          {/* HEADER */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Box>
              <Typography variant="h5" fontWeight={600}>
                Penjaga
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Kelola penjaga yang bertugas, ini akan digunakan pada
                saat pencatatan penjualan.
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{ height: 40, ml: 3 }}
            >
              <Add />
            </Button>
          </Box>

          {/* FILTER & ACTION */}
          <Box
            p={1}
            mb={3}
            sx={{
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
            }}
          >
            <Typography variant="subtitle1" fontWeight={600} mb={1}>
              Search Penjaga
            </Typography>

            <Typography variant="body2" color="text.secondary" mb={2}>
              Gunakan filter di bawah untuk mempersempit penjaga yang ingin
              ditampilkan.
            </Typography>

            <Grid container spacing={2} alignItems="center">
              {/* SEARCH */}
              <Grid item xs={12} md={6}>
                <TextField
                  label="Cari Penjaga"
                  placeholder="Masukkan nama penjaga"
                  size="small"
                  fullWidth
                  onChange={(e) =>
                    dispatch({ type: "SET_SEARCH", payload: e.target.value })
                  }
                  helperText="Pencarian berdasarkan nama penjaga"
                  sx={{
                    width: {
                      xs: 200, // mobile
                      md: 250, // desktop
                    },
                  }}
                />
              </Grid>

              {/* ADD BUTTON */}
              <Grid
                item
                xs={12}
                md={6}
                display="flex"
                justifyContent={{ xs: "flex-start", md: "flex-end" }}
              ></Grid>
            </Grid>
          </Box>

          {/* TABLE */}
          <GuardsTable
            filtered={filtered}
            selected={selected}
            onEdit={handleEdit}
            openConfirm={openConfirm}
            dispatch={dispatch}
            onClose={() => {
              dispatch({ type: "CLOSE_MODAL" });
            }}
          />
        </Box>
      ) : (
        <EmptyState
          title="Tidak ada penjaga"
          description="Silakan tambahkan penjaga baru terlebih dahulu."
          handleAdd={handleAdd}
        />
      )}

      {/* MODAL */}
      <GuardFormModal
        open={open}
        data={selected}
        onClose={() => {
          dispatch({ type: "CLOSE_MODAL" });
        }}
        dispatch={dispatch}
      />

      <FeedbackModal
        open={feedback.open}
        status={feedback.status}
        message={feedback.message}
        onClose={closeFeedback}
      />
    </>
  );
}
