import { Box, Typography, Grid, TextField, Button } from "@mui/material";
import { useState } from "react";
import GuardsTable from "@/components/guards/GuardsTable";
import GuardFormModal from "@/components/guards/GuardFormModal";
import { Add } from "@mui/icons-material";
import EmptyState from "@/components/common/EmptyState";
import { useEffect, useMemo } from "react";
import { useAuth } from "@/app/hooks";
import { listenGuards } from "@/services/guardService";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";

export default function GuardsPage() {
  const { user } = useAuth();

  const [guards, setGuards] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  // ======================
  // 🔥 LISTEN FIRESTORE
  // ======================
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenGuards(user.workspaceId, (data) => {
      setGuards(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.workspaceId]);

  // ======================
  // 🔍 FILTER & HANDLE
  // ======================
  const filtered = useMemo(() => {
    return guards.filter((g) =>
      g.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [guards, search]);
  const handleAdd = () => {
    setSelected(null);
    setOpen(true);
  };
  const handleEdit = (guard) => {
    setSelected(guard);
    setOpen(true);
  };

  // ======================
  // 🌀 STATE LOADING
  // ======================
  if (loading) {
    return (
      <>
        <AnimatedLoading text="Menyiapkan Data Penjaga..." />
      </>
    );
  }

  // ======================
  // 🖥️ UI
  // ======================
  if (guards.length !== 0) {
    return (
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
              Data Penjaga
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Kelola data penjaga yang bertugas. Data ini akan digunakan pada
              saat pencatatan penjualan.
            </Typography>
          </Box>

          <Button variant="contained" onClick={handleAdd} sx={{ height: 40, ml: 3 }}>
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
            Search Data
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Gunakan filter di bawah untuk mempersempit data penjaga yang ingin
            ditampilkan.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            {/* SEARCH */}
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextField
                label="Cari Penjaga"
                placeholder="Masukkan nama penjaga"
                size="small"
                fullWidth
                onChange={(e) => setSearch(e.target.value)}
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
        <GuardsTable filtered={filtered} onEdit={handleEdit} setFeedback={setFeedback} />

        {/* MODAL */}
        <GuardFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false);
          }}
          setFeedback={setFeedback}
        />

        <FeedbackModal
          open={feedback.open}
          status={feedback.status}
          message={feedback.message}
          onClose={() => setFeedback({ ...feedback, open: false })}
        />
      </Box>
    );
  } else {
    return (
      <>
        <EmptyState
          title="Tidak ada data penjaga"
          description="Silakan tambahkan data penjaga baru untuk memulai."
          handleAdd={handleAdd}
        />

        <GuardFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false);
          }}
        />
      </>
    );
  }
}
