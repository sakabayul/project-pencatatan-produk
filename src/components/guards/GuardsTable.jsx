import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  TableContainer,
  Typography
} from "@mui/material";
import { useState } from "react";
import { deleteGuard } from "@/services/guardService";
import ConfirmDialog from "@/components/common/ConfirmDialog";

export default function GuardsTable({
  filtered,
  selected,
  onEdit,
  openConfirm,
  dispatch,
  onClose,
}) {
  const [deleteId, setDeleteId] = useState(null);

  const dataSelected = selected || [];

  if (filtered.length !== 0) {
    return (
      <Paper sx={{ borderRadius: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nama</TableCell>
                <TableCell>No HP</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filtered.map((g) => (
                <TableRow
                  key={g.id}
                  hover
                  sx={{
                    cursor: "pointer",
                    transition: "0.2s",
                    "&:hover": {
                      backgroundColor: "#f9fafb",
                    },
                  }}
                  onClick={() => {
                    onEdit(g)
                    setDeleteId(g.id);
                  }}
                >
                  <TableCell>
                    <Typography fontWeight={600}>{g.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Klik untuk Edit / Hapus
                    </Typography>
                  </TableCell>
                  <TableCell>{g.phone}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <ConfirmDialog
          open={Boolean(openConfirm)}
          title={`Hapus Penjaga "${dataSelected.name}"?`}
          description={`Penjaga yang dihapus tidak dapat dikembalikan`}
          confirmText="Ya, Hapus"
          dangerNote="Pastikan penjaga ini sudah benar-benar tidak diperlukan."
          onCancel={() => dispatch({ type: "CLOSE_CONFIRM" })}
          onConfirm={async () => {
            try {
              await deleteGuard(deleteId);
              dispatch({ type: "CLOSE_CONFIRM" })
              onClose()

              dispatch({
                type: "SET_FEEDBACK",
                payload: {
                  open: true,
                  status: "success",
                  message: "Berhasil menghapus penjaga",
                },
              });
            } catch (error) {
              console.error(error);
              dispatch({
                type: "SET_FEEDBACK",
                payload: {
                  open: true,
                  status: "error",
                  message: "Gagal menghapus penjaga!",
                },
              });
            }
          }}
        />
      </Paper>
    );
  } else {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={600}>
          Penjaga belum ditambahkan
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tidak ada penjaga yang anda cari.
        </Typography>
      </Paper>
    );
  }
}
